import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, '.data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');

// Ensure server storage directories exist
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Session signing secret: env var or ephemeral in-memory random 32-byte key
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface StoredAdminAuth {
  username: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  submittedAt: string;
}

// Lightweight in-memory login rate limiter (per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function readJsonFile<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

function hashPasskey(passkey: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passkey, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminCredentials(): { username: string; passkey: string } | null {
  const passkey = process.env.ADMIN_PASSKEY?.trim();
  if (!passkey) return null;
  const username = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username, passkey };
}

function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { sub: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { sub?: string; exp?: number };
    if (!decoded.sub || typeof decoded.exp !== 'number') return null;
    if (Date.now() > decoded.exp) return null;
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminUser?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.adminUser = session.sub;
  next();
}

function isSafeUrlValue(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeContentUrls(obj: unknown): unknown {
  if (typeof obj === 'string') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeContentUrls);
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (
        typeof value === 'string' &&
        (key.toLowerCase().includes('url') || key === 'image')
      ) {
        out[key] = isSafeUrlValue(value) ? value.trim() : '';
      } else {
        out[key] = sanitizeContentUrls(value);
      }
    }
    return out;
  }
  return obj;
}

function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  /* --------------------------- Admin Auth Routes -------------------------- */

  app.get('/api/admin/status', (_req, res) => {
    const envCreds = getEnvAdminCredentials();
    const stored = readJsonFile<StoredAdminAuth>(AUTH_FILE);
    res.json({
      envConfigured: Boolean(envCreds),
      initialized: Boolean(envCreds || stored),
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    if (getEnvAdminCredentials()) {
      res
        .status(409)
        .json({ error: 'Admin credentials are managed via environment secrets.' });
      return;
    }
    if (readJsonFile<StoredAdminAuth>(AUTH_FILE)) {
      res.status(409).json({ error: 'Admin access has already been set up.' });
      return;
    }

    const username =
      typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const passkey =
      typeof req.body?.passkey === 'string' ? req.body.passkey.trim() : '';

    if (username.length < 2 || username.length > 48) {
      res.status(400).json({ error: 'Username must be between 2 and 48 characters.' });
      return;
    }
    if (passkey.length < 4 || passkey.length > 128) {
      res.status(400).json({ error: 'Passkey must be at least 4 characters.' });
      return;
    }

    const { salt, hash } = hashPasskey(passkey);
    const record: StoredAdminAuth = {
      username,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    writeJsonAtomic(AUTH_FILE, record);

    const token = createSessionToken(username);
    res.status(201).json({ token, username });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }

    const username =
      typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const passkey =
      typeof req.body?.passkey === 'string' ? req.body.passkey.trim() : '';

    if (!username || !passkey) {
      res.status(400).json({ error: 'Username and passkey are required.' });
      return;
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const userOk = safeEqualString(
        username.toLowerCase(),
        envCreds.username.toLowerCase()
      );
      const passOk = safeEqualString(passkey, envCreds.passkey);
      if (!userOk || !passOk) {
        res.status(401).json({ error: 'Invalid username or passkey.' });
        return;
      }
      const token = createSessionToken(envCreds.username);
      res.json({ token, username: envCreds.username });
      return;
    }

    const stored = readJsonFile<StoredAdminAuth>(AUTH_FILE);
    if (!stored) {
      res
        .status(409)
        .json({ error: 'Admin account not initialized yet. Please complete setup.' });
      return;
    }

    const userOk = safeEqualString(
      username.toLowerCase(),
      stored.username.toLowerCase()
    );
    const computed = hashPasskey(passkey, stored.salt).hash;
    const passOk = safeEqualString(computed, stored.hash);

    if (!userOk || !passOk) {
      res.status(401).json({ error: 'Invalid username or passkey.' });
      return;
    }

    const token = createSessionToken(stored.username);
    res.json({ token, username: stored.username });
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
    res.json({
      username: req.adminUser,
      envConfigured: Boolean(getEnvAdminCredentials()),
    });
  });

  app.post('/api/admin/change-credentials', requireAdmin, (req: AuthedRequest, res) => {
    if (getEnvAdminCredentials()) {
      res.status(400).json({
        error: 'Credentials are controlled by environment secrets and cannot be changed here.',
      });
      return;
    }

    const stored = readJsonFile<StoredAdminAuth>(AUTH_FILE);
    if (!stored) {
      res.status(400).json({ error: 'Admin credentials record not found.' });
      return;
    }

    const currentPasskey =
      typeof req.body?.currentPasskey === 'string' ? req.body.currentPasskey.trim() : '';
    const newUsername =
      typeof req.body?.newUsername === 'string' ? req.body.newUsername.trim() : '';
    const newPasskey =
      typeof req.body?.newPasskey === 'string' ? req.body.newPasskey.trim() : '';

    const currentHash = hashPasskey(currentPasskey, stored.salt).hash;
    if (!safeEqualString(currentHash, stored.hash)) {
      res.status(401).json({ error: 'Current passkey is incorrect.' });
      return;
    }

    if (newUsername.length < 2 || newUsername.length > 48) {
      res.status(400).json({ error: 'Username must be between 2 and 48 characters.' });
      return;
    }
    if (newPasskey.length < 4 || newPasskey.length > 128) {
      res.status(400).json({ error: 'New passkey must be at least 4 characters.' });
      return;
    }

    const { salt, hash } = hashPasskey(newPasskey);
    writeJsonAtomic(AUTH_FILE, {
      username: newUsername,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    });

    const token = createSessionToken(newUsername);
    res.json({ token, username: newUsername });
  });

  /* --------------------------- Site Content Routes ------------------------ */

  app.get('/api/site-content', (_req, res) => {
    const content = readJsonFile<Record<string, unknown>>(CONTENT_FILE);
    res.json({ content });
  });

  app.put('/api/site-content', requireAdmin, (req, res) => {
    const incoming = req.body?.content;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      res.status(400).json({ error: 'Invalid site content payload.' });
      return;
    }
    const sanitized = sanitizeContentUrls(incoming);
    writeJsonAtomic(CONTENT_FILE, sanitized);
    res.json({ ok: true, content: sanitized });
  });

  app.delete('/api/site-content', requireAdmin, (_req, res) => {
    if (fs.existsSync(CONTENT_FILE)) {
      fs.unlinkSync(CONTENT_FILE);
    }
    res.json({ ok: true });
  });

  /* -------------------------- Media Upload Routes ------------------------- */

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const base64 = typeof req.body?.base64 === 'string' ? req.body.base64 : '';
    if (!base64) {
      res.status(400).json({ error: 'Missing image data.' });
      return;
    }

    const cleanB64 = base64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    const buffer = Buffer.from(cleanB64, 'base64');

    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 3MB.' });
      return;
    }

    const detected = detectImageType(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Only PNG, JPEG, and WebP images are supported.' });
      return;
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const destPath = path.resolve(UPLOADS_DIR, filename);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/api/uploads/${filename}` });
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(filename)) {
      res.status(404).end();
      return;
    }

    const filePath = path.resolve(UPLOADS_DIR, filename);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
      res.status(404).end();
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const mime =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    fs.createReadStream(filePath).pipe(res);
  });

  /* --------------------------- Inquiries Routes --------------------------- */

  app.post('/api/inquiries', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const service =
      typeof req.body?.service === 'string' ? req.body.service.trim() : '';
    const budget = typeof req.body?.budget === 'string' ? req.body.budget.trim() : '';
    const message =
      typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and project brief are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const record: InquiryRecord = {
      id: `inq_${crypto.randomBytes(6).toString('hex')}`,
      name: name.slice(0, 100),
      email: email.slice(0, 120),
      service: service.slice(0, 100),
      budget: budget.slice(0, 40),
      message: message.slice(0, 2000),
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const existing = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE) ?? [];
    writeJsonAtomic(INQUIRIES_FILE, [record, ...existing].slice(0, 100));
    res.status(201).json({ inquiry: record });
  });

  app.get('/api/inquiries', requireAdmin, (_req, res) => {
    const inquiries = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE) ?? [];
    res.json({ inquiries });
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
    const targetId = req.params.id;
    const existing = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE) ?? [];
    const filtered = existing.filter((item) => item.id !== targetId);
    writeJsonAtomic(INQUIRIES_FILE, filtered);
    res.json({ ok: true });
  });

  /* ----------------------- Vite Dev / Static Serving ---------------------- */

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qurifolio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
