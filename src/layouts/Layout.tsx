import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Layout: React.FC = () => {
  const location = useLocation();
  const isStandalonePage = location.pathname === '/notes' || location.pathname.startsWith('/dev/kallyfit');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col w-full overflow-x-hidden">
      {!isStandalonePage && <Navbar />}
      <main className="flex-grow w-full">
        <Outlet />
      </main>
      {!isStandalonePage && (
        <footer className="border-t border-zinc-200 dark:border-zinc-800/80 py-8 mt-auto bg-white/50 dark:bg-zinc-950/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
            <p>© {new Date().getFullYear()} Yucef Hernández — React · Framer Motion · Tailwind</p>
            <div className="flex items-center gap-5">
              <Link to="/notes" className="hover:text-violet-600 transition-colors">
                Notas
              </Link>
              <Link to="/dev" className="hover:text-violet-600 transition-colors">
                Proyectos
              </Link>
              <a
                href="https://github.com/yucefh"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-violet-600 transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Layout;
