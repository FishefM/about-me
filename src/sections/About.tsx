import React from 'react';
import { motion } from 'framer-motion';
import TechIcon from '../components/TechIcon';
import { SpotlightCard } from '../components/KineticUI';
import perfilImage from '../assets/perfil.png';
import { technicalSkills } from '../data/skills';

const About: React.FC = () => (
  <section id="about" className="py-20 md:py-32 px-4 sm:px-6 relative">
    <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
      {/* 3D Tilt Portrait */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-5 max-w-sm mx-auto w-full lg:max-w-none"
      >
        <SpotlightCard
          tilt
          spotlightColor="rgba(124, 58, 237, 0.22)"
          className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2.5 shadow-2xl shadow-zinc-900/10 dark:shadow-black/40"
        >
          <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 relative group">
            <img
              src={perfilImage}
              alt="Yucef Hernández"
              className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </SpotlightCard>
      </motion.div>

      {/* Bio + Interactive Skill Cards */}
      <div className="lg:col-span-7 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-violet-600 font-semibold">
            01 // Sobre mí
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.1]">
            Código sólido con{' '}
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              interacción viva.
            </span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-4 text-zinc-600 dark:text-zinc-400 text-base sm:text-lg leading-relaxed"
        >
          <p>
            Siempre me ha interesado llevar la ingeniería y la ciencia a herramientas prácticas.
            Construyo desde aplicaciones móviles <span className="text-zinc-900 dark:text-white font-semibold">local-first</span> hasta plataformas web de e-commerce y sistemas IoT conectados a hardware real.
          </p>
          <p>
            Me gusta que el software no solo funcione bien por dentro, sino que también se sienta rápido, responsivo y cuidado en cada micro-interacción.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          {technicalSkills.map((skill, idx) => (
            <motion.div
              key={skill}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
            >
              <SpotlightCard
                spotlightColor="rgba(124, 58, 237, 0.16)"
                className="rounded-2xl bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 p-4 hover:border-violet-600/50 transition-colors cursor-default"
              >
                <div className="flex items-center gap-3">
                  <TechIcon name={skill} className="text-xl text-violet-600 shrink-0" />
                  <span className="font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                    {skill}
                  </span>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default About;
