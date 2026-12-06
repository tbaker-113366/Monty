import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { pageview } from './lib/analytics';
import { isApp } from './lib/platform';
import { FamilyProvider, useFamily } from './lib/family';
import { Home } from './pages/marketing/Home';
import { DeleteAccount, Privacy, Terms } from './pages/marketing/Legal';

// A password reset link that lands on another page (an old email, a changed address) still opens
// the "choose a new password" screen. The sign-in details stay in the # part for Supabase to read.
if (/[#&]type=recovery(&|$)/.test(window.location.hash) && window.location.pathname !== '/app/reset-password') {
  window.history.replaceState(null, '', `/app/reset-password${window.location.hash}`);
}

// The marketing site loads on its own; the app's screens load when first opened.
const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType<any>>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })));
const Setup = page(() => import('./pages/onboarding/Setup'), 'Setup');
const SignIn = page(() => import('./pages/onboarding/SignIn'), 'SignIn');
const ForgotPassword = page(() => import('./pages/onboarding/Password'), 'ForgotPassword');
const ResetPassword = page(() => import('./pages/onboarding/Password'), 'ResetPassword');
const Welcome = page(() => import('./pages/onboarding/Welcome'), 'Welcome');
const ParentArea = page(() => import('./pages/parent/ParentArea'), 'ParentArea');
const Game = page(() => import('./pages/play/Game'), 'Game');
const WhoIsPlaying = page(() => import('./pages/play/WhoIsPlaying'), 'WhoIsPlaying');
const Shop = page(() => import('./pages/play/Shop'), 'Shop');
const StickerBook = page(() => import('./pages/play/StickerBook'), 'StickerBook');
const Tasks = page(() => import('./pages/play/Tasks'), 'Tasks');
const WorldMap = page(() => import('./pages/play/WorldMap'), 'WorldMap');
const RestGate = page(() => import('./pages/play/ScreenRest'), 'RestGate');

/** One pageview per route change, once we know who is signed in (analytics skips the child's screens itself). */
function PageViews() {
  const { pathname } = useLocation();
  const { loading } = useFamily();
  useEffect(() => {
    if (!loading) pageview();
  }, [pathname, loading]);
  return null;
}

const ContentReview = page(() => import('./pages/ContentReview'), 'ContentReview');
const Donate = page(() => import('./pages/marketing/Donate'), 'Donate');
const DonateThanks = page(() => import('./pages/marketing/Donate'), 'DonateThanks');
const Sponsors = page(() => import('./pages/marketing/Sponsors'), 'Sponsors');
const SponsorApprove = page(() => import('./pages/marketing/Sponsors'), 'SponsorApprove');
const Schools = page(() => import('./pages/marketing/Schools'), 'Schools');

/** /app: welcome if signed out, setup if unfinished, otherwise straight to play. */
function AppEntry() {
  const { loading, parent, setupStep } = useFamily();
  if (loading) return null;
  if (!parent) return <Welcome />;
  if (setupStep !== 'done') return <Navigate to="/app/setup" replace />;
  return <Navigate to="/app/play" replace />;
}

/** Child and parent screens need a finished setup. Monty is free, so nothing else is checked. */
function Ready({ children }: { children: ReactNode }) {
  const { loading, parent, setupStep } = useFamily();
  if (loading) return null;
  if (!parent) return <Navigate to="/app" replace />;
  if (setupStep !== 'done') return <Navigate to="/app/setup" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <FamilyProvider>
        <PageViews />
        <Suspense fallback={null}>
        <Routes>
          {/* Marketing website */}
          <Route path="/" element={isApp ? <Navigate to="/app" replace /> : <Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/donate/thanks" element={<DonateThanks />} />
          <Route path="/sponsors" element={<Sponsors />} />
          <Route path="/sponsors/approve" element={<SponsorApprove />} />
          <Route path="/schools" element={<Schools />} />

          {/* The app */}
          <Route path="/app" element={<AppEntry />} />
          <Route path="/app/signin" element={<SignIn />} />
          <Route path="/app/forgot-password" element={<ForgotPassword />} />
          <Route path="/app/reset-password" element={<ResetPassword />} />
          <Route path="/app/setup" element={<Setup />} />
          <Route path="/app/play" element={<Ready><WhoIsPlaying /></Ready>} />
          <Route path="/app/play/:childId" element={<Ready><RestGate><WorldMap /></RestGate></Ready>} />
          <Route path="/app/play/:childId/warm-up" element={<Ready><RestGate><Game warmup /></RestGate></Ready>} />
          <Route path="/app/play/:childId/world/:worldId" element={<Ready><RestGate><Game key="session" /></RestGate></Ready>} />
          <Route path="/app/play/:childId/tasks" element={<Ready><RestGate><Tasks /></RestGate></Ready>} />
          <Route path="/app/play/:childId/task/:taskId" element={<Ready><RestGate><Game key="task" /></RestGate></Ready>} />
          <Route path="/app/play/:childId/stickers" element={<Ready><RestGate><StickerBook /></RestGate></Ready>} />
          <Route path="/app/play/:childId/shop" element={<Ready><RestGate><Shop /></RestGate></Ready>} />
          <Route path="/app/parent" element={<Ready><ParentArea /></Ready>} />
          <Route path="/app/content-review" element={<ContentReview />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </FamilyProvider>
    </BrowserRouter>
  );
}
