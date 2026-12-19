import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandConfig, ProjectItem, ServiceItem, getSafeUrl } from '../data/portfolioData';

interface NavbarProps {
  brand: BrandConfig;
  projects: ProjectItem[];
  services: ServiceItem[];
  onOpenCv: () => void;
  onOpenAdmin: () => void;
  onSelectProjectCategory: (category: 'All' | 'UI Design' | 'UX & Mobile' | 'Design Systems') => void;
  onOpenProjectById: (id: string) => void;
}

interface DropdownOption {
  label: string;
  action: () => void;
}

export function QurifolioLogo({
  brand,
  dark = false,
}: {
  brand: BrandConfig;
  dark?: boolean;
}) {
  const safeLogoUrl = getSafeUrl(brand.logoImageUrl);

  return (
    <a
      href="#home"
      className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-md whitespace-nowrap shrink-0"
    >
      {safeLogoUrl ? (
        <img
          src={safeLogoUrl}
          alt={`${brand.name} logo`}
          referrerPolicy="no-referrer"
          className="w-8 h-8 rounded-full object-cover shadow-xs transition-transform duration-200 group-hover:scale-105"
        />
      ) : (
        <span
          style={{ backgroundColor: brand.accentColor || '#FF8A00' }}
          className="w-8 h-8 rounded-full flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
            <circle cx="8.2" cy="8.2" r="2.7" />
            <circle cx="15.8" cy="8.2" r="2.7" />
            <circle cx="8.2" cy="15.8" r="2.7" />
            <circle cx="15.8" cy="15.8" r="2.7" />
          </svg>
        </span>
      )}
      <span
        className={`font-display font-bold text-[19px] tracking-tight ${
          dark ? 'text-white' : 'text-[#171717]'
        }`}
      >
        {brand.name}
      </span>
    </a>
  );
}

export default function Navbar({
  brand,
  projects,
  services,
  onOpenCv,
  onOpenAdmin,
  onSelectProjectCategory,
  onOpenProjectById,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const leadProject = projects[0];

  const dropdownMenus: Record<string, DropdownOption[]> = {
    home: [
      { label: 'Hero Overview', action: () => scrollToSection('#home') },
      { label: 'About', action: () => scrollToSection('#about') },
      { label: 'Client Stories', action: () => scrollToSection('#testimonials') },
      {
        label: 'Admin Panel',
        action: () => {
          setOpenMenu(null);
          onOpenAdmin();
        },
      },
    ],
    services:
      services.length > 0
        ? services.slice(0, 5).map((s) => ({
            label: s.title,
            action: () => scrollToSection('#services'),
          }))
        : [{ label: 'All Services', action: () => scrollToSection('#services') }],
    project: [
      ...(leadProject
        ? [
            {
              label: leadProject.title,
              action: () => {
                setOpenMenu(null);
                onOpenProjectById(leadProject.id);
              },
            },
          ]
        : []),
      {
        label: 'All Featured Work',
        action: () => {
          onSelectProjectCategory('All');
          scrollToSection('#projects');
        },
      },
      {
        label: 'UI Design Cases',
        action: () => {
          onSelectProjectCategory('UI Design');
          scrollToSection('#projects');
        },
      },
      {
        label: 'Design Systems',
        action: () => {
          onSelectProjectCategory('Design Systems');
          scrollToSection('#projects');
        },
      },
    ],
    blog: [
      { label: 'Latest Insights', action: () => scrollToSection('#blog') },
      { label: 'All Articles', action: () => scrollToSection('#blog') },
    ],
  };

  const navItems = [
    { key: 'home', label: brand.navLabels.home, hasDropdown: true, target: '#home' },
    { key: 'about', label: brand.navLabels.about, hasDropdown: false, target: '#about' },
    { key: 'services', label: brand.navLabels.services, hasDropdown: true, target: '#services' },
    { key: 'project', label: brand.navLabels.project, hasDropdown: true, target: '#projects' },
    { key: 'blog', label: brand.navLabels.blog, hasDropdown: true, target: '#blog' },
    { key: 'contact', label: brand.navLabels.contact, hasDropdown: false, target: '#contact' },
  ] as const;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#F3EFEA]/95 backdrop-blur-md border-b border-[#E4DDD5]'
          : 'bg-[#F3EFEA] border-b border-transparent'
      }`}
    >
      <div
        ref={navRef}
        className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] sm:h-[78px] flex items-center justify-between gap-8"
      >
        {/* Zone 1: Brand Wordmark */}
        <QurifolioLogo brand={brand} />

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const isOpen = openMenu === item.key;

            if (!item.hasDropdown) {
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="text-[11px] font-semibold tracking-[0.08em] text-[#2A2927] hover:text-[var(--color-accent)] transition-colors py-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.label}
                </button>
              );
            }

            return (
              <div key={item.key} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMenu(isOpen ? null : item.key)}
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.08em] py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isOpen
                      ? 'text-[var(--color-accent)]'
                      : 'text-[#2A2927] hover:text-[var(--color-accent)]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[var(--color-accent)]' : 'text-[#66635E]'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-56 bg-white rounded-xl border border-[#E7E1D9] shadow-[0_14px_34px_rgba(0,0,0,0.08)] py-1.5 z-50">
                    {dropdownMenus[item.key].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.action}
                        className="w-full text-left px-4 py-2.5 text-[13px] font-medium text-[#2A2927] hover:bg-[#F7F3EE] hover:text-[var(--color-accent)] transition-colors cursor-pointer truncate"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCv}
            className="hidden sm:inline-flex items-center justify-center bg-[#171717] hover:bg-[var(--color-accent)] text-white text-[11px] font-semibold tracking-[0.08em] px-5 py-2.5 rounded-[4px] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFEA]"
          >
            {brand.ctaLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCD5CC] text-[#171717] hover:bg-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F3EFEA] border-t border-[#E4DDD5] px-5 py-4 space-y-1 shadow-lg">
          {navItems.map((link) => (
            <button
              key={link.key}
              type="button"
              onClick={() => scrollToSection(link.target)}
              className="w-full text-left px-3 py-3 text-sm font-semibold text-[#171717] hover:text-[var(--color-accent)] hover:bg-white/60 rounded-lg transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full border border-[#DCD5CC] hover:border-[#171717] text-[#171717] text-xs font-semibold tracking-[0.08em] uppercase px-5 py-3 rounded-[4px] transition-colors cursor-pointer"
            >
              Admin Panel
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCv();
              }}
              className="w-full bg-[#171717] hover:bg-[var(--color-accent)] text-white text-xs font-semibold tracking-[0.08em] px-5 py-3 rounded-[4px] transition-colors cursor-pointer"
            >
              {brand.ctaLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
