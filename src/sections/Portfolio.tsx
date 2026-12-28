import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiExternalLink,
  FiGithub,
  FiShoppingBag,
  FiVideo,
  FiBookOpen,
  FiX,
  FiArrowUpRight,
} from 'react-icons/fi';
import TechIcon from '../components/TechIcon';
import { SpotlightCard } from '../components/KineticUI';
import { projects, type ProjectItem } from '../data/portfolio';

const renderProjectVisual = (img: ProjectItem['image'], title: string) => {
  if (typeof img === 'object') {
    const src = Object.values(img)[0];
    return <img src={src} alt={title} className="w-full h-full object-cover rounded-xl" />;
  }
  if (img === 'shopping') return <FiShoppingBag className="text-xl text-violet-600" />;
  if (img === 'video') return <FiVideo className="text-xl text-violet-600" />;
  if (img === 'notes') return <FiBookOpen className="text-xl text-violet-600" />;
  if (img.startsWith('/') || img.includes('.')) {
    return <img src={img} alt={title} className="w-full h-full object-cover rounded-xl" />;
  }
  return null;
};

const Portfolio: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const lastSwapRef = useRef<number>(0);
  const swapAnchorRef = useRef<{ x: number; y: number } | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const scheduleExpand = (id: string, x: number, y: number) => {
    if (selectedCategory !== 'Todos') return;
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);

    // Ignore layout-induced events while animating or until the user actually moves the mouse
    if (Date.now() - lastSwapRef.current < 420) return;
    const anchor = swapAnchorRef.current;
    if (anchor && Math.hypot(x - anchor.x, y - anchor.y) < 12) return;

    hoverTimerRef.current = window.setTimeout(() => {
      setHoveredId((current) => {
        if (current === id) return current;
        lastSwapRef.current = Date.now();
        swapAnchorRef.current = { x: pointerPosRef.current.x, y: pointerPosRef.current.y };
        return id;
      });
    }, 90);
  };

  const cancelPendingExpand = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['Todos', ...unique];
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  // By default Kallyfit (first project) spans 2 of 3 columns; hovering another shifts the 2-column span to it
  const expandedId =
    selectedCategory === 'Todos'
      ? hoveredId ?? filtered[0]?.id ?? null
      : null;

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  return (
    <section id="portfolio" className="py-20 md:py-32 px-4 sm:px-6 relative">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header + Animated Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-violet-600 font-semibold">
              03 // Portafolio
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Proyectos{' '}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                interactivos.
              </span>
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base max-w-md">
              Filtra por categoría o haz clic en cualquier tarjeta para ver arquitectura,
              detalles y enlaces.
            </p>
          </motion.div>

          <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-zinc-200/60 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-4 py-2 rounded-xl font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-white dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="portfolio-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-violet-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated 3D Tilt Spotlight Grid (last hovered card stays expanded to 2/3 columns) */}
        <motion.div
          layout
          className="grid sm:grid-cols-2 lg:grid-cols-3 lg:grid-flow-dense gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => {
              const isExpanded = project.id === expandedId;
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{
                    layout: { type: 'spring', stiffness: 150, damping: 24, mass: 0.9 },
                    duration: 0.4,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    pointerPosRef.current = { x: e.clientX, y: e.clientY };
                    if (project.id !== expandedId) {
                      scheduleExpand(project.id, e.clientX, e.clientY);
                    }
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    pointerPosRef.current = { x: e.clientX, y: e.clientY };
                    if (project.id !== expandedId) {
                      scheduleExpand(project.id, e.clientX, e.clientY);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      cancelPendingExpand();
                    }
                  }}
                  className={isExpanded ? 'sm:col-span-2 lg:col-span-2' : ''}
                >
                  <SpotlightCard
                    tilt
                    spotlightColor="rgba(124, 58, 237, 0.18)"
                    onClick={() => setActiveProject(project)}
                    className={`group h-full rounded-3xl bg-white dark:bg-zinc-900 border transition-colors duration-300 cursor-pointer shadow-sm hover:shadow-xl hover:shadow-violet-600/5 ${
                      isExpanded
                        ? 'border-violet-600/45 shadow-md shadow-violet-600/5'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-violet-600/50'
                    }`}
                  >
                    <div className="p-6 sm:p-8 flex flex-col justify-between h-full gap-6">
                      <div>
                        <motion.div
                          layout="position"
                          transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 0.9 }}
                          className="flex items-start justify-between gap-4 mb-6"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                              {project.category}
                            </span>
                            <span className="font-mono text-[11px] text-zinc-400">
                              {project.year}
                            </span>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                            {renderProjectVisual(project.image, project.title)}
                          </div>
                        </motion.div>

                        <motion.div
                          layout="position"
                          transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 0.9 }}
                        >
                          <h3 className="text-xl sm:text-2xl font-bold mb-2.5 text-zinc-900 dark:text-white group-hover:text-violet-600 transition-colors flex items-start justify-between gap-2">
                            <span>{project.title}</span>
                            <FiArrowUpRight className="text-lg shrink-0 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all text-violet-600" />
                          </h3>
                          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
                            {project.desc}
                          </p>
                        </motion.div>
                      </div>

                      <motion.div
                        layout="position"
                        transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 0.9 }}
                        className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80"
                      >
                        {project.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                          >
                            <TechIcon name={tag} className="text-xs text-violet-600" />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </motion.div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <div className="text-center pt-4">
          <Link
            to="/dev"
            className="group inline-flex items-center gap-2 font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold text-zinc-900 dark:text-white hover:text-violet-600 transition-colors border-b-2 border-violet-600 pb-1"
          >
            <span>Ver vista detallada de todos los proyectos</span>
            <FiExternalLink className="text-base transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      {/* Animated Quick-Preview Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Cerrar vista previa"
                className="absolute top-5 right-5 p-2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-violet-600 hover:text-white transition-colors cursor-pointer"
              >
                <FiX className="text-lg" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-4 pr-10">
                  <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                    {renderProjectVisual(activeProject.image, activeProject.title)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-violet-600">
                      <span>{activeProject.category}</span>
                      <span>·</span>
                      <span>{activeProject.year}</span>
                      <span>·</span>
                      <span>{activeProject.status}</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white leading-tight">
                      {activeProject.title}
                    </h3>
                  </div>
                </div>

                <p className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed">
                  {activeProject.longDesc ?? activeProject.desc}
                </p>

                {activeProject.highlights && (
                  <div className="space-y-2.5">
                    <h4 className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                      Aspectos clave
                    </h4>
                    <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                      {activeProject.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-600 shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {activeProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-700 dark:text-zinc-300"
                    >
                      <TechIcon name={tag} className="text-sm text-violet-600" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  {activeProject.links?.demo &&
                    (activeProject.links.demo.startsWith('/') ? (
                      <Link
                        to={activeProject.links.demo}
                        onClick={() => setActiveProject(null)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-600 text-white font-bold text-sm hover:bg-violet-500 transition-colors"
                      >
                        <span>Abrir proyecto</span>
                        <FiExternalLink />
                      </Link>
                    ) : (
                      <a
                        href={activeProject.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-600 text-white font-bold text-sm hover:bg-violet-500 transition-colors"
                      >
                        <span>Ver demo</span>
                        <FiExternalLink />
                      </a>
                    ))}

                  {activeProject.links?.github && (
                    <a
                      href={activeProject.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-semibold text-sm hover:border-violet-600/60 transition-colors"
                    >
                      <FiGithub />
                      <span>Código</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Portfolio;
