import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Loader, Circle } from 'lucide-react';
import type { PipelineStageStatus } from '../types/ml';

interface PipelineStatusProps {
  stages: PipelineStageStatus[];
  loading: boolean;
  processingMs?: number;
}

export default function PipelineStatus({ stages, loading, processingMs }: PipelineStatusProps) {
  return (
    <div className="space-y-2">
      {stages.map((stage, i) => (
        <motion.div
          key={stage.stage}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
          className="flex items-center gap-2.5 text-xs"
        >
          {stage.status === 'complete'
            ? <CheckCircle size={13} className="text-[var(--green-primary)] shrink-0" />
            : loading && i === stages.length - 1
            ? <Loader size={13} className="text-[var(--accent)] animate-spin shrink-0" />
            : <Circle size={13} className="text-[var(--border-strong)] shrink-0" />
          }
          <span className={stage.status === 'complete' ? 'text-[var(--text-mid)]' : 'text-[var(--text-light)]'}>
            {stage.stage}
          </span>
          {stage.status === 'complete' && (
            <span className="ml-auto font-mono text-[var(--text-light)] text-[10px]">{stage.durationMs.toFixed(0)}ms</span>
          )}
        </motion.div>
      ))}
      {processingMs !== undefined && (
        <div className="pt-2 border-t border-[var(--border)] flex justify-between text-[10px]">
          <span className="text-[var(--text-light)]">Total pipeline time</span>
          <span className="font-mono font-semibold text-[var(--green-primary)]">{processingMs}ms</span>
        </div>
      )}
    </div>
  );
}

export function PipelineLoader({ loading }: { loading: boolean }) {
  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--green-light)] border border-[var(--green-secondary)]/30"
        >
          <Loader size={12} className="text-[var(--green-primary)] animate-spin" />
          <span className="text-xs font-medium text-[var(--green-primary)]">Running ML pipeline…</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
