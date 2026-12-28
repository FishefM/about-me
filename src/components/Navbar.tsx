import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { FiDownload } from 'react-icons/fi';

const navLinks = [
  { name: 'Sobre mí', path: '#about', id: 'about' },
  { name: 'Experiencia', path: '#experience', id: 'experience' },
  { name: 'Proyectos', path: '#portfolio', id: 'portfolio' },
  { name: 'Notas', path: '/notes', id: 'notes' },
  { name: 'Contacto', path: '#contact', id: 'contact' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const isVisibleRef = useRef(true);
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const cvPdf = '/CV-Yucef-Hernandez.pdf';

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const current = window.scrollY;
      if (current < lastScrollY || current < 40) {
        if (!isVisibleRef.current) {
          isVisibleRef.current = true;
          setIsVisible(true);
        }
      } else if (current > lastScrollY + 6) {
        if (isVisibleRef.current) {
          isVisibleRef.current = false;
          setIsVisible(false);
          setIsOpen(false);
        }
      }
      lastScrollY = current;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sectionIds = ['about', 'experience', 'portfolio', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHomePage, location.pathname]);

  const getPath = (path: string) => {
    if (path.startsWith('/')) return path;
    return isHomePage ? path : `/${path}`;
  };

  const handleCVClick = () => {
    setTimeout(() => {
      navigate('/CV');
    }, 100);
  };

  const effectiveActiveId = isHomePage
    ? activeId
    : location.pathname === '/notes'
    ? 'notes'
    : '';
  const currentHighlight = hoveredId ?? effectiveActiveId;

  return (
    <motion.nav
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: isVisible ? 0 : '-100%', opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link
            to="/"
            className="group flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-white"
          >
            <motion.span
              whileHover={{ rotate: 90, scale: 1.15 }}
              transition={{ type: 'spring', stiffness: 320, damping: 16 }}
              className="inline-block w-2.5 h-2.5 rounded-xs bg-violet-600"
            />
            <span>
              yucef<span className="text-violet-600">.dev</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <ul
              onMouseLeave={() => setHoveredId(null)}
              className="flex items-center gap-1 p-1 rounded-full bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/70 dark:border-zinc-800/70"
            >
              {navLinks.map((link) => {
                const fullPath = getPath(link.path);
                const isActive = currentHighlight === link.id;
                const inner = (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white dark:bg-zinc-800 shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{link.name}</span>
                  </>
                );
                const cls = `relative px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-zinc-900 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`;

                return (
                  <li key={link.path} onMouseEnter={() => setHoveredId(link.id)}>
                    {fullPath.startsWith('/') && !fullPath.includes('#') ? (
                      <Link to={fullPath} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <a href={fullPath} className={cls}>
                        {inner}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>

            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href={cvPdf}
              download="CV-Yucef-Hernandez.pdf"
              onClick={handleCVClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 dark:bg-violet-600 text-white dark:text-white text-sm font-bold hover:bg-violet-600 dark:hover:bg-violet-500 transition-colors"
            >
              <FiDownload className="text-base" />
              <span>CV</span>
            </motion.a>
          </div>

          {/* Mobile Action Area */}
          <div className="flex md:hidden items-center gap-3">
            <a
              href={cvPdf}
              download="CV-Yucef-Hernandez.pdf"
              onClick={handleCVClick}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-violet-600 text-white text-sm font-bold"
            >
              <FiDownload className="text-base" />
              <span>CV</span>
            </a>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-zinc-700 dark:text-zinc-200"
              aria-label="Toggle Menu"
            >
              <div className="w-6 h-4 relative flex flex-col justify-between">
                <span className={`w-full h-0.5 bg-current transition-all duration-200 ${isOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
                <span className={`w-full h-0.5 bg-current transition-opacity duration-200 ${isOpen ? 'opacity-0' : ''}`} />
                <span className={`w-full h-0.5 bg-current transition-all duration-200 ${isOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Progress Rail */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500"
      />

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800"
          >
            <ul className="px-6 py-5 space-y-3">
              {navLinks.map((link) => {
                const fullPath = getPath(link.path);
                const cls =
                  'block py-2 text-base font-medium text-zinc-700 dark:text-zinc-300 hover:text-violet-600 transition-colors';
                return (
                  <li key={link.path}>
                    {fullPath.startsWith('/') && !fullPath.includes('#') ? (
                      <Link to={fullPath} onClick={() => setIsOpen(false)} className={cls}>
                        {link.name}
                      </Link>
                    ) : (
                      <a href={fullPath} onClick={() => setIsOpen(false)} className={cls}>
                        {link.name}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
