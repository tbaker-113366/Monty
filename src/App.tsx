import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FamilyProvider, useFamily } from './lib/family';
import { Home } from './pages/marketing/Home';
import { Privacy, Terms } from './pages/marketing/Legal';
import { Setup } from './pages/onboarding/Setup';
import { SignIn } from './pages/onboarding/SignIn';
import { Welcome } from './pages/onboarding/Welcome';
import { ParentArea } from './pages/parent/ParentArea';
import { Game } from './pages/play/Game';
import { WhoIsPlaying } from './pages/play/WhoIsPlaying';
import { StickerBook } from './pages/play/StickerBook';
import { WorldMap } from './pages/play/WorldMap';
import { Resting } from './pages/play/Resting';

const ContentReview = lazy(() => import('./pages/ContentReview').then((m) => ({ default: m.ContentReview })));

/** /app: welcome if signed out, setup if unfinished, otherwise straight to play. */
function AppEntry() {
  const { loading, parent, setupStep } = useFamily();
  if (loading) return null;
  if (!parent) return <Welcome />;
  if (setupStep !== 'done') return <Navigate to="/app/setup" replace />;
  return <Navigate to="/app/play" replace />;
}

/** Child and parent screens need a finished setup. Play also needs a live subscription. */
function Ready({ children, play = true }: { children: ReactNode; play?: boolean }) {
  const { loading, parent, setupStep } = useFamily();
  if (loading) return null;
  if (!parent) return <Navigate to="/app" replace />;
  if (setupStep !== 'done') return <Navigate to="/app/setup" replace />;
  if (play && parent.subscriptionStatus === 'cancelled' && !parent.pilot) return <Resting />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <FamilyProvider>
        <Routes>
          {/* Marketing website */}
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          {/* The app */}
          <Route path="/app" element={<AppEntry />} />
          <Route path="/app/signin" element={<SignIn />} />
          <Route path="/app/setup" element={<Setup />} />
          <Route path="/app/play" element={<Ready><WhoIsPlaying /></Ready>} />
          <Route path="/app/play/:childId" element={<Ready><WorldMap /></Ready>} />
          <Route path="/app/play/:childId/warm-up" element={<Ready><Game warmup /></Ready>} />
          <Route path="/app/play/:childId/world/:worldId" element={<Ready><Game key="session" /></Ready>} />
          <Route path="/app/play/:childId/stickers" element={<Ready><StickerBook /></Ready>} />
          <Route path="/app/parent" element={<Ready play={false}><ParentArea /></Ready>} />
          <Route path="/app/content-review" element={<Suspense fallback={null}><ContentReview /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </FamilyProvider>
    </BrowserRouter>
  );
}
