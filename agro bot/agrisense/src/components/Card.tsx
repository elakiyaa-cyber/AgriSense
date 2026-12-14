/**
 * Premium card component — replaces the old GlassCard
 * Clean, minimal, card style matching modern SaaS products
 */
import { motion } from 'framer-motion';
import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg' | 'none';
  delay?: number;
  onClick?: () => void;
  highlight?: boolean; // green left border accent
}

const padMap = { sm: 'p-4', md: 'p-5', lg: 'p-6', none: '' };

export default function Card({
  children, className = '', hover = true, padding = 'md',
  delay = 0, onClick, highlight = false
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' } : undefined}
      onClick={onClick}
      className={`card ${padMap[padding]} ${highlight ? 'border-l-4 border-l-[var(--green-primary)]' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Stat card — used in dashboard headers */
export function StatCard({
  label, value, sub, icon: Icon, trend, color = 'green', delay = 0
}: {
  label: string; value: string | number; sub?: string;
  icon: any; trend?: 'up' | 'down' | 'flat'; color?: 'green' | 'amber' | 'red' | 'blue'; delay?: number;
}) {
  const colorMap = {
    green: { bg: 'bg-[var(--green-light)]', text: 'text-[var(--green-primary)]' },
    amber: { bg: 'bg-amber-50',   text: 'text-amber-600' },
    red:   { bg: 'bg-red-50',     text: 'text-red-600' },
    blue:  { bg: 'bg-blue-50',    text: 'text-blue-600' },
  };
  const c = colorMap[color];

  return (
    <Card delay={delay} padding="md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-light)] mb-1">{label}</p>
          <p className="text-2xl font-bold text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</p>
          {sub && <p className="text-xs text-[var(--text-light)] mt-1">{sub}</p>}
        </div>
        <div className={`w-9 h-9 rounded-10 ${c.bg} flex items-center justify-center`}>
          <Icon size={17} className={c.text} />
        </div>
      </div>
      {trend && (
        <div className={`mt-2 text-xs font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-[var(--text-light)]'}`}>
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {sub}
        </div>
      )}
    </Card>
  );
}
