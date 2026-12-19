import { useEffect, useRef, useState } from 'react';

interface CutoutPortraitProps {
  src: string;
  alt: string;
  className?: string;
  /** Optional tone preset tuned for light or dark background contrast */
  tone?: 'hero' | 'dark';
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Renders a studio portrait photographed on a chroma-key green backdrop as a
 * razor-sharp, transparent-background editorial black-and-white cutout.
 * Green spill is eliminated before luminance conversion so edges blend
 * seamlessly over typography, geometric accents, and dark/light surfaces.
 */
export default function CutoutPortrait({
  src,
  alt,
  className = '',
  tone = 'hero',
}: CutoutPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const w = img.naturalWidth;
      const h = img.naturalHeight;
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample corner green dominance to calibrate threshold dynamically
      const sampleIndices = [
        (2 * w + 2) * 4,
        (2 * w + (w - 3)) * 4,
        (Math.floor(h * 0.25) * w + 3) * 4,
        (Math.floor(h * 0.25) * w + (w - 4)) * 4,
      ];
      let avgBgGreenDom = 0;
      for (const idx of sampleIndices) {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        avgBgGreenDom += g - Math.max(r, b);
      }
      avgBgGreenDom /= sampleIndices.length;

      // Keying thresholds calibrated to clean green screen studios
      const lowCut = Math.max(14, avgBgGreenDom * 0.14);
      const highCut = Math.max(52, avgBgGreenDom * 0.42);

      const contrast = tone === 'dark' ? 1.1 : 1.14;
      const brightnessOffset = tone === 'dark' ? 4 : 6;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const maxRB = r > b ? r : b;
        const greenDom = g - maxRB;

        // Compute alpha transparency from green screen dominance
        let alpha = 255;
        if (greenDom > lowCut && g > 55) {
          const factor = smoothstep(lowCut, highCut, greenDom);
          alpha = Math.round(255 * (1 - factor));
        }

        if (alpha <= 4) {
          data[i + 3] = 0;
          continue;
        }

        // Remove any green bounce spill before converting to monochrome
        const despilledG = g > maxRB ? maxRB * 0.96 : g;
        let lum = 0.30 * r + 0.59 * despilledG + 0.11 * b;

        // Apply crisp studio editorial contrast curve
        lum = (lum - 128) * contrast + 128 + brightnessOffset;
        if (lum < 14) lum = 14;
        if (lum > 244) lum = 244;

        const v = Math.round(lum);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = alpha;
      }

      // Soft bottom edge feather (bottom 3px) to sit cleanly on section seam
      const fadeRows = 3;
      for (let y = h - fadeRows; y < h; y++) {
        const mult = (h - y) / fadeRows;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4 + 3;
          data[idx] = Math.round(data[idx] * mult);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setReady(true);
    };

    img.onerror = () => {
      if (!cancelled) setFailed(true);
    };

    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, tone]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center rounded-2xl bg-neutral-800/40 text-neutral-400 text-sm font-medium ${className}`}
      >
        {alt}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`block select-none pointer-events-none transition-opacity duration-300 ${
        ready ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
