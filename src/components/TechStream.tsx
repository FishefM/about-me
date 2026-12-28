import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useAnimationFrame, useMotionValue, useTransform } from 'framer-motion';
import TechIcon from './TechIcon';

const stack = [
  'React Native',
  'Expo',
  'Kotlin',
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Supabase',
  'Tailwind',
  'Vite',
];

// Multi-lane data flow particles traveling from Mobile -> PC (JS-driven for smooth speed surge)
const particles: Array<{
  top: string;
  baseSpeed: number; // fraction of corridor width per ms
  initOffset: number; // initial progress 0..1
  type: 'streak' | 'dot' | 'ring';
  color: string;
}> = [
  { top: '20%', baseSpeed: 1 / 5200, initOffset: 0.05, type: 'dot', color: 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]' },
  { top: '28%', baseSpeed: 1 / 6600, initOffset: 0.42, type: 'streak', color: 'bg-gradient-to-r from-transparent via-violet-500 to-fuchsia-400' },
  { top: '38%', baseSpeed: 1 / 5800, initOffset: 0.78, type: 'dot', color: 'bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.9)]' },
  { top: '46%', baseSpeed: 1 / 4600, initOffset: 0.18, type: 'streak', color: 'bg-gradient-to-r from-transparent via-violet-400 to-white' },
  { top: '52%', baseSpeed: 1 / 6200, initOffset: 0.62, type: 'ring', color: 'border-violet-400' },
  { top: '58%', baseSpeed: 1 / 5000, initOffset: 0.31, type: 'dot', color: 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.95)]' },
  { top: '66%', baseSpeed: 1 / 7000, initOffset: 0.88, type: 'streak', color: 'bg-gradient-to-r from-transparent via-fuchsia-500 to-violet-400' },
  { top: '74%', baseSpeed: 1 / 4800, initOffset: 0.54, type: 'dot', color: 'bg-fuchsia-300 shadow-[0_0_8px_rgba(240,171,252,0.85)]' },
  { top: '82%', baseSpeed: 1 / 6400, initOffset: 0.12, type: 'dot', color: 'bg-violet-400/90 shadow-[0_0_6px_rgba(167,139,250,0.8)]' },
  { top: '33%', baseSpeed: 1 / 5600, initOffset: 0.69, type: 'dot', color: 'bg-violet-300 shadow-[0_0_7px_rgba(196,181,253,0.9)]' },
  { top: '61%', baseSpeed: 1 / 5400, initOffset: 0.48, type: 'ring', color: 'border-fuchsia-400/90' },
  { top: '49%', baseSpeed: 1 / 7200, initOffset: 0.94, type: 'streak', color: 'bg-gradient-to-r from-transparent via-violet-500/90 to-fuchsia-500' },
];

// Belt timing & speeds (exact pixel wrap using ResizeObserver)
const BASE_PX_PER_MS = 0.048; // ~48px/s at rest
const BELT_MAX_SPEED = 12;
const BELT_DELAY_MS = 380;
const BELT_RAMP_UP_MS = 4000;
const BELT_RAMP_DOWN_MS = 2000;

// Particle speeds (smoother, slower glide at rest and during ramp-up)
const PARTICLE_MAX_SPEED = 3.2;
const PARTICLE_ACCEL_TAU_MS = 420;
const PARTICLE_DECEL_TAU_MS = 750;

const ChipRow: React.FC<{ copyRef?: React.RefObject<HTMLDivElement | null> }> = ({ copyRef }) => (
  <div ref={copyRef} className="flex shrink-0 items-center gap-4 sm:gap-5 pr-4 sm:pr-5">
    {stack.map((tech) => (
      <div
        key={tech}
        className="group/chip flex items-center gap-2 shrink-0 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-violet-500/70 hover:shadow-md hover:shadow-violet-600/15 text-zinc-700 dark:text-zinc-200 hover:text-violet-600 dark:hover:text-violet-400 transition-colors duration-200"
      >
        <TechIcon name={tech} className="text-base sm:text-lg shrink-0" />
        <span className="font-mono text-[10px] sm:text-xs font-medium tracking-wide whitespace-nowrap">
          {tech}
        </span>
      </div>
    ))}
  </div>
);

// Touch speed gears: tap 1 -> medium, tap 2 -> max, tap 3 -> back to normal
const TOUCH_GEARS = [
  { beltTargetRamp: 0, particleSpeed: 1 },
  { beltTargetRamp: 0.56, particleSpeed: 2.0 },
  { beltTargetRamp: 1.0, particleSpeed: 3.2 },
] as const;

const TechStream: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [touchGear, setTouchGear] = useState<0 | 1 | 2>(0);
  const [bursts, setBursts] = useState<number[]>([]);
  const [pcFlash, setPcFlash] = useState(0);
  const burstIdRef = useRef(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const corridorRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstCopyRef = useRef<HTMLDivElement>(null);
  const copyWidthRef = useRef(0);
  const corridorWidthRef = useRef(0);
  const offsetPxRef = useRef(0);
  const isVisibleRef = useRef(true);
  const flashTimerRef = useRef<number | null>(null);

  const rampMV = useMotionValue(0);
  const phoneScale = useMotionValue(1);
  const pcScale = useMotionValue(1);
  const hoveredRef = useRef(false);
  const touchGearRef = useRef<0 | 1 | 2>(0);
  const lastPointerTypeRef = useRef<string>('mouse');
  const hoverElapsedRef = useRef(0);
  const beltRampRef = useRef(0);
  const particleSpeedRef = useRef(1);
  const particlePosRef = useRef<number[]>(particles.map((p) => p.initOffset));
  const particleNodesRef = useRef<Array<HTMLSpanElement | null>>([]);

  const glowOpacity = useTransform(rampMV, [0, 1], [0.45, 1]);

  useEffect(() => {
    const measure = () => {
      const w = firstCopyRef.current?.getBoundingClientRect().width ?? 0;
      if (w > 0) {
        copyWidthRef.current = w;
        if (offsetPxRef.current === 0) {
          offsetPxRef.current = -w;
        } else {
          // Keep offset cleanly inside [-w, 0) on resize
          offsetPxRef.current = -(((Math.abs(offsetPxRef.current) % w) + w) % w);
        }
      }
      const cw = corridorRef.current?.getBoundingClientRect().width ?? 0;
      if (cw > 0) {
        corridorWidthRef.current = cw;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (firstCopyRef.current) ro.observe(firstCopyRef.current);
    if (corridorRef.current) ro.observe(corridorRef.current);

    // Pause animation loop when off-screen to save CPU/battery
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    if (rootRef.current) io.observe(rootRef.current);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useAnimationFrame((_, delta) => {
    if (!isVisibleRef.current) return;
    const safeDelta = Math.min(delta, 64);

    // 1) Particles follow hover (mouse) or touch gear
    const gear = TOUCH_GEARS[touchGearRef.current];
    const targetParticleSpeed = hoveredRef.current ? PARTICLE_MAX_SPEED : gear.particleSpeed;
    const isAcceleratingParticles = targetParticleSpeed > particleSpeedRef.current;
    const tau = isAcceleratingParticles ? PARTICLE_ACCEL_TAU_MS : PARTICLE_DECEL_TAU_MS;
    particleSpeedRef.current +=
      (targetParticleSpeed - particleSpeedRef.current) * (1 - Math.exp(-safeDelta / tau));

    const cw = corridorWidthRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let nextPos = particlePosRef.current[i] + safeDelta * p.baseSpeed * particleSpeedRef.current;
      if (nextPos > 1.04) nextPos -= 1.08;
      particlePosRef.current[i] = nextPos;

      const node = particleNodesRef.current[i];
      if (node && cw > 0) {
        const edgeFade =
          nextPos < 0.08
            ? Math.max(0, nextPos / 0.08)
            : nextPos > 0.92
            ? Math.max(0, (1.02 - nextPos) / 0.1)
            : 1;
        const stretch = p.type === 'streak' ? 1 + (particleSpeedRef.current - 1) * 0.16 : 1;
        node.style.opacity = `${edgeFade}`;
        node.style.transform = `translate3d(${nextPos * cw}px, -50%, 0) scaleX(${stretch})`;
      }
    }

    // 2) Belt follows hover (mouse, delayed 380ms -> 4s ramp) or active touch gear
    const targetBeltRamp = hoveredRef.current ? 1 : gear.beltTargetRamp;
    if (hoveredRef.current) {
      hoverElapsedRef.current += safeDelta;
      if (hoverElapsedRef.current >= BELT_DELAY_MS) {
        beltRampRef.current = Math.min(1, beltRampRef.current + safeDelta / BELT_RAMP_UP_MS);
      }
    } else {
      hoverElapsedRef.current = 0;
      if (beltRampRef.current < targetBeltRamp) {
        beltRampRef.current = Math.min(
          targetBeltRamp,
          beltRampRef.current + safeDelta / 1600
        );
      } else if (beltRampRef.current > targetBeltRamp) {
        beltRampRef.current = Math.max(
          targetBeltRamp,
          beltRampRef.current - safeDelta / BELT_RAMP_DOWN_MS
        );
      }
    }

    const r = beltRampRef.current;
    rampMV.set(r);

    const w = copyWidthRef.current;
    const track = trackRef.current;
    if (w > 0 && track) {
      const currentBeltSpeed = 1 + (BELT_MAX_SPEED - 1) * (r * r);
      let nextX = offsetPxRef.current + safeDelta * BASE_PX_PER_MS * currentBeltSpeed;
      while (nextX >= 0) nextX -= w;
      offsetPxRef.current = nextX;
      // Direct GPU transform without dynamic filter toggling (prevents Chromium pop/clipping)
      track.style.transform = `translate3d(${nextX}px, 0, 0)`;
    }
  });

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = true;
    hoverElapsedRef.current = 0;
    setIsHovered(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    hoveredRef.current = false;
    setIsHovered(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType;
  };

  const triggerBurst = (withKick: boolean) => {
    burstIdRef.current += 1;
    const id = burstIdRef.current;

    // Queue traveling data-burst wave (keep last 4 active for rapid clicks)
    setBursts((prev) => [...prev.slice(-3), id]);

    if (withKick) {
      // Physical kick to both particles and ribbon so mouse click feels tangible
      particleSpeedRef.current = Math.min(PARTICLE_MAX_SPEED + 2.5, particleSpeedRef.current + 2.2);
      beltRampRef.current = Math.min(1, beltRampRef.current + 0.35);
    }

    // Non-remounting spring recoil on the phone
    animate(phoneScale, [0.93, 1], { type: 'spring', stiffness: 420, damping: 16 });

    // Trigger PC receiver impact right as the wave arrives (without remounting)
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setPcFlash((c) => c + 1);
      animate(pcScale, [1.08, 1], { type: 'spring', stiffness: 360, damping: 14 });
    }, 340);

    // Clean up finished wave
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item !== id));
    }, 750);
  };

  const handleClick = () => {
    const isTouch = lastPointerTypeRef.current === 'touch' || lastPointerTypeRef.current === 'pen';
    if (isTouch) {
      // Cycle: 0 (normal) -> 1 (medium) -> 2 (max) -> 0 (normal)
      const nextGear = ((touchGearRef.current + 1) % 3) as 0 | 1 | 2;
      touchGearRef.current = nextGear;
      setTouchGear(nextGear);
      triggerBurst(nextGear > 0);
    } else {
      triggerBurst(true);
    }
  };

  const isActiveBoost = isHovered || touchGear > 0;

  return (
    <div ref={rootRef} className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-1">
      <motion.div
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerBurst(true);
          }
        }}
        aria-label="Enviar pulso de datos desde móvil a PC"
        className="flex items-center gap-0 cursor-pointer select-none focus:outline-none"
      >
        {/* LEFT: Ultra-thin Bezel Smartphone (Source) */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ scale: phoneScale }}
          className="relative z-20 shrink-0 flex flex-col items-center"
        >
          {/* Phone emit shockwave rings on click */}
          <AnimatePresence>
            {bursts.map((id) => (
              <motion.span
                key={`ring-${id}`}
                initial={{ scale: 0.6, opacity: 0.85 }}
                animate={{ scale: 2.3, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-2 border-violet-500/80"
              />
            ))}
          </AnimatePresence>
          <div className="relative">
            {/* Subtle hardware buttons (left side) */}
            <div className="absolute -left-[2px] top-4 sm:top-6 w-[2px] h-2.5 sm:h-3 rounded-l-xs bg-zinc-400 dark:bg-zinc-600" />
            <div className="absolute -left-[2px] top-8 sm:top-10 w-[2px] h-4 sm:h-5 rounded-l-xs bg-zinc-400 dark:bg-zinc-600" />

            {/* Outer chassis with razor-thin bezel (fixed crisp proportions at every orientation) */}
            <div className="relative w-[48px] h-[92px] sm:w-[58px] sm:h-[112px] rounded-[11px] sm:rounded-[14px] p-[2px] bg-gradient-to-br from-zinc-300 via-zinc-500 to-zinc-700 dark:from-zinc-500 dark:via-zinc-700 dark:to-zinc-900 shadow-xl shadow-violet-600/20">
              {/* Edge-to-edge display */}
              <div className="relative w-full h-full rounded-[9px] sm:rounded-[12px] bg-zinc-950 overflow-hidden flex flex-col items-center justify-between py-1.5 sm:py-2 px-1">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-600/20 via-zinc-950 to-fuchsia-600/25" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 bg-gradient-to-tr from-transparent via-white/10 to-transparent -rotate-25"
                />

                {/* Minimal dynamic island pill */}
                <div className="relative z-10 w-4 sm:w-5 h-[3px] sm:h-[4px] rounded-full bg-black ring-1 ring-white/10 flex items-center justify-end pr-[1px]">
                  <span className="w-[2px] h-[2px] rounded-full bg-violet-400/70" />
                </div>

                {/* Live transmitting pulse core */}
                <div className="relative z-10 flex flex-col items-center justify-center flex-1 w-full gap-1.5">
                  <div className="relative flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-violet-500/50" />
                    <span
                      className={`relative inline-flex h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full transition-colors duration-200 ${
                        isActiveBoost
                          ? 'bg-fuchsia-400 shadow-[0_0_14px_rgba(232,121,249,1)]'
                          : 'bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.95)]'
                      }`}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-[3px] w-full px-1.5">
                    <div className="h-[2px] w-full rounded-full bg-white/15" />
                    <div className="h-[2px] w-3/4 rounded-full bg-violet-400/40" />
                  </div>
                </div>

                {/* Slim bottom gesture bar */}
                <div className="relative z-10 w-5 sm:w-7 h-[2px] rounded-full bg-white/40" />

                {/* Glowing right data emitter edge */}
                <div
                  className={`absolute right-0 top-1/2 -translate-y-1/2 w-[2px] h-10 sm:h-14 bg-gradient-to-b from-transparent via-violet-400 to-transparent transition-opacity duration-200 shadow-[0_0_12px_rgba(139,92,246,0.95)] ${
                    isActiveBoost ? 'opacity-100' : 'opacity-75'
                  }`}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* CENTER: Seamless Pixel-Wrapped Stream (Mobile -> PC) */}
        <div ref={corridorRef} className="relative flex-1 min-w-0 h-[92px] sm:h-[112px] flex items-center -mx-0.5">
          {/* Subtle multi-lane guide rails */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[28%] border-t border-dashed border-violet-500/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-violet-500/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[72%] border-t border-dashed border-fuchsia-500/20"
          />

          {/* Ambient corridor glow */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: glowOpacity }}
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-14 sm:h-16 bg-gradient-to-r from-violet-600/20 via-violet-500/10 to-fuchsia-600/20 blur-xl"
          />

          {/* Click-triggered energy waves sweeping Mobile -> PC */}
          <AnimatePresence>
            {bursts.map((id) => (
              <motion.span
                key={`wave-${id}`}
                aria-hidden="true"
                initial={{ left: '-6%', opacity: 1, scaleX: 0.8 }}
                animate={{ left: '104%', opacity: 0.25, scaleX: 1.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 w-24 sm:w-36 h-[3px] rounded-full bg-gradient-to-r from-transparent via-violet-400 to-fuchsia-400 shadow-[0_0_18px_rgba(167,139,250,0.95)]"
              />
            ))}
          </AnimatePresence>

          {/* Information-flow particles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_4%,black_96%,transparent_100%)]"
          >
            {particles.map((p, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  particleNodesRef.current[idx] = el;
                }}
                className={`absolute will-change-transform ${
                  p.type === 'streak'
                    ? `h-[2px] w-8 sm:w-12 rounded-full ${p.color}`
                    : p.type === 'ring'
                    ? `h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border ${p.color}`
                    : `h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full ${p.color}`
                }`}
                style={{
                  top: p.top,
                  left: 0,
                  transform: 'translate3d(0, -50%, 0)',
                }}
              />
            ))}
          </div>

          {/* Seamless 3-copy pixel-translated chip track (no nested backdrop-blur, no filter pop) */}
          <div className="relative z-10 w-full overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
            <div ref={trackRef} className="flex w-max will-change-transform">
              <ChipRow copyRef={firstCopyRef} />
              <ChipRow />
              <ChipRow />
            </div>
          </div>
        </div>

        {/* RIGHT: Sleek Thin-Bezel Desktop PC Monitor (Destination) */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ scale: pcScale }}
          className="relative z-20 shrink-0 flex flex-col items-center"
        >
          {/* PC receiver impact ring */}
          <AnimatePresence>
            {pcFlash > 0 && (
              <motion.span
                key={`pc-ring-${pcFlash}`}
                initial={{ scale: 0.7, opacity: 0.85 }}
                animate={{ scale: 2.0, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-fuchsia-400/80"
              />
            )}
          </AnimatePresence>
          <div className="flex flex-col items-center">
            <div
              className={`relative w-[84px] h-[54px] sm:w-[116px] sm:h-[74px] rounded-[8px] sm:rounded-[10px] p-[2px] bg-gradient-to-br from-zinc-300 via-zinc-500 to-zinc-700 dark:from-zinc-500 dark:via-zinc-700 dark:to-zinc-900 shadow-xl transition-shadow duration-200 ${
                pcFlash > 0 ? 'shadow-fuchsia-500/45' : 'shadow-fuchsia-600/20'
              }`}
            >
              <div className="relative w-full h-full rounded-[6px] sm:rounded-[8px] bg-zinc-950 overflow-hidden p-1.5 sm:p-2.5 flex flex-col justify-center gap-1 sm:gap-1.5">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-fuchsia-600/15 via-zinc-950 to-violet-600/20" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 bg-gradient-to-tr from-transparent via-white/8 to-transparent -rotate-20"
                />
                {/* Left receiver edge */}
                <div
                  className={`absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-7 sm:h-12 bg-gradient-to-b from-transparent via-fuchsia-400 to-transparent transition-opacity duration-200 shadow-[0_0_12px_rgba(192,38,211,0.9)] ${
                    isActiveBoost ? 'opacity-100' : 'opacity-75'
                  }`}
                />
                {/* Mini code lines */}
                <div className="relative z-10 h-[3px] w-9 sm:w-14 rounded-full bg-violet-400/50" />
                <div className="relative z-10 h-[3px] w-11 sm:w-20 rounded-full bg-white/25" />
                <div className="relative z-10 h-[3px] w-7 sm:w-12 rounded-full bg-fuchsia-400/50" />
                <div className="relative z-10 hidden sm:block h-[3px] w-16 rounded-full bg-white/15" />
              </div>
            </div>
            {/* Slim stand neck & base */}
            <div className="w-2.5 sm:w-3.5 h-2.5 sm:h-3 bg-gradient-to-b from-zinc-400 to-zinc-500 dark:from-zinc-600 dark:to-zinc-700" />
            <div className="w-9 sm:w-14 h-1 sm:h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default TechStream;
