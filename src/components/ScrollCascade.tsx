import React, { useRef } from 'react';
import { useAnimationFrame, useScroll, useSpring } from 'framer-motion';

interface CascadeParticle {
  left: string;
  startY: number; // initial offset in vh (0..100)
  travelVh: number; // total vertical travel across full page scroll (in vh)
  driftFactor: number; // passive drift multiplier (0.6..1.3)
  sizeClass: string;
  colorClass: string;
  opacity: number;
}

// Distributed mainly along left/right margins and subtle middle lanes so text stays crisp
const CASCADE_PARTICLES: CascadeParticle[] = [
  // Left gutter
  { left: '4%', startY: 6, travelVh: 320, driftFactor: 1.25, sizeClass: 'w-[2px] h-12', colorClass: 'bg-gradient-to-b from-transparent via-violet-500 to-fuchsia-400', opacity: 0.65 },
  { left: '7%', startY: 24, travelVh: 220, driftFactor: 0.85, sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]', opacity: 0.72 },
  { left: '11%', startY: 50, travelVh: 260, driftFactor: 0.7, sizeClass: 'w-2.5 h-2.5', colorClass: 'border border-violet-400/70', opacity: 0.55 },
  { left: '3%', startY: 70, travelVh: 290, driftFactor: 1.05, sizeClass: 'w-1 h-1', colorClass: 'bg-fuchsia-400 shadow-[0_0_6px_rgba(232,121,249,0.8)]', opacity: 0.65 },
  { left: '14%', startY: 14, travelVh: 360, driftFactor: 1.35, sizeClass: 'w-[2px] h-14', colorClass: 'bg-gradient-to-b from-transparent via-fuchsia-500/80 to-violet-400', opacity: 0.48 },
  { left: '9%', startY: 86, travelVh: 200, driftFactor: 0.75, sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-violet-500/80 shadow-[0_0_8px_rgba(139,92,246,0.7)]', opacity: 0.52 },
  { left: '5%', startY: 42, travelVh: 245, driftFactor: 0.95, sizeClass: 'w-1 h-1', colorClass: 'bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.8)]', opacity: 0.6 },

  // Inner subtle accents
  { left: '24%', startY: 12, travelVh: 250, driftFactor: 0.65, sizeClass: 'w-1 h-1', colorClass: 'bg-violet-400/80', opacity: 0.35 },
  { left: '31%', startY: 62, travelVh: 195, driftFactor: 0.55, sizeClass: 'w-2 h-2', colorClass: 'border border-fuchsia-400/50', opacity: 0.3 },
  { left: '68%', startY: 20, travelVh: 230, driftFactor: 0.6, sizeClass: 'w-1 h-1', colorClass: 'bg-fuchsia-300/80', opacity: 0.35 },
  { left: '76%', startY: 78, travelVh: 280, driftFactor: 0.9, sizeClass: 'w-[2px] h-10', colorClass: 'bg-gradient-to-b from-transparent via-violet-400/60 to-transparent', opacity: 0.32 },

  // Right gutter
  { left: '86%', startY: 12, travelVh: 340, driftFactor: 1.3, sizeClass: 'w-[2px] h-14', colorClass: 'bg-gradient-to-b from-transparent via-fuchsia-400 to-violet-500', opacity: 0.6 },
  { left: '91%', startY: 34, travelVh: 215, driftFactor: 0.8, sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.85)]', opacity: 0.72 },
  { left: '95%', startY: 56, travelVh: 310, driftFactor: 1.15, sizeClass: 'w-1 h-1', colorClass: 'bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.9)]', opacity: 0.65 },
  { left: '89%', startY: 74, travelVh: 255, driftFactor: 0.72, sizeClass: 'w-2.5 h-2.5', colorClass: 'border border-fuchsia-400/70', opacity: 0.5 },
  { left: '93%', startY: 4, travelVh: 380, driftFactor: 1.4, sizeClass: 'w-[2px] h-12', colorClass: 'bg-gradient-to-b from-transparent via-violet-500 to-transparent', opacity: 0.52 },
  { left: '84%', startY: 90, travelVh: 210, driftFactor: 0.78, sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]', opacity: 0.55 },
  { left: '96%', startY: 30, travelVh: 275, driftFactor: 1.0, sizeClass: 'w-1 h-1', colorClass: 'bg-violet-400/90 shadow-[0_0_6px_rgba(167,139,250,0.8)]', opacity: 0.6 },
];

const WRAP_SPAN_VH = 116;
// Very gentle ambient passive drift (~2.2 vh per second downward)
const PASSIVE_DRIFT_VH_PER_MS = 0.0022;

const ScrollCascade: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    restDelta: 0.001,
  });

  const passiveOffsetRef = useRef(0);
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useAnimationFrame((_, delta) => {
    const safeDelta = Math.min(delta, 64);
    passiveOffsetRef.current += safeDelta * PASSIVE_DRIFT_VH_PER_MS;

    const p = smoothProgress.get();
    for (let i = 0; i < CASCADE_PARTICLES.length; i++) {
      const node = nodeRefs.current[i];
      if (!node) continue;
      const particle = CASCADE_PARTICLES[i];
      const raw =
        particle.startY +
        passiveOffsetRef.current * particle.driftFactor +
        p * particle.travelVh;
      const wrapped = (((raw % WRAP_SPAN_VH) + WRAP_SPAN_VH) % WRAP_SPAN_VH) - 8;
      node.style.transform = `translate3d(0, ${wrapped}vh, 0)`;
    }
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Faint vertical guide lines on outer margins matching the TechStream rails */}
      <div className="hidden sm:block absolute left-[7%] inset-y-0 border-l border-dashed border-violet-500/10" />
      <div className="hidden sm:block absolute right-[7%] inset-y-0 border-r border-dashed border-fuchsia-500/10" />

      {CASCADE_PARTICLES.map((particle, idx) => (
        <span
          key={idx}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          style={{
            left: particle.left,
            top: 0,
            transform: `translate3d(0, ${particle.startY}vh, 0)`,
            opacity: particle.opacity,
          }}
          className={`absolute rounded-full will-change-transform ${particle.sizeClass} ${particle.colorClass}`}
        />
      ))}
    </div>
  );
};

export default ScrollCascade;
