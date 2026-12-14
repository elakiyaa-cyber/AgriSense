import { motion } from 'framer-motion';

function Pulse({ className = '' }: { className?: string }) {
  return (
    <motion.div
      animate={{ opacity: [0.4, 0.8, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`bg-[var(--border)] rounded-xl ${className}`}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Pulse className="w-9 h-9 rounded-xl" />
        <div className="flex-1 space-y-1.5">
          <Pulse className="h-3.5 w-32" />
          <Pulse className="h-2.5 w-20" />
        </div>
      </div>
      <Pulse className="h-2 w-full" />
      <Pulse className="h-2 w-4/5" />
      <Pulse className="h-2 w-3/5" />
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] p-4 flex items-center gap-3">
      <Pulse className="w-10 h-10 rounded-xl shrink-0" />
      <div className="space-y-2 flex-1">
        <Pulse className="h-5 w-14" />
        <Pulse className="h-2.5 w-20" />
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = 200 }: { height?: number }) {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <Pulse className="h-4 w-36" />
          <Pulse className="h-2.5 w-24" />
        </div>
        <Pulse className="h-6 w-24 rounded-lg" />
      </div>
      <div className="flex items-end gap-2" style={{ height }}>
        {[70, 45, 80, 60, 90, 50, 75].map((h, i) => (
          <motion.div key={i}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
            className="flex-1 bg-[var(--border)] rounded-t-lg"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function RiskCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Pulse className="w-8 h-8 rounded-xl" />
        <Pulse className="w-16 h-5 rounded-lg" />
      </div>
      <div className="flex items-center gap-3">
        <Pulse className="w-16 h-16 rounded-full" />
        <div className="space-y-2">
          <Pulse className="h-7 w-16" />
          <Pulse className="h-3 w-20" />
        </div>
      </div>
    </div>
  );
}

export function FarmCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
      <div className="h-1 bg-[var(--border)]" />
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <Pulse className="h-4 w-32" />
            <Pulse className="h-3 w-24" />
          </div>
          <Pulse className="w-16 h-6 rounded-lg" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[0,1,2].map(i => <Pulse key={i} className="h-16 rounded-xl" />)}
        </div>
        <Pulse className="h-2 w-full rounded-full" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="rounded-2xl overflow-hidden">
        <Pulse className="h-28 w-full rounded-2xl" />
      </div>
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[0,1,2,3].map(i => <StatSkeleton key={i} />)}
      </div>
      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0,1,2].map(i => <CardSkeleton key={i} />)}
      </div>
    </div>
  );
}

// Default export for backwards compat
export default function LoadingSkeleton() {
  return <PageSkeleton />;
}
