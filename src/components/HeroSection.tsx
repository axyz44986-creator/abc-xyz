import CutoutPortrait from './CutoutPortrait';
import { HeroConfig, getSafeUrl } from '../data/portfolioData';

interface HeroSectionProps {
  hero: HeroConfig;
  accentColor: string;
}

export default function HeroSection({ hero, accentColor }: HeroSectionProps) {
  const handleScrollDown = () => {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const safePortrait = getSafeUrl(hero.portraitUrl);
  const line1 = hero.line1 || "I'M A UI/UX";
  const line2 = hero.line2 || 'DESIGNER';

  // Adapt display font size smoothly when custom headlines are longer than the default
  const maxChars = Math.max(line1.trim().length, line2.trim().length);
  const displaySizeClass =
    maxChars > 15
      ? 'text-[clamp(2rem,7.2vw,6.25rem)]'
      : maxChars > 11
      ? 'text-[clamp(2.45rem,8.8vw,7.75rem)]'
      : 'text-[clamp(3rem,10.8vw,9.25rem)]';

  // For transparent studio cutouts, match hollowWord or fall back to the middle 50% of line2
  const hollowWord = hero.hollowWord?.trim() || '';
  const rawHollowIdx = hollowWord
    ? line2.toUpperCase().indexOf(hollowWord.toUpperCase())
    : -1;
  const splitStart =
    rawHollowIdx >= 0 ? rawHollowIdx : Math.floor(line2.length * 0.25);
  const splitEnd =
    rawHollowIdx >= 0
      ? rawHollowIdx + hollowWord.length
      : Math.ceil(line2.length * 0.75);

  const beforeHollow = line2.slice(0, splitStart);
  const matchedHollow = line2.slice(splitStart, splitEnd);
  const afterHollow = line2.slice(splitEnd);

  return (
    <section
      id="home"
      className="relative bg-[#F3EFEA] pt-6 sm:pt-10 lg:pt-12 pb-0 overflow-x-clip"
    >
      <div className="relative max-w-[1160px] mx-auto px-4 sm:px-8">
        {/* Hero Stage Container */}
        <div className="relative flex flex-col items-center justify-end min-h-[430px] sm:min-h-[540px] md:min-h-[600px] lg:min-h-[650px]">
          {/* Layer 1: Giant Vibrant Accent 8-Arm Geometric Asterisk peeking behind left of portrait */}
          <svg
            viewBox="0 0 260 260"
            aria-hidden="true"
            style={{ color: accentColor || '#FF8A00' }}
            className="pointer-events-none select-none absolute left-[16%] sm:left-[18%] md:left-[21%] lg:left-[23%] bottom-[8%] sm:bottom-[5%] w-[180px] sm:w-[240px] md:w-[290px] lg:w-[325px] h-auto z-0"
          >
            <g transform="translate(130, 130)" fill="currentColor">
              <rect x="-24" y="-122" width="48" height="244" rx="2" />
              <rect x="-24" y="-122" width="48" height="244" rx="2" transform="rotate(45)" />
              <rect x="-24" y="-122" width="48" height="244" rx="2" transform="rotate(90)" />
              <rect x="-24" y="-122" width="48" height="244" rx="2" transform="rotate(135)" />
            </g>
          </svg>

          {/* Layer 2: Giant Solid Display Typography Behind Portrait */}
          <div
            aria-label={`${line1} ${line2}`}
            className="relative z-10 w-full text-center select-none pointer-events-none pb-[135px] sm:pb-[165px] md:pb-[180px] lg:pb-[195px]"
          >
            <h1
              className={`font-display font-extrabold uppercase text-[#171717] tracking-[-0.03em] leading-[1.03] ${displaySizeClass}`}
            >
              <span className="block whitespace-nowrap">{line1}</span>
              <span className="block whitespace-nowrap">{line2}</span>
            </h1>
          </div>

          {/* Layer 3: Portrait Cutout OR Custom Uploaded Photo with Clipped Dual-Line Text Overlay */}
          {safePortrait &&
            (hero.useChromaCutout ? (
              <>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-[290px] sm:w-[375px] md:w-[430px] lg:w-[475px] aspect-[3/4] flex items-end justify-center pointer-events-none">
                  <CutoutPortrait
                    src={safePortrait}
                    alt="Hero portrait"
                    tone="hero"
                    className="w-full h-full object-contain object-bottom"
                  />
                </div>

                {/* Hollow White-Stroke Overlay across Portrait Chest */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 z-30 w-full text-center select-none pointer-events-none pb-[135px] sm:pb-[165px] md:pb-[180px] lg:pb-[195px]"
                >
                  <div
                    className={`font-display font-extrabold uppercase tracking-[-0.03em] leading-[1.03] ${displaySizeClass}`}
                  >
                    <span className="block whitespace-nowrap opacity-0">{line1}</span>
                    <span className="block whitespace-nowrap">
                      <span className="opacity-0">{beforeHollow}</span>
                      <span className="hero-stroke-text">{matchedHollow}</span>
                      <span className="opacity-0">{afterHollow}</span>
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-[255px] sm:w-[330px] md:w-[378px] lg:w-[418px] h-[380px] sm:h-[475px] md:h-[530px] lg:h-[572px] rounded-t-3xl overflow-hidden shadow-xl pointer-events-none">
                <img
                  src={safePortrait}
                  alt="Hero portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top grayscale contrast-110"
                />
                {/* Subtle neutral contrast scrim so outlined text stays legible over bright skies */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/25"
                />
                {/* Exact sub-pixel aligned dual-line overlay clipped strictly inside the photo frame */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[100vw] text-center select-none pointer-events-none pb-[135px] sm:pb-[165px] md:pb-[180px] lg:pb-[195px]"
                >
                  <div
                    className={`font-display font-extrabold uppercase tracking-[-0.03em] leading-[1.03] ${displaySizeClass} hero-photo-overlay-text`}
                  >
                    <span className="block whitespace-nowrap">{line1}</span>
                    <span className="block whitespace-nowrap">{line2}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Circular Scroll-Down Badge straddling the seam between Hero and Dark About Section */}
      <button
        type="button"
        onClick={handleScrollDown}
        aria-label="Scroll down to About section"
        className="group absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 z-40 w-[94px] h-[94px] sm:w-[106px] sm:h-[106px] rounded-full bg-[#3A3A3A] shadow-[0_12px_30px_rgba(0,0,0,0.32)] flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[#141414]"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full animate-spin-slow" aria-hidden="true">
          <defs>
            <path
              id="scrollBadgeCirclePath"
              d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
            />
          </defs>
          <text
            fill="#FFFFFF"
            fontSize="9.4"
            fontWeight="600"
            letterSpacing="3.4"
            className="font-display uppercase"
          >
            <textPath href="#scrollBadgeCirclePath" startOffset="0%">
              {hero.scrollBadgeText || 'SCROLL DOWN . SCROLL DOWN .'}
            </textPath>
          </text>
        </svg>

        <span
          style={{ backgroundColor: accentColor || '#FF8A00' }}
          className="absolute inset-0 m-auto w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-full transition-transform group-hover:scale-105 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 24 32"
            className="w-4 h-6 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="4" y="2" width="16" height="28" rx="8" />
            <line
              x1="12"
              y1="8"
              x2="12"
              y2="13"
              strokeLinecap="round"
              className="animate-mouse-wheel"
            />
          </svg>
        </span>
      </button>
    </section>
  );
}
