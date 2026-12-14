import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Satellite, Brain, Droplets } from 'lucide-react';

const TITLE = 'AgriSense';

const PILLARS = [
  { icon: Brain,     label: 'AI Prediction' },
  { icon: Satellite, label: 'Satellite' },
  { icon: Droplets,  label: 'Irrigation' },
];

interface SplashScreenProps {
  onEnter?: () => void;
}

export default function SplashScreen({ onEnter }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  // Simple progress meter for the intro
  useEffect(() => {
    const start = Date.now();
    const duration = 2400;
    const timer = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0E1A10 0%, #1B5E20 55%, #123018 100%)' }}
    >
      {/* Soft moving glow */}
      <motion.div
        aria-hidden
        animate={{ scale: [1, 1.25, 1], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(76,175,80,0.45) 0%, rgba(76,175,80,0) 70%)' }}
      />

      {/* Faint field grid */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(circle at center, black 20%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 20%, transparent 72%)',
        }}
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        {/* Logo with pulse rings */}
        <div className="relative flex items-center justify-center mb-7">
          {[0, 1].map(i => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute w-24 h-24 rounded-3xl border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.8, 1.7], opacity: [0.5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 1.2, ease: 'easeOut' }}
            />
          ))}
          <motion.div
            initial={{ scale: 0.4, rotate: -18, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl"
            style={{ background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)' }}
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Leaf size={46} className="text-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Title — letter by letter */}
        <h1 className="flex items-baseline gap-[1px] text-4xl sm:text-5xl font-black text-white tracking-tight"
            style={{ fontFamily: 'Manrope' }}>
          {TITLE.split('').map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.35 + i * 0.055, duration: 0.45, ease: 'easeOut' }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.6 }}
          className="mt-3 text-sm sm:text-base text-white/70 font-medium max-w-sm leading-relaxed"
        >
          Risk Intelligence Platform for Indian farmers
        </motion.p>

        {/* Pillars */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 1.25 } } }}
          className="flex flex-wrap items-center justify-center gap-2 mt-6"
        >
          {PILLARS.map(p => (
            <motion.span
              key={p.label}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0 },
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-white/85 backdrop-blur"
            >
              <p.icon size={11} />
              {p.label}
            </motion.span>
          ))}
        </motion.div>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="w-56 h-[3px] rounded-full bg-white/15 overflow-hidden mt-9"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #4CAF50 0%, #A5D6A7 100%)',
              transition: 'width 60ms linear',
            }}
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-3 text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold"
        >
          Loading ML pipeline
        </motion.p>
      </div>

      {/* Skip */}
      <motion.button
        type="button"
        onClick={() => onEnter?.()}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 text-xs font-semibold text-white/45 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/10"
      >
        Skip intro →
      </motion.button>

      {/* Footer mark */}
      <div className="absolute bottom-8 right-6 text-[10px] text-white/25 font-medium hidden sm:block">
        SDG 2 · Zero Hunger
      </div>
    </motion.div>
  );
}
