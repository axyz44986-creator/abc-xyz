import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Lock, Mail, MapPin, Send } from 'lucide-react';
import { QurifolioLogo } from './Navbar';
import {
  BrandConfig,
  ContactConfig,
  InquiryRecord,
  ServiceItem,
} from '../data/portfolioData';

interface ContactFooterProps {
  brand: BrandConfig;
  contact: ContactConfig;
  services: ServiceItem[];
  preselectedService: string;
  onOpenCv: () => void;
  onOpenAdmin: () => void;
}

export default function ContactFooter({
  brand,
  contact,
  services,
  preselectedService,
  onOpenCv,
  onOpenAdmin,
}: ContactFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(services[0]?.title ?? 'UI/UX Product Design');
  const [budget, setBudget] = useState('$5k – $10k');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<InquiryRecord | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
    }
  }, [preselectedService]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email, and a short project brief.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          service,
          budget,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not submit inquiry right now.');
        return;
      }

      setSubmitted(data.inquiry as InquiryRecord);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error while sending inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#141414] text-white pt-20 sm:pt-24 pb-10 overflow-hidden"
    >
      {/* Subtle architectural dark checkerboard */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-[4%] grid grid-cols-4 w-[220px] opacity-60"
      >
        {Array.from({ length: 12 }).map((_, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          return (
            <div
              key={idx}
              className={`aspect-square ${(row + col) % 2 === 0 ? 'bg-white/[0.025]' : ''}`}
            />
          );
        })}
      </div>

      <div className="relative max-w-[1120px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-white/[0.09]">
          {/* Left Column: Direct Contact Details */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="font-display font-bold text-[var(--color-accent)] text-xs tracking-[0.12em] uppercase mb-3">
                {contact.eyebrow}
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.08] tracking-tight text-white mb-5 [text-wrap:balance]">
                {contact.heading}
              </h2>
              <p className="text-[#A8A8A8] text-[15px] leading-[1.7] max-w-md mb-8">
                {contact.description}
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 max-w-md">
                  <div className="flex items-center gap-3 min-w-0">
                    <Mail className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                    <span className="text-sm font-medium text-white truncate">
                      {contact.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CFCFCF] hover:text-[var(--color-accent)] transition-colors shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 text-sm text-[#A8A8A8] px-1">
                  <MapPin className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                  <span>{contact.location}</span>
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-xs font-semibold uppercase tracking-[0.08em] text-[#B8B8B8]">
              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center gap-1 hover:text-[var(--color-accent)] transition-colors cursor-pointer"
              >
                <span>Resume / CV</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="#projects"
                className="inline-flex items-center gap-1 hover:text-[var(--color-accent)] transition-colors"
              >
                <span>Case Studies</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-1 hover:text-[var(--color-accent)] transition-colors"
              >
                <span>Services</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Project Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#1C1C1C] border border-white/[0.08] rounded-2xl p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white mb-2">
                    Inquiry Received, {submitted.name}
                  </h3>
                  <p className="text-sm text-[#B5B5B5] max-w-md mx-auto mb-6 leading-relaxed">
                    Thank you for reaching out regarding{' '}
                    <span className="text-white font-medium">{submitted.service}</span> (
                    {submitted.budget}). We will reply to{' '}
                    <span className="text-white font-medium">{submitted.email}</span>{' '}
                    within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="inline-flex items-center gap-2 bg-white text-[#141414] hover:bg-[var(--color-accent)] hover:text-white text-xs font-semibold uppercase tracking-[0.06em] px-5 py-2.5 rounded-[4px] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#CCCCCC] mb-2"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#CCCCCC] mb-2"
                      >
                        Work Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-xs font-semibold text-[#CCCCCC] mb-2"
                      >
                        Service Needed
                      </label>
                      <select
                        id="contact-service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#CCCCCC] mb-2">
                        Estimated Budget
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {['$3k – $5k', '$5k – $10k', '$10k+'].map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setBudget(tier)}
                            className={`py-2.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                              budget === tier
                                ? 'bg-[var(--color-accent)] text-white'
                                : 'bg-[#141414] text-[#B5B5B5] border border-white/15 hover:border-white/30'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-brief"
                      className="block text-xs font-semibold text-[#CCCCCC] mb-2"
                    >
                      Project Brief
                    </label>
                    <textarea
                      id="contact-brief"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about your product goals, timeline, and what you'd like to design together..."
                      className="w-full rounded-lg bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-accent)] transition-colors resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-amber-400">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#8C8C8C]">{contact.responseNote}</span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:opacity-90 disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.08em] px-6 py-3 rounded-[4px] transition-opacity cursor-pointer"
                    >
                      <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Clean Bottom Footer Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#888888]">
          <QurifolioLogo brand={brand} dark />
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#home" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#blog" className="hover:text-white transition-colors">
              Blog
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#A8A8A8] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Panel</span>
            </button>
          </div>
          <p className="tabular-nums">{contact.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
