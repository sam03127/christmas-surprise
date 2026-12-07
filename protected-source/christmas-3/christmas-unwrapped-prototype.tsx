import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import './design/tokens.css';
import { LandingPage } from './landing/landing-page.js';
import { NotFoundPage } from './app/not-found-page.js';
import { ErrorBoundary } from './app/error-boundary.js';

// Code splitting: the studio and the recipient experience load only when visited.
const StudioPage = lazy(() => import('./creator/pages/studio-page.js').then((m) => ({ default: m.StudioPage })));
const PreviewPage = lazy(() => import('./recipient/pages/preview-page.js').then((m) => ({ default: m.PreviewPage })));
const SurprisePage = lazy(() => import('./recipient/pages/surprise-page.js').then((m) => ({ default: m.SurprisePage })));

function Loading() {
  return (
    <div role="status" aria-live="polite" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#10271F', color: '#D5B77D', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.4rem' }}>
      Wrapping things up…
    </div>
  );
}

/**
 * CHRISTMAS UNWRAPPED by GREY FX — application routes.
 * `/` landing · `/create` studio · `/preview/:id` private preview · `/christmas/:slug` public experience.
 * @returns the routed app
 */
export function ChristmasUnwrappedPrototype() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/create" element={<StudioPage />} />
          <Route path="/preview/:id" element={<PreviewPage />} />
          <Route path="/christmas/:slug" element={<SurprisePage />} />
          <Route path="/not-found" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
