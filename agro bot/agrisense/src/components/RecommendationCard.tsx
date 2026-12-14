import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Clock, Zap, HelpCircle } from 'lucide-react';
import type { SmartRecommendation } from '../types/ml';

interface RecommendationCardProps {
  rec: SmartRecommendation;
  index: number;
}

const priorityConfig = {
  immediate: { label: 'Immediate',  badge: 'badge-danger',   dot: 'bg-red-500',    pulse: true },
  today:     { label: 'Today',      badge: 'bg-orange-100 text-orange-700 rounded-md px-2 py-0.5 text-[10px] font-semibold', dot: 'bg-orange-400', pulse: false },
  this_week: { label: 'This Week',  badge: 'badge-info',     dot: 'bg-blue-400',   pulse: false },
};

const impactConfig = {
  high:   'text-red-600',
  medium: 'text-amber-600',
  low:    'text-green-600',
};

export default function RecommendationCard({ rec, index }: RecommendationCardProps) {
  const [showWhy, setShowWhy] = useState(false);
  const pConf = priorityConfig[rec.priority];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.055 }}
      className="card p-4"
    >
      <div className="flex items-start gap-3">
        {/* Priority dot */}
        <div className="mt-1 shrink-0">
          <span className="relative flex h-2 w-2">
            {pConf.pulse && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pConf.dot} opacity-60`} />}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${pConf.dot}`} />
          </span>
        </div>

        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={pConf.badge}>{pConf.label}</span>
            <span className={`text-[10px] font-semibold ${impactConfig[rec.impact]}`}>
              {rec.impact.toUpperCase()} IMPACT
            </span>
            <span className="text-[10px] text-[var(--text-light)] capitalize">{rec.category}</span>
          </div>

          {/* Action */}
          <p className="text-sm text-[var(--text-dark)] leading-relaxed font-medium mb-2">{rec.action}</p>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-[var(--text-light)]">
            <span className="flex items-center gap-1"><Clock size={10} /> {rec.timeWindow}</span>
            <span className="flex items-center gap-1 text-[var(--green-primary)] font-medium">
              <Zap size={10} /> {rec.confidencePct}% confidence
            </span>
          </div>
        </div>

        {/* Why button */}
        <button
          onClick={() => setShowWhy(!showWhy)}
          className="shrink-0 flex items-center gap-1 text-xs text-[var(--text-light)] hover:text-[var(--green-primary)] transition-colors px-2 py-1 rounded-lg hover:bg-[var(--green-light)]"
        >
          <HelpCircle size={12} /> Why?
          <ChevronDown size={10} className={`transition-transform ${showWhy ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Why panel */}
      <AnimatePresence>
        {showWhy && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--text-mid)] leading-relaxed bg-[var(--green-light)] rounded-10 p-3">
                <span className="font-semibold text-[var(--green-primary)]">Why: </span>
                {rec.why}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
