import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import CutoutPortrait from './CutoutPortrait';
import { AboutConfig, getSafeUrl } from '../data/portfolioData';

interface AboutSectionProps {
  about: AboutConfig;
  accentColor: string;
}

export default function AboutSection({ about, accentColor }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [counts, setCounts] = useState<number[]>(about.stats.map((s) => s.value));
  const animatedRef = useRef(false);

  useEffect(() => {
    setCounts(about.stats.map((s) => s.value));
  }, [about.stats]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          const duration = 900;
          const start = performance.now();
          const targets = about.stats.map((s) => s.value);

          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCounts(targets.map((val) => Math.max(1, Math.round(val * eased))));
            if (progress < 1) requestAnimationFrame(step);
          };

          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [about.stats]);

  const safePortrait = getSafeUrl(about.portraitUrl);
  const accent = accentColor || '#FF8A00';

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#141414] text-white pt-28 sm:pt-32 lg:pt-36 pb-0 overflow-hidden"
    >
      {/* Subtle architectural dark checkerboard pattern in upper-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-14 right-[6%] sm:right-[10%] grid grid-cols-4 w-[240px] sm:w-[300px] opacity-80"
      >
        {Array.from({ length: 16 }).map((_, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const isFilled = (row + col) % 2 === 0;
          return (
            <div
              key={idx}
              className={`aspect-square ${isFilled ? 'bg-white/[0.032]' : 'bg-transparent'}`}
            />
          );
        })}
      </div>

      {/* Subtle diagonal hatch circle accent */}
      <svg
        viewBox="0 0 180 180"
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute right-[35%] bottom-[16%] w-[150px] h-[150px] opacity-25"
      >
        <defs>
          <pattern
            id="aboutDiagonalHatch"
            width="9"
            height="9"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="9" stroke={accent} strokeWidth="1.5" />
          </pattern>
        </defs>
        <circle cx="90" cy="90" r="85" fill="url(#aboutDiagonalHatch)" />
      </svg>

      <div className="relative max-w-[1120px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end">
        {/* Left Column: Intro Copy & Key Metrics */}
        <div className="lg:col-span-6 pb-10 lg:pb-24">
          <p className="font-display font-bold text-[#4D4D4D] text-xl sm:text-2xl tracking-[0.06em] uppercase mb-1.5">
            {about.eyebrow}
          </p>
          <h2 className="font-display font-extrabold text-white text-4xl sm:text-[48px] leading-[1.08] tracking-tight mb-5">
            {about.heading}
          </h2>
          <p className="text-[#B5B5B5] text-[15px] leading-[1.7] max-w-[430px] mb-10">
            {about.bio}
          </p>

          {/* Stacked Metrics */}
          <div className="max-w-[360px] divide-y divide-white/[0.09] border-b border-white/[0.09]">
            {about.stats.map((stat, index) => (
              <div
                key={`${stat.label}-${index}`}
                className="flex items-center justify-between py-4 first:pt-2"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-6 h-6 rounded-full bg-white text-[#141414] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <span className="font-display font-bold text-[26px] sm:text-[28px] tracking-tight text-white tabular-nums">
                    {counts[index] ?? stat.value}
                    {stat.suffix}
                  </span>
                </div>
                <span className="text-[14px] font-medium text-[#D6D6D6]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Portrait & Hand-Drawn Spark/Wave Accents */}
        <div className="lg:col-span-6 relative flex justify-center lg:justify-end items-end">
          <div className="relative w-[320px] sm:w-[410px] lg:w-[465px] aspect-[3/4] flex items-end justify-center">
            <svg
              viewBox="0 0 64 56"
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-[10%] right-[19%] sm:right-[21%] w-11 sm:w-12 h-auto z-20"
              fill="none"
            >
              <path d="M12 20 L20 6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M24 27 L42 15" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M27 38 L46 37" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            </svg>

            {safePortrait &&
              (about.useChromaCutout ? (
                <CutoutPortrait
                  src={safePortrait}
                  alt={about.heading}
                  tone="dark"
                  className="relative z-10 w-full h-full object-contain object-bottom"
                />
              ) : (
                <img
                  src={safePortrait}
                  alt={about.heading}
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-[86%] h-[86%] object-cover object-top rounded-t-3xl grayscale contrast-110"
                />
              ))}

            <svg
              viewBox="0 0 110 48"
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-[22%] right-[4%] sm:right-[2%] w-20 sm:w-24 h-auto z-20"
              fill="none"
            >
              <path
                d="M6 26 C 24 10, 42 36, 62 22 C 76 12, 88 22, 102 10"
                stroke="#FFFFFF"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M12 38 C 30 22, 48 44, 68 30 C 82 20, 92 28, 104 18"
                stroke={accent}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
