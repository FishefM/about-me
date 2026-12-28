import React, { useEffect, useRef } from 'react';

interface CascadeParticle {
  leftPct: number;
  startYFrac: number; // initial vertical offset fraction (0..1)
  scrollFactor: number; // px of particle movement per px of window.scrollY
  driftFactor: number; // passive drift multiplier
  kind: 'streak' | 'dot' | 'ring';
  width: number;
  height: number;
  color: string;
  color2?: string;
  glow?: string;
  opacity: number;
}

const CASCADE_PARTICLES: CascadeParticle[] = [
  // Left gutter
  { leftPct: 0.04, startYFrac: 0.06, scrollFactor: 0.66, driftFactor: 1.25, kind: 'streak', width: 2, height: 48, color: '#8b5cf6', color2: '#e879f9', opacity: 0.65 },
  { leftPct: 0.07, startYFrac: 0.24, scrollFactor: 0.46, driftFactor: 0.85, kind: 'dot', width: 6, height: 6, color: '#a78bfa', glow: 'rgba(167,139,250,0.45)', opacity: 0.72 },
  { leftPct: 0.11, startYFrac: 0.50, scrollFactor: 0.54, driftFactor: 0.7, kind: 'ring', width: 10, height: 10, color: 'rgba(167,139,250,0.7)', opacity: 0.55 },
  { leftPct: 0.03, startYFrac: 0.70, scrollFactor: 0.60, driftFactor: 1.05, kind: 'dot', width: 4, height: 4, color: '#e879f9', glow: 'rgba(232,121,249,0.4)', opacity: 0.65 },
  { leftPct: 0.14, startYFrac: 0.14, scrollFactor: 0.74, driftFactor: 1.35, kind: 'streak', width: 2, height: 56, color: '#d946ef', color2: '#a78bfa', opacity: 0.48 },
  { leftPct: 0.09, startYFrac: 0.86, scrollFactor: 0.42, driftFactor: 0.75, kind: 'dot', width: 6, height: 6, color: '#8b5cf6', glow: 'rgba(139,92,246,0.4)', opacity: 0.52 },
  { leftPct: 0.05, startYFrac: 0.42, scrollFactor: 0.51, driftFactor: 0.95, kind: 'dot', width: 4, height: 4, color: '#c4b5fd', glow: 'rgba(196,181,253,0.45)', opacity: 0.6 },

  // Inner subtle accents
  { leftPct: 0.24, startYFrac: 0.12, scrollFactor: 0.52, driftFactor: 0.65, kind: 'dot', width: 4, height: 4, color: '#a78bfa', opacity: 0.35 },
  { leftPct: 0.31, startYFrac: 0.62, scrollFactor: 0.41, driftFactor: 0.55, kind: 'ring', width: 8, height: 8, color: 'rgba(232,121,249,0.5)', opacity: 0.3 },
  { leftPct: 0.68, startYFrac: 0.20, scrollFactor: 0.48, driftFactor: 0.6, kind: 'dot', width: 4, height: 4, color: '#f0abfc', opacity: 0.35 },
  { leftPct: 0.76, startYFrac: 0.78, scrollFactor: 0.58, driftFactor: 0.9, kind: 'streak', width: 2, height: 40, color: '#a78bfa', color2: 'rgba(167,139,250,0)', opacity: 0.32 },

  // Right gutter
  { leftPct: 0.86, startYFrac: 0.12, scrollFactor: 0.70, driftFactor: 1.3, kind: 'streak', width: 2, height: 56, color: '#e879f9', color2: '#8b5cf6', opacity: 0.6 },
  { leftPct: 0.91, startYFrac: 0.34, scrollFactor: 0.45, driftFactor: 0.8, kind: 'dot', width: 6, height: 6, color: '#e879f9', glow: 'rgba(232,121,249,0.45)', opacity: 0.72 },
  { leftPct: 0.95, startYFrac: 0.56, scrollFactor: 0.64, driftFactor: 1.15, kind: 'dot', width: 4, height: 4, color: '#c4b5fd', glow: 'rgba(196,181,253,0.5)', opacity: 0.65 },
  { leftPct: 0.89, startYFrac: 0.74, scrollFactor: 0.53, driftFactor: 0.72, kind: 'ring', width: 10, height: 10, color: 'rgba(232,121,249,0.7)', opacity: 0.5 },
  { leftPct: 0.93, startYFrac: 0.04, scrollFactor: 0.78, driftFactor: 1.4, kind: 'streak', width: 2, height: 48, color: '#8b5cf6', color2: 'rgba(139,92,246,0)', opacity: 0.52 },
  { leftPct: 0.84, startYFrac: 0.90, scrollFactor: 0.44, driftFactor: 0.78, kind: 'dot', width: 6, height: 6, color: '#a78bfa', glow: 'rgba(167,139,250,0.4)', opacity: 0.55 },
  { leftPct: 0.96, startYFrac: 0.30, scrollFactor: 0.57, driftFactor: 1.0, kind: 'dot', width: 4, height: 4, color: '#a78bfa', glow: 'rgba(167,139,250,0.4)', opacity: 0.6 },
];

const WRAP_PAD_PX = 80;
const PASSIVE_DRIFT_PX_PER_MS = 0.02;

const ScrollCascade: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    // Stable vertical wrap span locked to the initial large-viewport height so mobile toolbar show/hide never jumps particles
    let stableHeight = Math.max(container.clientHeight || window.innerHeight, window.innerHeight);

    const resizeCanvas = () => {
      const nextW = Math.max(1, container.clientWidth || window.innerWidth);
      const nextH = Math.max(1, container.clientHeight || window.innerHeight);

      // Ignore minor vertical-only fluctuations (e.g. mobile browser address bar animating on scroll stop)
      const widthChanged = Math.abs(nextW - width) > 1;
      const majorHeightChange = Math.abs(nextH - height) > 160;
      if (width > 0 && !widthChanged && !majorHeightChange) {
        return;
      }

      width = nextW;
      height = Math.max(nextH, stableHeight);
      if (widthChanged || majorHeightChange) {
        stableHeight = nextH;
        height = nextH;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let smoothScrollY = window.scrollY;
    let passiveOffsetPx = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (scrollPx: number, driftPx: number) => {
      ctx.clearRect(0, 0, width, height);
      const wrapSpan = stableHeight + WRAP_PAD_PX * 2;

      for (let i = 0; i < CASCADE_PARTICLES.length; i++) {
        const pt = CASCADE_PARTICLES[i];
        const raw =
          pt.startYFrac * stableHeight +
          driftPx * pt.driftFactor +
          scrollPx * pt.scrollFactor;
        const y = (((raw % wrapSpan) + wrapSpan) % wrapSpan) - WRAP_PAD_PX;

        if (y + pt.height < -16 || y > height + 16) continue;

        const x = pt.leftPct * width;
        ctx.globalAlpha = pt.opacity;

        if (pt.kind === 'streak') {
          const grad = ctx.createLinearGradient(x, y, x, y + pt.height);
          grad.addColorStop(0, 'rgba(139, 92, 246, 0)');
          grad.addColorStop(0.5, pt.color);
          grad.addColorStop(1, pt.color2 ?? pt.color);
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, pt.width, pt.height);
        } else if (pt.kind === 'ring') {
          const r = pt.width / 2;
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const r = pt.width / 2;
          const cx = x + r;
          const cy = y + r;
          if (pt.glow) {
            ctx.fillStyle = pt.glow;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      const dt = Math.min(Math.max(0, now - lastTime), 32);
      lastTime = now;

      passiveOffsetPx += dt * PASSIVE_DRIFT_PX_PER_MS;
      const targetScrollY = window.scrollY;
      smoothScrollY += (targetScrollY - smoothScrollY) * (1 - Math.exp(-dt / 95));

      drawFrame(smoothScrollY, passiveOffsetPx);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || document.hidden || rafId !== 0) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onScrollReduced = () => {
      if (reducedMotion) {
        smoothScrollY = window.scrollY;
        drawFrame(smoothScrollY, 0);
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const onReducedMotionChange = () => {
      reducedMotion = reducedMotionQuery.matches;
      if (reducedMotion) {
        stopLoop();
        smoothScrollY = window.scrollY;
        drawFrame(smoothScrollY, 0);
      } else {
        startLoop();
      }
    };

    const ro = new ResizeObserver(() => {
      resizeCanvas();
      if (reducedMotion) drawFrame(window.scrollY, 0);
    });
    ro.observe(container);

    window.addEventListener('scroll', onScrollReduced, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    reducedMotionQuery.addEventListener?.('change', onReducedMotionChange);

    if (reducedMotion) {
      drawFrame(window.scrollY, 0);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      ro.disconnect();
      window.removeEventListener('scroll', onScrollReduced);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotionQuery.removeEventListener?.('change', onReducedMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 w-full h-[100lvh] z-0 overflow-hidden"
    >
      {/* Faint vertical guide lines on outer margins matching the TechStream rails */}
      <div className="hidden sm:block absolute left-[7%] inset-y-0 border-l border-dashed border-violet-500/10" />
      <div className="hidden sm:block absolute right-[7%] inset-y-0 border-r border-dashed border-fuchsia-500/10" />
      <canvas ref={canvasRef} className="absolute top-0 left-0" />
    </div>
  );
};

export default ScrollCascade;
