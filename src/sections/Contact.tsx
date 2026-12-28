import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiCopy, FiCheck, FiArrowUpRight } from 'react-icons/fi';
import { Magnetic } from '../components/KineticUI';
import GameOfLifeBg from '../components/GameOfLifeBg';

const EMAIL = 'contacto@yucefhernandez.com';

const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="py-24 md:py-36 px-4 sm:px-6 text-center relative overflow-hidden border-t border-zinc-200/70 dark:border-zinc-800/70 select-none cursor-crosshair"
    >
      {/* Interactive Conway's Game of Life background */}
      <GameOfLifeBg containerRef={sectionRef} />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8 sm:space-y-10 pointer-events-none">
        <div className="flex flex-col items-center gap-4">
          <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-violet-600 font-semibold">
            04 // Contacto
          </span>
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 backdrop-blur-md text-xs sm:text-sm font-mono text-zinc-700 dark:text-zinc-300 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-600" />
            </span>
            <span>Disponible para proyectos · Web · Móvil · IoT</span>
          </div>
        </div>

        <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-[-0.03em] leading-[1.05]">
          Hagamos tu próximo{' '}
          <span className="bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
            producto.
          </span>
        </h2>

        <p className="text-base sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Disponible para proyectos freelance, desarrollo web/móvil a medida o colaboraciones
          de medio tiempo.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 pointer-events-auto">
          <Magnetic>
            <a
              href={`mailto:${EMAIL}`}
              className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-violet-600 text-white font-bold text-base shadow-xl shadow-violet-600/20 hover:bg-violet-500 transition-colors cursor-pointer"
            >
              <FiMail className="text-lg" />
              <span>Enviar correo</span>
              <FiArrowUpRight className="text-lg transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Magnetic>

          <Magnetic strength={0.2}>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/85 dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono text-xs sm:text-sm hover:border-violet-600/60 transition-colors backdrop-blur-md cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="inline-flex items-center gap-2 text-violet-600 font-semibold"
                  >
                    <FiCheck className="text-base" />
                    <span>¡Correo copiado!</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="inline-flex items-center gap-2"
                  >
                    <FiCopy className="text-base" />
                    <span>{EMAIL}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </Magnetic>
        </div>

        <div className="flex flex-wrap justify-center gap-6 sm:gap-10 pt-10 border-t border-zinc-200/70 dark:border-zinc-800/70 font-mono text-xs uppercase tracking-widest text-zinc-500 pointer-events-auto">
          <a
            href="https://github.com/yucefh"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-violet-600 transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            GitHub <FiArrowUpRight />
          </a>
          <Link to="/CV" className="hover:text-violet-600 transition-colors inline-flex items-center gap-1 cursor-pointer">
            CV <FiArrowUpRight />
          </Link>
          <Link to="/notes" className="hover:text-violet-600 transition-colors inline-flex items-center gap-1 cursor-pointer">
            Notas <FiArrowUpRight />
          </Link>
          <Link to="/dev" className="hover:text-violet-600 transition-colors inline-flex items-center gap-1 cursor-pointer">
            Archivo <FiArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Contact;
