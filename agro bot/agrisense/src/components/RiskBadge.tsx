interface RiskBadgeProps {
  level: 'low' | 'moderate' | 'high' | 'critical';
  size?: 'sm' | 'md';
  pulse?: boolean;
}

const config = {
  low:      { cls: 'badge-success', label: 'Low' },
  moderate: { cls: 'badge-warning', label: 'Moderate' },
  high:     { cls: 'bg-orange-100 text-orange-700 rounded-md px-2 py-0.5 text-[11px] font-semibold', label: 'High' },
  critical: { cls: 'badge-danger',  label: 'Critical' },
};

export default function RiskBadge({ level, size = 'md', pulse = false }: RiskBadgeProps) {
  const { cls, label } = config[level];
  return (
    <span className={`inline-flex items-center gap-1.5 ${cls} ${size === 'sm' ? 'text-[10px]' : 'text-xs'}`}>
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
            level === 'critical' ? 'bg-red-500' : level === 'high' ? 'bg-orange-500' : level === 'moderate' ? 'bg-yellow-500' : 'bg-green-500'
          }`} />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
            level === 'critical' ? 'bg-red-500' : level === 'high' ? 'bg-orange-500' : level === 'moderate' ? 'bg-yellow-500' : 'bg-green-500'
          }`} />
        </span>
      )}
      {label}
    </span>
  );
}
