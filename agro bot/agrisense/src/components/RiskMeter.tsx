import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface RiskMeterProps {
  value: number;
  label: string;
  size?: number;
  color?: string;
}

const getColor = (v: number, custom?: string) => {
  if (custom) return custom;
  if (v >= 75) return '#DC2626';
  if (v >= 55) return '#D97706';
  if (v >= 35) return '#CA8A04';
  return '#16A34A';
};

export default function RiskMeter({ value, label, size = 80, color }: RiskMeterProps) {
  const [display, setDisplay] = useState(0);
  useEffect(() => { const t = setTimeout(() => setDisplay(value), 250); return () => clearTimeout(t); }, [value]);

  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (display / 100) * circ;
  const c = getColor(value, color);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth="7" />
          <motion.circle
            cx={size/2} cy={size/2} r={r}
            fill="none" stroke={c} strokeWidth="7" strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-bold text-[var(--text-dark)]" style={{ fontSize: size * 0.2 }}>
            {display}%
          </span>
        </div>
      </div>
      <span className="text-[10px] font-medium text-[var(--text-light)] text-center leading-tight max-w-[72px]">{label}</span>
    </div>
  );
}
