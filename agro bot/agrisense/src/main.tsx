import { StrictMode, useEffect, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.tsx';
import IntroVideo from './components/IntroVideo.tsx';

const INTRO_KEY = 'agrisense_intro_seen';

// Safety net: the intro always closes, even if the video stalls or autoplay is blocked
const INTRO_MAX_MS = 15000;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function Root() {
  // Show the intro video once per browser session
  const [loading, setLoading] = useState(() => {
    try {
      if (window.location.pathname !== '/') return false;
      if (sessionStorage.getItem(INTRO_KEY) === '1') return false;
      return !prefersReducedMotion();
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* storage blocked — ignore */
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(dismiss, INTRO_MAX_MS);
    return () => clearTimeout(t);
  }, [loading, dismiss]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <AnimatePresence>{loading && <IntroVideo onDone={dismiss} />}</AnimatePresence>
      {!loading && <App />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
