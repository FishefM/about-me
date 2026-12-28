import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { SpotlightCard } from '../components/KineticUI';
import { experiences } from '../data/experience';

const Experience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const thresholdsRef = useRef<number[]>(experiences.map((_, i) => i / Math.max(1, experiences.length)));

  const [litNodes, setLitNodes] = useState<boolean[]>(() =>
    experiences.map((exp) => exp.current)
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 60%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const updateLitState = (progress: number) => {
    const thresholds = thresholdsRef.current;
    setLitNodes((prev) => {
      let changed = false;
      const next = experiences.map((exp, i) => {
        const shouldLit = exp.current || progress >= (thresholds[i] ?? 1);
        if (shouldLit !== prev[i]) changed = true;
        return shouldLit;
      });
      return changed ? next : prev;
    });
  };

  useEffect(() => {
    const measure = () => {
      const line = lineRef.current;
      if (!line) return;
      const lineTop = line.offsetTop;
      const lineHeight = line.offsetHeight;
      if (lineHeight <= 0) return;

      // Each node sits at top-8 (32px) + 8px center = 40px from its item's layout offsetTop
      thresholdsRef.current = experiences.map((_, i) => {
        const item = itemRefs.current[i];
        if (!item) return i / Math.max(1, experiences.length);
        const dotCenterY = item.offsetTop + 40;
        return Math.max(0, Math.min(1, (dotCenterY - lineTop) / lineHeight));
      });
      updateLitState(scrollYProgress.get());
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [scrollYProgress]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    updateLitState(latest);
  });

  return (
    <section id="experience" className="py-20 md:py-32 px-4 sm:px-6 relative">
      <div className="max-w-5xl mx-auto space-y-14">
        <motion.div
          initial={{ opacity: 0, y: 20, rotateX: 20 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 900 }}
          className="text-center space-y-4"
        >
          <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-violet-600 font-semibold">
            02 Trayectoria
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Donde he{' '}
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              construido.
            </span>
          </h2>
        </motion.div>

        <div
          ref={containerRef}
          className="relative pl-8 sm:pl-12"
          style={{ perspective: '1200px' }}
        >
          {/* Background track line */}
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute left-2.5 sm:left-4 top-2 bottom-2 w-[2px] bg-zinc-200 dark:bg-zinc-800 rounded-full"
          />

          {/* Scroll-drawn active progress line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY }}
            className="absolute left-2.5 sm:left-4 top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-violet-500 via-violet-400 to-fuchsia-500 rounded-full"
          />

          <div className="space-y-8" style={{ transformStyle: 'preserve-3d' }}>
            {experiences.map((exp, i) => {
              const isLit = litNodes[i];
              // Match the beam color gradient as we move down the timeline
              const isLowerNode = i >= experiences.length - 1;
              const litDotClass = isLowerNode
                ? 'border-fuchsia-300 bg-fuchsia-500 shadow-[0_0_16px_rgba(217,70,239,0.85)]'
                : 'border-violet-300 bg-violet-600 shadow-[0_0_16px_rgba(124,58,237,0.85)]';

              return (
                <motion.div
                  key={`${exp.company}-${exp.period}`}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  initial={{
                    opacity: 0,
                    y: 42,
                    rotateX: 28,
                    rotateY: i % 2 === 0 ? -10 : 10,
                    scale: 0.94,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    rotateY: 0,
                    scale: 1,
                  }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{
                    duration: 0.75,
                    delay: i * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ transformPerspective: 1100, transformStyle: 'preserve-3d' }}
                  className="relative"
                >
                  {/* 3D flip-in timeline node that lights up the moment the beam reaches it */}
                  <motion.span
                    initial={{ scale: 0, rotateY: -180 }}
                    whileInView={{ scale: isLit ? 1.08 : 1, rotateY: 0 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                    }}
                    style={{ transformPerspective: 500 }}
                    className={`absolute -left-[29px] sm:-left-[39px] top-8 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                      isLit
                        ? litDotClass
                        : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950'
                    }`}
                  >
                    {isLit && (
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-55 ${
                          isLowerNode ? 'bg-fuchsia-400' : 'bg-violet-400'
                        }`}
                      />
                    )}
                  </motion.span>

                  {/* Interactive 3D tilt + spotlight card with layered Z-depth content */}
                  <SpotlightCard
                    tilt
                    spotlightColor="rgba(124, 58, 237, 0.18)"
                    className={`rounded-3xl border p-6 sm:p-8 transition-colors duration-300 shadow-lg shadow-zinc-900/5 dark:shadow-black/30 ${
                      isLit
                        ? 'bg-white dark:bg-zinc-900 border-violet-600/40 shadow-violet-600/10'
                        : 'bg-white/85 dark:bg-zinc-900/75 border-zinc-200 dark:border-zinc-800 hover:border-violet-600/40'
                    }`}
                  >
                    <div style={{ transformStyle: 'preserve-3d' }}>
                      <div
                        style={{ transform: 'translateZ(26px)' }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                            {exp.role}
                          </h3>
                          {exp.current && (
                            <span className="px-2.5 py-0.5 rounded-full bg-violet-600/15 border border-violet-600/30 text-[10px] font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                              Actual
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {exp.period}
                        </span>
                      </div>

                      <p
                        style={{ transform: 'translateZ(20px)' }}
                        className="text-violet-600 dark:text-violet-400 font-semibold text-base mb-2"
                      >
                        {exp.company}
                      </p>
                      <p
                        style={{ transform: 'translateZ(12px)' }}
                        className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed max-w-2xl"
                      >
                        {exp.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
