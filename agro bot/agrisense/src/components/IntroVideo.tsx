import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import SplashScreen from './SplashScreen';

const VIDEO_MP4 = '/intro/agrisense-intro.mp4';

// Show the brand 3 seconds before the video ends
const BRAND_LEAD_S = 3;

interface IntroVideoProps {
  onDone: () => void;
}

export default function IntroVideo({ onDone }: IntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [showBrand, setShowBrand] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Muted video normally autoplays. If the browser blocks it, retry when the
    // tab becomes visible; if it still fails, show the animated splash instead.
    const tryPlay = () => {
      const video = videoRef.current;
      if (!video) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (document.visibilityState === 'visible' && !cancelled) setFailed(true);
        });
      }
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') tryPlay();
    };

    tryPlay();
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [onDone]);

  // Reveal the brand lockup for the last seconds of the clip
  const brandTimer = useRef<number | null>(null);

  const handleMetadata = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    const lead = Math.max(0, video.duration - BRAND_LEAD_S);
    if (brandTimer.current) window.clearTimeout(brandTimer.current);
    brandTimer.current = window.setTimeout(() => setShowBrand(true), lead * 1000);
  };

  useEffect(() => () => {
    if (brandTimer.current) window.clearTimeout(brandTimer.current);
  }, []);

  // If the video cannot play, fall back to the animated splash
  if (failed) return <SplashScreen onEnter={onDone} />;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[9999] bg-[#0E1A10] flex items-center justify-center overflow-hidden"
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={handleMetadata}
        onEnded={onDone}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      >
        <source src={VIDEO_MP4} type="video/mp4" />
      </video>

      {/* Brand lockup — blooms in for the last 3 seconds */}
      {showBrand && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          {/* Soft dark veil so the text stays readable */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0.05) 75%)',
            }}
          />

          {/* Gold bloom behind the name */}
          <motion.div
            aria-hidden
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1.15, opacity: [0, 0.55, 0.35] }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="absolute w-[520px] h-[520px] max-w-[90vw] max-h-[90vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(240,192,96,0.35) 0%, rgba(240,192,96,0.12) 40%, rgba(240,192,96,0) 70%)',
            }}
          />

          <div className="relative flex flex-col items-center">
            <motion.h1
              initial={{ opacity: 0, scale: 0.82, filter: 'blur(18px)', letterSpacing: '0.5em' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', letterSpacing: '0.16em' }}
              transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
              className="text-[2.6rem] sm:text-6xl md:text-7xl font-black text-white"
              style={{
                fontFamily: 'Manrope',
                textShadow: '0 0 34px rgba(240,192,96,0.55), 0 6px 30px rgba(0,0,0,0.55)',
              }}
            >
              AGRI SENSE
            </motion.h1>

            {/* Gold rule bloom */}
            <motion.span
              aria-hidden
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
              className="block h-[2px] w-24 sm:w-32 mt-5 origin-center"
              style={{ background: 'linear-gradient(90deg, rgba(240,192,96,0) 0%, #F0C060 50%, rgba(240,192,96,0) 100%)' }}
            />

            <motion.p
              initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.55, ease: 'easeOut' }}
              className="mt-4 text-sm sm:text-lg text-white/85 font-medium max-w-md leading-relaxed"
            >
              Intelligence That Grows With Every Seed.
            </motion.p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
