import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FiLayers, FiMessageCircle } from 'react-icons/fi';
import TechStream from '../components/TechStream';
import { Magnetic } from '../components/KineticUI';

const HERO_SPOTLIGHT_RADIUS = 600;

const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const sectionOffsetRef = useRef({ left: 0, top: 0 });
  const [finePointer, setFinePointer] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  const mouseX = useMotionValue(400);
  const mouseY = useMotionValue(260);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onMqChange = () => setFinePointer(mq.matches);
    mq.addEventListener?.('change', onMqChange);

    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      sectionOffsetRef.current = {
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY,
      };
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (sectionRef.current) ro.observe(sectionRef.current);

    return () => {
      mq.removeEventListener?.('change', onMqChange);
      ro.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    mouseX.set(e.pageX - sectionOffsetRef.current.left);
    mouseY.set(e.pageY - sectionOffsetRef.current.top);
  };

  const headlineWords = ['Adapta', 'la', 'tecnología', 'al', 'ritmo', 'de', 'tu'];

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={finePointer ? handlePointerMove : undefined}
      className="relative min-h-[100svh] flex flex-col items-center justify-center gap-[clamp(1.5rem,4.5svh,3.25rem)] overflow-hidden pt-[clamp(4.5rem,9svh,6.5rem)] pb-[clamp(1.25rem,3svh,2.25rem)]"
    >
      {/* Dot grid + GPU-composited cursor spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_88%)]" />
      {finePointer && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-full"
          style={{
            width: HERO_SPOTLIGHT_RADIUS * 2,
            height: HERO_SPOTLIGHT_RADIUS * 2,
            marginLeft: -HERO_SPOTLIGHT_RADIUS,
            marginTop: -HERO_SPOTLIGHT_RADIUS,
            x: smoothX,
            y: smoothY,
            background:
              'radial-gradient(circle at center, rgba(124, 58, 237, 0.14) 0%, transparent 72%)',
          }}
        />
      )}

      {/* Main Content with Scroll Parallax */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex flex-col items-center justify-center text-center px-4 sm:px-6 w-full"
      >
        <div className="max-w-5xl mx-auto space-y-[clamp(0.75rem,2.8svh,1.75rem)] w-full">
          {/* Staggered mask-reveal headline (fluid to both width & viewport height) */}
          <h1 className="text-[clamp(1.95rem,min(7.5vw,8.2svh),4.75rem)] font-bold tracking-[-0.04em] leading-[1.03] text-zinc-900 dark:text-white">
            <span className="flex flex-wrap justify-center gap-x-[0.26em] gap-y-1">
              {headlineWords.map((word, i) => (
                <span key={`${word}-${i}`} className="inline-block overflow-hidden py-1">
                  <motion.span
                    initial={{ y: '110%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.08 + i * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block ${
                      word === 'tecnología' ? 'text-violet-600' : ''
                    }`}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
              <span className="inline-block overflow-hidden py-1">
                <motion.span
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent"
                >
                  negocio.
                </motion.span>
              </span>
            </span>
          </h1>

          {/* Subtitle (fluid to viewport height so TechStream always fits above the fold) */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="text-[clamp(0.9rem,min(2.6vw,2.4svh),1.25rem)] text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            Soy{' '}
            <span className="text-zinc-900 dark:text-white font-semibold underline decoration-violet-600 decoration-2 underline-offset-4">
              Yucef Hernández
            </span>
            . Desarrollo software web, móvil e IoT con enfoque en velocidad, arquitectura limpia y
            buena experiencia de usuario.
          </motion.p>

          {/* Magnetic CTAs (always single row) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-row gap-2.5 sm:gap-4 pt-1 justify-center items-center"
          >
            <Magnetic>
              <a
                href="#portfolio"
                className="group inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-zinc-900 dark:bg-violet-600 text-white font-bold text-xs sm:text-base whitespace-nowrap shadow-lg shadow-violet-600/15 hover:bg-violet-600 dark:hover:bg-violet-500 transition-colors"
              >
                <FiLayers className="text-sm sm:text-base transition-transform group-hover:scale-110" />
                <span>Explorar proyectos</span>
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href="#contact"
                className="group inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-bold text-xs sm:text-base whitespace-nowrap backdrop-blur-md hover:border-violet-600/60 transition-colors"
              >
                <FiMessageCircle className="text-sm sm:text-base text-violet-600 transition-transform group-hover:scale-110" />
                <span>Hablemos</span>
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      {/* Interactive Mobile -> PC Tech Stream */}
      <TechStream />
    </section>
  );
};

export default Hero;
