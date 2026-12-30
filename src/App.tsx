import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './layouts/Layout';
import Home from './pages/Home';
import './App.css';

// Lazy-load secondary routes so heavy dependencies (Mermaid, syntax highlighter, KaTeX, etc.)
// are excluded from the initial homepage bundle.
const CV = lazy(() => import('./pages/CV'));
const Notes = lazy(() => import('./pages/Notes'));
const Dev = lazy(() => import('./pages/Dev'));
const KallyfitLanding = lazy(() => import('./pages/KallyfitLanding'));
const KallyfitLeaderboard = lazy(() => import('./pages/KallyfitLeaderboard'));
const KallyfitPrivacy = lazy(() => import('./pages/KallyfitPrivacy'));
const SBridgeLanding = lazy(() => import('./pages/SBridgeLanding'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-violet-600/30 border-t-violet-600 animate-spin" />
  </div>
);

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="CV" element={<CV />} />
              <Route path="notes" element={<Notes />} />
              <Route path="dev" element={<Dev />} />
              <Route path="dev/kallyfit" element={<KallyfitLanding />} />
              <Route path="dev/sbridge" element={<SBridgeLanding />} />
              <Route path="dev/kallyfit/leaderboard" element={<KallyfitLeaderboard />} />
              <Route path="dev/kallyfit/privacy" element={<KallyfitPrivacy />} />
              <Route path="dev/kallyfit/privacidad" element={<KallyfitPrivacy />} />
              <Route path="privacy" element={<KallyfitPrivacy />} />
              <Route path="privacidad" element={<KallyfitPrivacy />} />
              {/* Aquí puedes añadir rutas para otras páginas independientes en el futuro */}
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
