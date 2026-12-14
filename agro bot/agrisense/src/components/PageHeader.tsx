/**
 * PageHeader — premium section header used on every internal page
 * Matches the dashboard's dark green hero banner style
 */
import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  badge?: string;
  action?: ReactNode;
  gradient?: string; // custom gradient override
}

export default function PageHeader({
  icon: Icon, title, subtitle, badge, action,
  gradient = 'from-[#1B5E20] via-[#2E7D32] to-[#1A3A1A]'
}: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${gradient} p-6 shadow-md`}
    >
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      {/* Icon watermark */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-[0.08]">
        <Icon size={88} className="text-white" strokeWidth={1.5} />
      </div>

      <div className="relative flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
            <Icon size={22} className="text-white" strokeWidth={2} />
          </div>
          <div>
            {badge && (
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-white/90 text-[10px] font-bold uppercase tracking-widest">{badge}</span>
              </div>
            )}
            <h1 className="text-xl font-black text-white leading-tight" style={{ fontFamily: 'Manrope' }}>
              {title}
            </h1>
            <p className="text-white/80 text-sm mt-0.5">{subtitle}</p>
          </div>
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>
    </motion.div>
  );
}
