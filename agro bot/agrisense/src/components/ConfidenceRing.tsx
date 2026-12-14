import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ConfidenceRingProps {
  value: number;
  label: string;
  size?: number;
  showLabel?: boolean;
  color?: string;
}

export default function ConfidenceRing({ value, label, size = 64, showLabel = true, color }: ConfidenceRingProps) {
  const [display, setDisplay] = useState(0);
  useEffect(() => { const t = setTimeout(() => setDisplay(value), 200); return () => clearTimeout(t); }, [value]);

  const r = (size - 7) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (display / 100) * circ;
  const c = color ?? (value >= 80 ? '#16A34A' : value >= 65 ? '#CA8A04' : '#D97706');

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth="5" />
          <motion.circle
            cx={size/2} cy={size/2} r={r}
            fill="none" stroke={c} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-bold text-[var(--text-dark)]" style={{ fontSize: size * 0.22 }}>{display}%</span>
        </div>
      </div>
      {showLabel && <span className="text-[10px] font-medium text-[var(--text-light)] text-center leading-tight max-w-16">{label}</span>}
    </div>
  );
}
