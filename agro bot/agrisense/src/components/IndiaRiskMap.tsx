/**
 * IndiaRiskMap — Interactive district-level risk visualization
 * Uses SVG for a clean, dependency-free India map outline
 * with animated district markers showing risk levels
 */
import { motion } from 'framer-motion';
import { MapPin, AlertTriangle } from 'lucide-react';
import Card from './Card';

interface DistrictRisk {
  name: string;
  state: string;
  x: number; // SVG coordinate percentage
  y: number;
  risk: 'low' | 'moderate' | 'high' | 'critical';
  score: number;
  crop: string;
}

const DISTRICTS: DistrictRisk[] = [
  { name: 'Salem',      state: 'Tamil Nadu', x: 52, y: 77, risk: 'critical', score: 81, crop: 'Paddy' },
  { name: 'Coimbatore', state: 'Tamil Nadu', x: 48, y: 79, risk: 'high',     score: 62, crop: 'Cotton' },
  { name: 'Erode',      state: 'Tamil Nadu', x: 50, y: 78, risk: 'high',     score: 58, crop: 'Maize' },
  { name: 'Madurai',    state: 'Tamil Nadu', x: 51, y: 83, risk: 'low',      score: 30, crop: 'Sugarcane' },
  { name: 'Thanjavur',  state: 'Tamil Nadu', x: 54, y: 81, risk: 'critical', score: 85, crop: 'Paddy' },
  { name: 'Nashik',     state: 'Maharashtra', x: 43, y: 60, risk: 'moderate', score: 48, crop: 'Grapes' },
  { name: 'Pune',       state: 'Maharashtra', x: 42, y: 63, risk: 'moderate', score: 44, crop: 'Wheat' },
  { name: 'Ludhiana',   state: 'Punjab',      x: 42, y: 30, risk: 'low',      score: 22, crop: 'Wheat' },
  { name: 'Guntur',     state: 'Andhra Pradesh', x: 55, y: 68, risk: 'high',  score: 67, crop: 'Cotton' },
  { name: 'Warangal',   state: 'Telangana',   x: 53, y: 65, risk: 'moderate', score: 45, crop: 'Paddy' },
];

const RISK_COLORS = {
  critical: '#DC2626',
  high:     '#D97706',
  moderate: '#CA8A04',
  low:      '#16A34A',
};

const RISK_BG = {
  critical: 'bg-red-50 border-red-200 text-red-700',
  high:     'bg-orange-50 border-orange-200 text-orange-700',
  moderate: 'bg-amber-50 border-amber-200 text-amber-700',
  low:      'bg-green-50 border-green-200 text-green-700',
};

export default function IndiaRiskMap() {
  return (
    <Card hover={false} padding="none" className="overflow-hidden">
      <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-[var(--green-primary)]" />
          <span className="text-sm font-bold text-[var(--text-dark)]">India Risk Map</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-[var(--text-light)]">
          {Object.entries(RISK_COLORS).map(([level, color]) => (
            <div key={level} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ background: color }} />
              <span className="capitalize">{level}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Map container */}
      <div className="relative bg-[var(--bg)] overflow-hidden" style={{ paddingBottom: '70%' }}>
        {/* India SVG outline */}
        <svg
          viewBox="0 0 200 220"
          className="absolute inset-0 w-full h-full"
          style={{ opacity: 0.18 }}
        >
          {/* Mainland India */}
          <path
            d="M72 12 L88 8 L105 9 L122 12 L135 18 L145 26 L152 36 L155 48 L152 58
               L158 65 L162 76 L160 88 L157 98 L162 108 L158 120 L152 132 L144 144
               L135 158 L125 170 L115 182 L108 194 L103 205 L99 212 L95 205
               L88 194 L80 182 L70 170 L60 158 L52 144 L45 132 L39 120 L36 108
               L40 98 L38 88 L36 76 L40 65 L44 58 L42 48 L45 36 L52 26 L62 18 Z"
            fill="var(--green-primary)"
            stroke="var(--green-secondary)"
            strokeWidth="1.5"
          />
          {/* Sri Lanka */}
          <ellipse cx="108" cy="200" rx="5" ry="7" fill="var(--green-primary)" opacity="0.6" />
        </svg>

        {/* District markers */}
        {DISTRICTS.map((d, i) => (
          <motion.div
            key={d.name}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="absolute group"
            style={{ left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            {/* Pulse ring for critical/high */}
            {(d.risk === 'critical' || d.risk === 'high') && (
              <motion.div
                animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                className="absolute inset-0 rounded-full"
                style={{ background: RISK_COLORS[d.risk] }}
              />
            )}

            {/* Marker dot */}
            <div
              className="relative w-3.5 h-3.5 rounded-full border-2 border-white cursor-pointer shadow-md"
              style={{ background: RISK_COLORS[d.risk] }}
            />

            {/* Tooltip */}
            <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 rounded-xl border text-[10px] leading-relaxed ${RISK_BG[d.risk]} opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-md`}>
              <div className="font-bold">{d.name}</div>
              <div className="opacity-70">{d.state}</div>
              <div className="font-semibold capitalize mt-0.5">{d.risk} · {d.score}%</div>
              <div className="opacity-70">{d.crop}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary strip */}
      <div className="p-3 border-t border-[var(--border)] flex items-center gap-3 overflow-x-auto">
        {DISTRICTS.filter(d => d.risk === 'critical' || d.risk === 'high').slice(0, 3).map(d => (
          <div key={d.name} className={`shrink-0 flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-lg border ${RISK_BG[d.risk]}`}>
            <AlertTriangle size={9} />
            <span className="font-semibold">{d.name}</span>
            <span className="opacity-70">{d.score}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
