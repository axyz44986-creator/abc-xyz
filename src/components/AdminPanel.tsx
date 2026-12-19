import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  Copy,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  BlogArticle,
  DEFAULT_SITE_CONTENT,
  InquiryRecord,
  PORTFOLIO_ASSETS,
  ProjectItem,
  ServiceItem,
  SiteContent,
  TestimonialItem,
  mergeWithDefaultContent,
} from '../data/portfolioData';
import { QurifolioLogo } from './Navbar';

type AdminTab =
  | 'overview'
  | 'brand'
  | 'hero-about'
  | 'projects'
  | 'services'
  | 'testimonials'
  | 'blog'
  | 'resume'
  | 'inquiries'
  | 'settings';

interface AdminPanelProps {
  content: SiteContent;
  onContentSaved: (updated: SiteContent) => void;
  onExit: () => void;
}

const TOKEN_STORAGE_KEY = 'qurifolio_admin_session_token';

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Overview',
  brand: 'Brand & Navigation',
  'hero-about': 'Hero & About',
  projects: 'Projects',
  services: 'Services',
  testimonials: 'Testimonials',
  blog: 'Blog Articles',
  resume: 'CV & Resume',
  inquiries: 'Inquiries',
  settings: 'Contact & Security',
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export default function AdminPanel({
  content,
  onContentSaved,
  onExit,
}: AdminPanelProps) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'setup' | 'login' | 'authed'>(
    'loading'
  );
  const [envConfigured, setEnvConfigured] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [token, setToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  // Auth form fields
  const [formUsername, setFormUsername] = useState('admin');
  const [formPasskey, setFormPasskey] = useState('');
  const [formConfirmPasskey, setFormConfirmPasskey] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // CMS editing draft state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquirySearch, setInquirySearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Selection states for list editors
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    content.projectsSection.items[0]?.id ?? ''
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    content.servicesSection.items[0]?.id ?? ''
  );
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    content.blogSection.items[0]?.id ?? ''
  );
  const [selectedTestimonialId, setSelectedTestimonialId] = useState<string>(
    content.testimonialsSection.items[0]?.id ?? ''
  );

  // Security & reset form states
  const [currentPasskey, setCurrentPasskey] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPasskey, setNewPasskey] = useState('');
  const [credsBusy, setCredsBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Sync draft when outer content updates and user has no unsaved edits
  useEffect(() => {
    if (!dirty) {
      setDraft(structuredClone(content));
    }
  }, [content, dirty]);

  // Check admin auth status and verify existing session token
  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      try {
        const statusRes = await fetch('/api/admin/status');
        const statusData = await statusRes.json();
        if (cancelled) return;
        setEnvConfigured(Boolean(statusData.envConfigured));

        if (token) {
          const meRes = await fetch('/api/admin/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (meRes.ok) {
            const meData = await meRes.json();
            if (!cancelled) {
              setAdminUsername(meData.username || 'admin');
              setNewUsername(meData.username || 'admin');
              setAuthStatus('authed');
              return;
            }
          } else {
            try {
              sessionStorage.removeItem(TOKEN_STORAGE_KEY);
            } catch {
              // ignore
            }
            setToken('');
          }
        }

        setAuthStatus(statusData.initialized ? 'login' : 'setup');
      } catch {
        if (!cancelled) {
          setAuthError('Could not reach the admin server.');
          setAuthStatus('login');
        }
      }
    }
    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Fetch inquiries once authenticated
  useEffect(() => {
    if (authStatus !== 'authed' || !token) return;
    let cancelled = false;
    async function loadInquiries() {
      setInquiriesLoading(true);
      try {
        const res = await fetch('/api/inquiries', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data.inquiries)) {
            setInquiries(data.inquiries);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setInquiriesLoading(false);
      }
    }
    loadInquiries();
    return () => {
      cancelled = true;
    };
  }, [authStatus, token]);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!formUsername.trim() || !formPasskey.trim()) {
      setAuthError('Username and passkey are required.');
      return;
    }

    if (authStatus === 'setup' && formPasskey !== formConfirmPasskey) {
      setAuthError('Passkeys do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      const endpoint =
        authStatus === 'setup' ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formUsername.trim(),
          passkey: formPasskey.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }

      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      } catch {
        // ignore
      }
      setToken(data.token);
      setAdminUsername(data.username || formUsername.trim());
      setNewUsername(data.username || formUsername.trim());
      setFormPasskey('');
      setFormConfirmPasskey('');
      setAuthStatus('authed');
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = () => {
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setToken('');
    setAuthStatus('login');
  };

  const handleSaveChanges = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/site-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: draft }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          handleSignOut();
          return;
        }
        showToast('error', data?.error || 'Could not save changes.');
        return;
      }
      const merged = mergeWithDefaultContent(data.content);
      setDraft(merged);
      setDirty(false);
      onContentSaved(merged);
      showToast('success', 'Changes published to live site.');
    } catch {
      showToast('error', 'Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/site-content', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showToast('error', 'Could not reset content.');
        return;
      }
      const fresh = structuredClone(DEFAULT_SITE_CONTENT);
      setDraft(fresh);
      setDirty(false);
      setConfirmReset(false);
      onContentSaved(fresh);
      showToast('success', 'Portfolio restored to default Qurifolio content.');
    } catch {
      showToast('error', 'Network error while resetting.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    file: File,
    onSuccessUrl: (url: string) => void
  ) => {
    if (!token) return;
    if (file.size > 3 * 1024 * 1024) {
      showToast('error', 'Image must be smaller than 3MB.');
      return;
    }
    try {
      const base64 = await readFileAsDataUrl(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ base64 }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data?.error || 'Image upload failed.');
        return;
      }
      onSuccessUrl(data.url);
      showToast('success', 'Image uploaded. Click Save & Publish to apply.');
    } catch {
      showToast('error', 'Could not upload image.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
        showToast('success', 'Inquiry deleted.');
      }
    } catch {
      showToast('error', 'Failed to delete inquiry.');
    }
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCredsBusy(true);
    try {
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPasskey,
          newUsername: newUsername.trim(),
          newPasskey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data?.error || 'Could not update credentials.');
        return;
      }
      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      } catch {
        // ignore
      }
      setToken(data.token);
      setAdminUsername(data.username);
      setCurrentPasskey('');
      setNewPasskey('');
      showToast('success', 'Admin credentials updated.');
    } catch {
      showToast('error', 'Network error while updating credentials.');
    } finally {
      setCredsBusy(false);
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.service.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );
  }, [inquiries, inquirySearch]);

  const selectedProject =
    draft.projectsSection.items.find((p) => p.id === selectedProjectId) ??
    draft.projectsSection.items[0] ??
    null;

  const selectedService =
    draft.servicesSection.items.find((s) => s.id === selectedServiceId) ??
    draft.servicesSection.items[0] ??
    null;

  const selectedArticle =
    draft.blogSection.items.find((a) => a.id === selectedArticleId) ??
    draft.blogSection.items[0] ??
    null;

  const selectedTestimonial =
    draft.testimonialsSection.items.find((t) => t.id === selectedTestimonialId) ??
    draft.testimonialsSection.items[0] ??
    null;

  /* ------------------------------------------------------------------------ */
  /* Auth Gate (Loading / First-Time Setup / Sign In)                         */
  /* ------------------------------------------------------------------------ */
  if (authStatus !== 'authed') {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between p-6">
        <div className="max-w-[1160px] w-full mx-auto flex items-center justify-between">
          <QurifolioLogo brand={content.brand} dark />
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#B5B5B5] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Site</span>
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-12 bg-[#1B1B1B] border border-white/10 rounded-2xl p-7 sm:p-8 shadow-2xl">
          <div className="w-11 h-11 rounded-xl bg-[var(--color-accent)]/15 text-[var(--color-accent)] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          {authStatus === 'loading' ? (
            <div className="py-6 text-sm text-[#A3A3A3]">
              Checking admin server status...
            </div>
          ) : (
            <>
              <h1 className="font-display font-extrabold text-2xl text-white tracking-tight mb-2">
                {authStatus === 'setup'
                  ? 'Set Up Admin Access'
                  : 'Admin Panel Sign In'}
              </h1>
              <p className="text-sm text-[#A3A3A3] leading-relaxed mb-6">
                {authStatus === 'setup'
                  ? 'Create your username and passkey to manage portfolio projects, copy, media, CV, and client inquiries.'
                  : 'Sign in with your administrator credentials to edit your live portfolio.'}
              </p>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-semibold text-[#D4D4D4] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-passkey"
                    className="block text-xs font-semibold text-[#D4D4D4] mb-1.5"
                  >
                    Passkey
                  </label>
                  <input
                    id="admin-passkey"
                    type="password"
                    autoComplete={
                      authStatus === 'setup' ? 'new-password' : 'current-password'
                    }
                    value={formPasskey}
                    onChange={(e) => setFormPasskey(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                {authStatus === 'setup' && (
                  <div>
                    <label
                      htmlFor="admin-passkey-confirm"
                      className="block text-xs font-semibold text-[#D4D4D4] mb-1.5"
                    >
                      Confirm Passkey
                    </label>
                    <input
                      id="admin-passkey-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={formConfirmPasskey}
                      onChange={(e) => setFormConfirmPasskey(e.target.value)}
                      className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                    />
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-xs font-medium text-amber-400">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full bg-[var(--color-accent)] hover:opacity-90 disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.08em] py-3 rounded-[4px] transition-opacity cursor-pointer"
                >
                  {authBusy
                    ? 'Please wait...'
                    : authStatus === 'setup'
                    ? 'Create Admin Account'
                    : 'Sign In to Admin'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs text-[#6E6E6E]">
          Protected by salted scrypt passkey hashing and signed 24-hour session tokens.
        </p>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Authenticated Admin Workspace                                            */
  /* ------------------------------------------------------------------------ */
  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox, count: inquiries.length },
    { id: 'brand', label: 'Brand & Nav', icon: Palette },
    { id: 'hero-about', label: 'Hero & About', icon: User },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderKanban,
      count: draft.projectsSection.items.length,
    },
    {
      id: 'services',
      label: 'Services',
      icon: Briefcase,
      count: draft.servicesSection.items.length,
    },
    {
      id: 'testimonials',
      label: 'Testimonials',
      icon: MessageSquareQuote,
      count: draft.testimonialsSection.items.length,
    },
    {
      id: 'blog',
      label: 'Blog Articles',
      icon: FileText,
      count: draft.blogSection.items.length,
    },
    { id: 'resume', label: 'CV & Resume', icon: FileText },
    { id: 'settings', label: 'Contact & Security', icon: Settings },
  ];

  const inputCls =
    'w-full rounded-lg bg-white border border-[#DCD5CC] px-3.5 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717] transition-colors';
  const labelCls = 'block text-xs font-semibold text-[#4F4C48] mb-1.5';

  return (
    <div className="min-h-screen bg-[#F3EFEA] text-[#171717] flex flex-col lg:flex-row">
      {/* Left Sidebar (260px on desktop) */}
      <aside className="w-full lg:w-[260px] bg-[#141414] text-white shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div>
          <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
            <QurifolioLogo brand={draft.brand} dark />
            <span className="text-[11px] font-mono text-[#8A8A8A]">CMS</span>
          </div>

          <nav
            aria-label="Admin Sections"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--color-accent)] text-white font-semibold'
                      : 'text-[#B8B8B8] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-[#777777]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#9E9E9E] px-1 mb-1">
            <span className="truncate">Signed in as {adminUsername}</span>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="inline-flex items-center gap-1 text-[#B5B5B5] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="w-full inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold py-2.5 px-3 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-30 bg-[#F3EFEA]/95 backdrop-blur-md border-b border-[#E2DBD2] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#7A756E] hidden sm:inline">Admin Panel</span>
            <span aria-hidden="true" className="text-[#C2B9AE] hidden sm:inline">
              /
            </span>
            <h1 className="font-display font-bold text-[#171717] truncate">
              {TAB_LABELS[activeTab]}
            </h1>
            {dirty && (
              <span className="text-xs font-medium text-[#D97200] ml-2 whitespace-nowrap">
                · Unsaved changes
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {toast && (
              <span
                role="status"
                className={`hidden md:inline-block text-xs font-semibold ${
                  toast.kind === 'success' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {toast.text}
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-2 bg-[#171717] hover:bg-[var(--color-accent)] disabled:opacity-45 text-white text-xs font-semibold tracking-[0.04em] px-4 py-2.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
            </button>
          </div>
        </header>

        {/* Mobile toast banner */}
        {toast && (
          <div
            role="status"
            className={`md:hidden px-5 py-2.5 text-xs font-semibold border-b ${
              toast.kind === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1160px] w-full">
          {/* ------------------------ OVERVIEW TAB ------------------------ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Portfolio Projects',
                    value: draft.projectsSection.items.length,
                    tab: 'projects' as AdminTab,
                  },
                  {
                    label: 'Active Services',
                    value: draft.servicesSection.items.length,
                    tab: 'services' as AdminTab,
                  },
                  {
                    label: 'Published Articles',
                    value: draft.blogSection.items.length,
                    tab: 'blog' as AdminTab,
                  },
                  {
                    label: 'Client Inquiries',
                    value: inquiries.length,
                    tab: 'inquiries' as AdminTab,
                  },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setActiveTab(kpi.tab)}
                    className="bg-white border border-[#E5DFD7] hover:border-[#171717] rounded-xl p-5 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-[#6E6A64] mb-2">
                      {kpi.label}
                    </div>
                    <div className="font-display font-extrabold text-3xl text-[#171717] tabular-nums">
                      {kpi.value}
                    </div>
                  </button>
                ))}
              </div>

              <div className="bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#EFEAE3] flex items-center justify-between">
                  <h2 className="font-display font-bold text-base text-[#171717]">
                    Recent Project Inquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs font-semibold text-[#D97200] hover:underline cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>

                {inquiriesLoading ? (
                  <div className="p-6 text-sm text-[#6E6A64]">Loading inquiries...</div>
                ) : inquiries.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#6E6A64]">
                    No inquiries submitted yet. Messages sent via your Contact form will
                    appear here.
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFEAE3]">
                    {inquiries.slice(0, 5).map((inq) => (
                      <div
                        key={inq.id}
                        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#171717]">
                            {inq.name}{' '}
                            <span className="font-normal text-[#6E6A64]">
                              · {inq.email}
                            </span>
                          </div>
                          <div className="text-xs text-[#5C5955] truncate mt-0.5">
                            {inq.service} · {inq.budget} — {inq.message}
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#7A756E] shrink-0 tabular-nums">
                          {inq.submittedAt}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ------------------------ INQUIRIES TAB ----------------------- */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="w-4 h-4 text-[#7A756E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="Search by client name, email, or service..."
                    className="w-full rounded-lg bg-white border border-[#DCD5CC] pl-10 pr-3.5 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <span className="font-mono text-xs text-[#6E6A64] tabular-nums">
                  {filteredInquiries.length} inquiry
                  {filteredInquiries.length === 1 ? '' : ' entries'}
                </span>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="bg-white border border-[#E5DFD7] rounded-xl p-10 text-center">
                  <Mail className="w-8 h-8 text-[#B5AEA4] mx-auto mb-3" />
                  <p className="font-display font-bold text-base text-[#171717] mb-1">
                    {inquiries.length === 0
                      ? 'Your inbox is empty'
                      : 'No matching inquiries'}
                  </p>
                  <p className="text-sm text-[#6E6A64]">
                    {inquiries.length === 0
                      ? 'Submissions from the Contact section on your portfolio appear here automatically.'
                      : 'Try clearing your search query.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white border border-[#E5DFD7] rounded-xl p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        <div>
                          <div className="font-display font-bold text-base text-[#171717]">
                            {inq.name}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A64] mt-0.5">
                            <span>{inq.email}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#D97200]">
                              {inq.service}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{inq.budget}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {inq.submittedAt}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(inq.email);
                              } catch {
                                // ignore
                              }
                              setCopiedId(inq.id);
                              window.setTimeout(() => setCopiedId(null), 1800);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-medium text-[#171717] cursor-pointer"
                          >
                            {copiedId === inq.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Email</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            aria-label={`Delete inquiry from ${inq.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-[#6E6A64] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#3D3A37] leading-relaxed whitespace-pre-wrap">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------------- BRAND & NAV TAB ----------------------- */}
          {activeTab === 'brand' && (
            <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-6 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Brand Name</label>
                  <input
                    type="text"
                    value={draft.brand.name}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        brand: { ...p.brand, name: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Header Primary CTA Label</label>
                  <input
                    type="text"
                    value={draft.brand.ctaLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        brand: { ...p.brand, ctaLabel: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Accent Color</label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={draft.brand.accentColor || '#FF8A00'}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, accentColor: e.target.value },
                        }))
                      }
                      className="w-11 h-10 rounded-lg border border-[#DCD5CC] bg-white p-1 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draft.brand.accentColor}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, accentColor: e.target.value },
                        }))
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Custom Logo Image (Optional)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft.brand.logoImageUrl}
                      placeholder="Leave empty for default clover mark"
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, logoImageUrl: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold text-[#171717] shrink-0 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) =>
                              updateDraft((p) => ({
                                ...p,
                                brand: { ...p.brand, logoImageUrl: url },
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFEAE3]">
                <h3 className="font-display font-bold text-sm text-[#171717] mb-4">
                  Top Navigation Labels
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {(
                    ['home', 'about', 'services', 'project', 'blog', 'contact'] as const
                  ).map((key) => (
                    <div key={key}>
                      <label className={labelCls}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </label>
                      <input
                        type="text"
                        value={draft.brand.navLabels[key]}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            brand: {
                              ...p.brand,
                              navLabels: { ...p.brand.navLabels, [key]: e.target.value },
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------------- HERO & ABOUT TAB ---------------------- */}
          {activeTab === 'hero-about' && (
            <div className="space-y-6 max-w-4xl">
              {/* Hero Settings */}
              <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                <h2 className="font-display font-bold text-base text-[#171717]">
                  Hero Section
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Headline Line 1</label>
                    <input
                      type="text"
                      value={draft.hero.line1}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, line1: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Headline Line 2</label>
                    <input
                      type="text"
                      value={draft.hero.line2}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, line2: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hollow Stroke Substring</label>
                    <input
                      type="text"
                      value={draft.hero.hollowWord}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, hollowWord: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Scroll Badge Ring Text</label>
                    <input
                      type="text"
                      value={draft.hero.scrollBadgeText}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, scrollBadgeText: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hero Portrait Image</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draft.hero.portraitUrl}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            hero: { ...p.hero, portraitUrl: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleImageUpload(f, (url) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: {
                                    ...p.hero,
                                    portraitUrl: url,
                                    useChromaCutout: false,
                                  },
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#4F4C48] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.hero.useChromaCutout}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, useChromaCutout: e.target.checked },
                      }))
                    }
                    className="rounded border-[#DCD5CC]"
                  />
                  <span>Use studio chroma-key green background removal cutout</span>
                </label>
              </div>

              {/* About Section */}
              <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                <h2 className="font-display font-bold text-base text-[#171717]">
                  About Section &amp; Metrics
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Eyebrow Greeting</label>
                    <input
                      type="text"
                      value={draft.about.eyebrow}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          about: { ...p.about, eyebrow: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Heading</label>
                    <input
                      type="text"
                      value={draft.about.heading}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          about: { ...p.about, heading: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Biography</label>
                  <textarea
                    rows={3}
                    value={draft.about.bio}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        about: { ...p.about, bio: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>About Portrait Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft.about.portraitUrl}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          about: { ...p.about, portraitUrl: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold shrink-0 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) =>
                              updateDraft((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  portraitUrl: url,
                                  useChromaCutout: false,
                                },
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EFEAE3]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#4F4C48]">
                      Highlight Statistics
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {draft.about.stats.map((stat, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg bg-[#F8F5F1] border border-[#E8E2DA] space-y-2"
                      >
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            aria-label={`Stat ${idx + 1} number`}
                            value={stat.value}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              updateDraft((p) => {
                                const stats = [...p.about.stats];
                                stats[idx] = { ...stats[idx], value: val };
                                return { ...p, about: { ...p.about, stats } };
                              });
                            }}
                            className={`${inputCls} col-span-2 font-mono tabular-nums`}
                          />
                          <input
                            type="text"
                            aria-label={`Stat ${idx + 1} suffix`}
                            value={stat.suffix}
                            onChange={(e) => {
                              const suffix = e.target.value;
                              updateDraft((p) => {
                                const stats = [...p.about.stats];
                                stats[idx] = { ...stats[idx], suffix };
                                return { ...p, about: { ...p.about, stats } };
                              });
                            }}
                            className={`${inputCls} font-mono`}
                          />
                        </div>
                        <input
                          type="text"
                          aria-label={`Stat ${idx + 1} label`}
                          value={stat.label}
                          onChange={(e) => {
                            const label = e.target.value;
                            updateDraft((p) => {
                              const stats = [...p.about.stats];
                              stats[idx] = { ...stats[idx], label };
                              return { ...p, about: { ...p.about, stats } };
                            });
                          }}
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ------------------------ PROJECTS TAB ------------------------ */}
          {activeTab === 'projects' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Project List */}
              <div className="lg:col-span-4 bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#EFEAE3] flex items-center justify-between gap-2">
                  <input
                    type="text"
                    aria-label="Projects section heading"
                    value={draft.projectsSection.heading}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        projectsSection: {
                          ...p.projectsSection,
                          heading: e.target.value,
                        },
                      }))
                    }
                    className="font-display font-bold text-sm text-[#171717] bg-transparent border-b border-transparent focus:border-[#171717] focus:outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newProj: ProjectItem = {
                        id: `proj_${Date.now()}`,
                        title: 'New Case Study',
                        category: 'UI Design',
                        client: 'Client Name',
                        year: '2026',
                        timeline: '6 Weeks',
                        role: 'Lead UI/UX Designer',
                        summary: 'Brief summary of the product design outcome.',
                        challenge: 'Describe the core user and business challenge.',
                        solution: 'Describe how your design approach solved it.',
                        metrics: [{ label: 'Conversion Lift', value: '+35%' }],
                        deliverables: ['UI Architecture', 'Interactive Prototype'],
                        mockupType: 'bitx',
                        customImageUrl: '',
                        featured: false,
                      };
                      updateDraft((p) => ({
                        ...p,
                        projectsSection: {
                          ...p.projectsSection,
                          items: [...p.projectsSection.items, newProj],
                        },
                      }));
                      setSelectedProjectId(newProj.id);
                    }}
                    className="inline-flex items-center gap-1 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold px-2.5 py-1.5 rounded-md shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="divide-y divide-[#EFEAE3]">
                  {draft.projectsSection.items.map((proj) => {
                    const active = selectedProject?.id === proj.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setSelectedProjectId(proj.id)}
                        className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                          active ? 'bg-[#F8F4EE]' : 'hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-[#171717] truncate">
                            {proj.title}
                          </span>
                          {proj.featured && (
                            <Star className="w-3.5 h-3.5 text-[var(--color-accent)] fill-current shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-[#6E6A64] mt-0.5">
                          {proj.category} · {proj.year}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project Editor */}
              {selectedProject && (
                <div className="lg:col-span-8 bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEAE3]">
                    <h2 className="font-display font-bold text-base text-[#171717]">
                      Edit Project
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            projectsSection: {
                              ...p.projectsSection,
                              items: p.projectsSection.items.map((item) => ({
                                ...item,
                                featured: item.id === selectedProject.id,
                              })),
                            },
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          selectedProject.featured
                            ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                            : 'border-[#DCD5CC] text-[#171717] hover:border-[#171717]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>
                          {selectedProject.featured ? 'Lead Featured' : 'Set as Lead'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = draft.projectsSection.items.filter(
                            (i) => i.id !== selectedProject.id
                          );
                          updateDraft((p) => ({
                            ...p,
                            projectsSection: {
                              ...p.projectsSection,
                              items: remaining,
                            },
                          }));
                          setSelectedProjectId(remaining[0]?.id ?? '');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-xs font-semibold text-[#6E6A64] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const patchProject = (patch: Partial<ProjectItem>) =>
                      updateDraft((p) => ({
                        ...p,
                        projectsSection: {
                          ...p.projectsSection,
                          items: p.projectsSection.items.map((item) =>
                            item.id === selectedProject.id ? { ...item, ...patch } : item
                          ),
                        },
                      }));

                    return (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Project Title</label>
                            <input
                              type="text"
                              value={selectedProject.title}
                              onChange={(e) => patchProject({ title: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Category</label>
                            <select
                              value={selectedProject.category}
                              onChange={(e) =>
                                patchProject({
                                  category: e.target.value as ProjectItem['category'],
                                })
                              }
                              className={inputCls}
                            >
                              <option value="UI Design">UI Design</option>
                              <option value="UX & Mobile">UX &amp; Mobile</option>
                              <option value="Design Systems">Design Systems</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div>
                            <label className={labelCls}>Client</label>
                            <input
                              type="text"
                              value={selectedProject.client}
                              onChange={(e) => patchProject({ client: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Year</label>
                            <input
                              type="text"
                              value={selectedProject.year}
                              onChange={(e) => patchProject({ year: e.target.value })}
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Timeline</label>
                            <input
                              type="text"
                              value={selectedProject.timeline}
                              onChange={(e) => patchProject({ timeline: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Role</label>
                            <input
                              type="text"
                              value={selectedProject.role}
                              onChange={(e) => patchProject({ role: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Preview Style</label>
                            <select
                              value={selectedProject.mockupType}
                              onChange={(e) =>
                                patchProject({
                                  mockupType: e.target.value as ProjectItem['mockupType'],
                                })
                              }
                              className={inputCls}
                            >
                              <option value="bitx">Bitx Crypto Dashboard</option>
                              <option value="veloce">Veloce EV Companion</option>
                              <option value="lumia">Lumia Design System</option>
                              <option value="aurelia">Aurelia Wealth UI</option>
                              <option value="custom">Custom Uploaded Screenshot</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>
                              Custom Project Image (Overrides Mockup)
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={selectedProject.customImageUrl || ''}
                                placeholder="Optional image URL"
                                onChange={(e) =>
                                  patchProject({ customImageUrl: e.target.value })
                                }
                                className={inputCls}
                              />
                              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold shrink-0 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  className="sr-only"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      handleImageUpload(f, (url) =>
                                        patchProject({
                                          customImageUrl: url,
                                          mockupType: 'custom',
                                        })
                                      );
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Summary</label>
                          <textarea
                            rows={2}
                            value={selectedProject.summary}
                            onChange={(e) => patchProject({ summary: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>The Challenge</label>
                            <textarea
                              rows={3}
                              value={selectedProject.challenge}
                              onChange={(e) =>
                                patchProject({ challenge: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Design Approach</label>
                            <textarea
                              rows={3}
                              value={selectedProject.solution}
                              onChange={(e) => patchProject({ solution: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>
                            Deliverables (one per line)
                          </label>
                          <textarea
                            rows={3}
                            value={selectedProject.deliverables.join('\n')}
                            onChange={(e) =>
                              patchProject({
                                deliverables: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* ------------------------ SERVICES TAB ------------------------ */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#EFEAE3] flex items-center justify-between">
                  <span className="font-display font-bold text-sm">Services</span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextNum = `0${draft.servicesSection.items.length + 1}.`;
                      const item: ServiceItem = {
                        id: `srv_${Date.now()}`,
                        number: nextNum,
                        title: 'New Design Service',
                        shortDescription: 'Concise overview of this service.',
                        fullDescription: 'Detailed scope and engagement overview.',
                        deliverables: ['Discovery Workshop', 'UI Prototypes'],
                        typicalTimeline: '4 weeks',
                        startingRate: 'From $5,000',
                      };
                      updateDraft((p) => ({
                        ...p,
                        servicesSection: {
                          ...p.servicesSection,
                          items: [...p.servicesSection.items, item],
                        },
                      }));
                      setSelectedServiceId(item.id);
                    }}
                    className="inline-flex items-center gap-1 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="divide-y divide-[#EFEAE3]">
                  {draft.servicesSection.items.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        selectedService?.id === srv.id
                          ? 'bg-[#F8F4EE]'
                          : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#171717]">
                        <span className="font-mono text-xs text-[#D97200] mr-2">
                          {srv.number}
                        </span>
                        {srv.title}
                      </div>
                      <div className="text-xs text-[#6E6A64] mt-0.5">
                        {srv.typicalTimeline} · {srv.startingRate}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedService && (
                <div className="lg:col-span-8 bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-[#EFEAE3]">
                    <h2 className="font-display font-bold text-base">Edit Service</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const rest = draft.servicesSection.items.filter(
                          (s) => s.id !== selectedService.id
                        );
                        updateDraft((p) => ({
                          ...p,
                          servicesSection: { ...p.servicesSection, items: rest },
                        }));
                        setSelectedServiceId(rest[0]?.id ?? '');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-xs font-semibold text-[#6E6A64] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {(() => {
                    const patchService = (patch: Partial<ServiceItem>) =>
                      updateDraft((p) => ({
                        ...p,
                        servicesSection: {
                          ...p.servicesSection,
                          items: p.servicesSection.items.map((s) =>
                            s.id === selectedService.id ? { ...s, ...patch } : s
                          ),
                        },
                      }));

                    return (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div>
                            <label className={labelCls}>Index</label>
                            <input
                              type="text"
                              value={selectedService.number}
                              onChange={(e) => patchService({ number: e.target.value })}
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className={labelCls}>Title</label>
                            <input
                              type="text"
                              value={selectedService.title}
                              onChange={(e) => patchService({ title: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Typical Timeline</label>
                            <input
                              type="text"
                              value={selectedService.typicalTimeline}
                              onChange={(e) =>
                                patchService({ typicalTimeline: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Starting Rate</label>
                            <input
                              type="text"
                              value={selectedService.startingRate}
                              onChange={(e) =>
                                patchService({ startingRate: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Short Description</label>
                          <textarea
                            rows={2}
                            value={selectedService.shortDescription}
                            onChange={(e) =>
                              patchService({ shortDescription: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className={labelCls}>Expanded Details</label>
                          <textarea
                            rows={3}
                            value={selectedService.fullDescription}
                            onChange={(e) =>
                              patchService({ fullDescription: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className={labelCls}>Deliverables (one per line)</label>
                          <textarea
                            rows={4}
                            value={selectedService.deliverables.join('\n')}
                            onChange={(e) =>
                              patchService({
                                deliverables: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* ---------------------- TESTIMONIALS TAB ---------------------- */}
          {activeTab === 'testimonials' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#EFEAE3] flex items-center justify-between">
                  <span className="font-display font-bold text-sm">Testimonials</span>
                  <button
                    type="button"
                    onClick={() => {
                      const item: TestimonialItem = {
                        id: `test_${Date.now()}`,
                        quote: 'Working together elevated our entire product experience.',
                        author: 'Jordan Hayes',
                        role: 'VP of Product',
                        company: 'Acme Labs',
                        outcome: '+40% activation',
                        initials: 'JH',
                      };
                      updateDraft((p) => ({
                        ...p,
                        testimonialsSection: {
                          ...p.testimonialsSection,
                          items: [...p.testimonialsSection.items, item],
                        },
                      }));
                      setSelectedTestimonialId(item.id);
                    }}
                    className="inline-flex items-center gap-1 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="divide-y divide-[#EFEAE3]">
                  {draft.testimonialsSection.items.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTestimonialId(t.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        selectedTestimonial?.id === t.id
                          ? 'bg-[#F8F4EE]'
                          : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="font-semibold text-sm text-[#171717]">
                        {t.author}
                      </div>
                      <div className="text-xs text-[#6E6A64] truncate">
                        {t.role} · {t.company}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedTestimonial && (
                <div className="lg:col-span-8 bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-[#EFEAE3]">
                    <h2 className="font-display font-bold text-base">Edit Testimonial</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const rest = draft.testimonialsSection.items.filter(
                          (t) => t.id !== selectedTestimonial.id
                        );
                        updateDraft((p) => ({
                          ...p,
                          testimonialsSection: { ...p.testimonialsSection, items: rest },
                        }));
                        setSelectedTestimonialId(rest[0]?.id ?? '');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-xs font-semibold text-[#6E6A64] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {(() => {
                    const patch = (next: Partial<TestimonialItem>) =>
                      updateDraft((p) => ({
                        ...p,
                        testimonialsSection: {
                          ...p.testimonialsSection,
                          items: p.testimonialsSection.items.map((t) =>
                            t.id === selectedTestimonial.id ? { ...t, ...next } : t
                          ),
                        },
                      }));

                    return (
                      <>
                        <div>
                          <label className={labelCls}>Client Quote</label>
                          <textarea
                            rows={4}
                            value={selectedTestimonial.quote}
                            onChange={(e) => patch({ quote: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <label className={labelCls}>Author Name</label>
                            <input
                              type="text"
                              value={selectedTestimonial.author}
                              onChange={(e) => patch({ author: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Initials</label>
                            <input
                              type="text"
                              maxLength={3}
                              value={selectedTestimonial.initials}
                              onChange={(e) => patch({ initials: e.target.value })}
                              className={`${inputCls} font-mono uppercase`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>Role</label>
                            <input
                              type="text"
                              value={selectedTestimonial.role}
                              onChange={(e) => patch({ role: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Company</label>
                            <input
                              type="text"
                              value={selectedTestimonial.company}
                              onChange={(e) => patch({ company: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Measured Outcome</label>
                            <input
                              type="text"
                              value={selectedTestimonial.outcome}
                              onChange={(e) => patch({ outcome: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* -------------------------- BLOG TAB -------------------------- */}
          {activeTab === 'blog' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#EFEAE3] flex items-center justify-between">
                  <span className="font-display font-bold text-sm">Articles</span>
                  <button
                    type="button"
                    onClick={() => {
                      const item: BlogArticle = {
                        id: `art_${Date.now()}`,
                        title: 'New Design Essay',
                        category: 'UI Design',
                        date: new Date().toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        }),
                        readTime: '4 min read',
                        image: PORTFOLIO_ASSETS.blogDesignSystems,
                        excerpt: 'A concise summary of the article takeaways.',
                        content: ['Write your article paragraphs here.'],
                      };
                      updateDraft((p) => ({
                        ...p,
                        blogSection: {
                          ...p.blogSection,
                          items: [item, ...p.blogSection.items],
                        },
                      }));
                      setSelectedArticleId(item.id);
                    }}
                    className="inline-flex items-center gap-1 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Post</span>
                  </button>
                </div>
                <div className="divide-y divide-[#EFEAE3]">
                  {draft.blogSection.items.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setSelectedArticleId(art.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        selectedArticle?.id === art.id
                          ? 'bg-[#F8F4EE]'
                          : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="font-semibold text-sm text-[#171717] line-clamp-1">
                        {art.title}
                      </div>
                      <div className="text-xs text-[#6E6A64] mt-0.5">
                        {art.category} · {art.date}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedArticle && (
                <div className="lg:col-span-8 bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-[#EFEAE3]">
                    <h2 className="font-display font-bold text-base">Edit Article</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const rest = draft.blogSection.items.filter(
                          (a) => a.id !== selectedArticle.id
                        );
                        updateDraft((p) => ({
                          ...p,
                          blogSection: { ...p.blogSection, items: rest },
                        }));
                        setSelectedArticleId(rest[0]?.id ?? '');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-xs font-semibold text-[#6E6A64] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {(() => {
                    const patchArt = (next: Partial<BlogArticle>) =>
                      updateDraft((p) => ({
                        ...p,
                        blogSection: {
                          ...p.blogSection,
                          items: p.blogSection.items.map((a) =>
                            a.id === selectedArticle.id ? { ...a, ...next } : a
                          ),
                        },
                      }));

                    return (
                      <>
                        <div>
                          <label className={labelCls}>Article Title</label>
                          <input
                            type="text"
                            value={selectedArticle.title}
                            onChange={(e) => patchArt({ title: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>Category</label>
                            <input
                              type="text"
                              value={selectedArticle.category}
                              onChange={(e) => patchArt({ category: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Date</label>
                            <input
                              type="text"
                              value={selectedArticle.date}
                              onChange={(e) => patchArt({ date: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Read Time</label>
                            <input
                              type="text"
                              value={selectedArticle.readTime}
                              onChange={(e) => patchArt({ readTime: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Cover Image</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={selectedArticle.image}
                              onChange={(e) => patchArt({ image: e.target.value })}
                              className={inputCls}
                            />
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD5CC] hover:border-[#171717] text-xs font-semibold shrink-0 cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleImageUpload(f, (url) =>
                                      patchArt({ image: url })
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Excerpt</label>
                          <textarea
                            rows={2}
                            value={selectedArticle.excerpt}
                            onChange={(e) => patchArt({ excerpt: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className={labelCls}>
                            Article Body (separate paragraphs with a blank line)
                          </label>
                          <textarea
                            rows={7}
                            value={selectedArticle.content.join('\n\n')}
                            onChange={(e) =>
                              patchArt({
                                content: e.target.value
                                  .split(/\n\s*\n/)
                                  .map((para) => para.trim())
                                  .filter(Boolean),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* ------------------------- RESUME TAB ------------------------- */}
          {activeTab === 'resume' && (
            <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-5 max-w-3xl">
              <h2 className="font-display font-bold text-base text-[#171717]">
                Curriculum Vitae (DOWNLOAD CV Modal)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    type="text"
                    value={draft.resume.fullName}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: { ...p.resume, fullName: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Role Title</label>
                  <input
                    type="text"
                    value={draft.resume.role}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: { ...p.resume, role: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    type="text"
                    value={draft.resume.location}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: { ...p.resume, location: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    type="email"
                    value={draft.resume.email}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: { ...p.resume, email: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Website</label>
                  <input
                    type="text"
                    value={draft.resume.website}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: { ...p.resume, website: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Executive Summary</label>
                <textarea
                  rows={3}
                  value={draft.resume.summary}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      resume: { ...p.resume, summary: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Core Skills (comma-separated)</label>
                  <textarea
                    rows={4}
                    value={draft.resume.skills.join(', ')}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: {
                          ...p.resume,
                          skills: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Awards &amp; Recognition (one per line)</label>
                  <textarea
                    rows={4}
                    value={draft.resume.awards.join('\n')}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        resume: {
                          ...p.resume,
                          awards: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ------------------- CONTACT & SECURITY TAB ------------------- */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-[#171717]">
                  Contact &amp; Footer Copy
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Contact Email</label>
                    <input
                      type="email"
                      value={draft.contact.email}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, email: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Location Line</label>
                    <input
                      type="text"
                      value={draft.contact.location}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, location: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Contact Heading</label>
                  <input
                    type="text"
                    value={draft.contact.heading}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, heading: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Availability Description</label>
                  <textarea
                    rows={2}
                    value={draft.contact.description}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, description: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Footer Copyright</label>
                  <input
                    type="text"
                    value={draft.contact.copyright}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: { ...p.contact, copyright: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Admin Credentials Management */}
              <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-[#171717]">
                  Admin Credentials
                </h2>
                {envConfigured ? (
                  <p className="text-sm text-[#6E6A64]">
                    Admin credentials are currently managed through environment secrets (
                    <span className="font-mono text-xs">ADMIN_USERNAME</span> /{' '}
                    <span className="font-mono text-xs">ADMIN_PASSKEY</span>).
                  </p>
                ) : (
                  <form onSubmit={handleChangeCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={labelCls}>Current Passkey</label>
                        <input
                          type="password"
                          value={currentPasskey}
                          onChange={(e) => setCurrentPasskey(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>New Username</label>
                        <input
                          type="text"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>New Passkey</label>
                        <input
                          type="password"
                          value={newPasskey}
                          onChange={(e) => setNewPasskey(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={credsBusy}
                      className="inline-flex items-center gap-2 bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold uppercase tracking-[0.06em] px-4 py-2.5 rounded-[4px] transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{credsBusy ? 'Updating...' : 'Update Credentials'}</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Restore Factory Content */}
              <div className="bg-white border border-[#E5DFD7] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-base text-[#171717]">
                    Reset Portfolio Content
                  </h2>
                  <p className="text-xs text-[#6E6A64] mt-1">
                    Restore all copy, projects, services, and articles back to the
                    default Qurifolio starter content.
                  </p>
                </div>

                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3.5 py-2 rounded-lg border border-[#DCD5CC] text-xs font-semibold text-[#171717] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      disabled={saving}
                      className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCD5CC] hover:border-red-500 hover:text-red-600 text-xs font-semibold text-[#4F4C48] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Defaults</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
