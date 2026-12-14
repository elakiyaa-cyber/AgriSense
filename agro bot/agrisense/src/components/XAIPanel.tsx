import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import type { Explanation } from '../types/ml';

interface XAIPanelProps {
  explanation: Explanation;
  compact?: boolean;
}

const severityConfig = {
  critical: 'bg-red-50 border-red-200 text-red-700',
  warning:  'bg-amber-50 border-amber-200 text-amber-700',
  info:     'bg-blue-50 border-blue-200 text-blue-700',
};

const dirIcon = (d: string) =>
  d === 'increases' ? <TrendingUp size={9} className="text-red-500" /> :
  d === 'decreases' ? <TrendingDown size={9} className="text-green-500" /> :
  <Minus size={9} className="text-[var(--text-light)]" />;

export default function XAIPanel({ explanation, compact = false }: XAIPanelProps) {
  return (
    <div className="space-y-3">
      {/* Headline */}
      <div className="flex items-start gap-2">
        <Info size={13} className="text-[var(--green-primary)] mt-0.5 shrink-0" />
        <p className="text-sm text-[var(--text-mid)] leading-relaxed">{explanation.headline}</p>
      </div>

      {/* Reasons */}
      <div className="space-y-1.5">
        {explanation.reasons.map((reason, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-start gap-2 text-xs px-3 py-2 rounded-10 border ${severityConfig[reason.severity]}`}
          >
            <span className="shrink-0 mt-0.5">
              {reason.severity === 'critical' ? '●' : reason.severity === 'warning' ? '◐' : '○'}
            </span>
            <span className="flex-1 leading-relaxed">{reason.text}</span>
            <code className="shrink-0 opacity-60 font-mono text-[10px]">{reason.value}</code>
          </motion.div>
        ))}
      </div>

      {/* Feature importance */}
      {!compact && (
        <div className="space-y-2 pt-1">
          <div className="text-[10px] font-semibold text-[var(--text-light)] uppercase tracking-wider">Feature Importance</div>
          {explanation.xaiPanel.topFeatures.map((f, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-xs mb-1">
                <div className="flex items-center gap-1.5 text-[var(--text-mid)]">
                  {dirIcon(f.direction)}
                  <span>{f.label}</span>
                  {f.threshold && (
                    <span className="text-[9px] text-[var(--text-light)] hidden lg:inline">· {f.threshold}</span>
                  )}
                </div>
                <span className="text-[var(--text-light)] font-mono text-[10px]">{f.importance}%</span>
              </div>
              <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${f.importance}%` }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.5 }}
                  className="h-full rounded-full"
                  style={{
                    background: f.direction === 'increases' ? '#DC2626' :
                                f.direction === 'decreases' ? '#16A34A' : '#9CA3AF',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-[10px] text-[var(--text-light)]">
        Model: {explanation.xaiPanel.modelUsed} · Confidence: {explanation.xaiPanel.confidence}%
      </p>
    </div>
  );
}
