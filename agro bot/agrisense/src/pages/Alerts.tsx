import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Bell, MessageSquare, Phone, Check, AlertTriangle,
  AlertCircle, Info, ShieldAlert, ChevronRight,
  Filter, RefreshCw
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import type { Alert } from '../types';

const alertConfig = {
  critical: { bar: 'border-l-red-500',    dot: 'bg-red-500',    bg: 'bg-red-50/40',    icon: ShieldAlert,    iconColor: '#DC2626' },
  high:     { bar: 'border-l-orange-400', dot: 'bg-orange-400', bg: 'bg-orange-50/40', icon: AlertCircle,    iconColor: '#D97706' },
  medium:   { bar: 'border-l-amber-400',  dot: 'bg-amber-400',  bg: 'bg-amber-50/40',  icon: AlertTriangle,  iconColor: '#CA8A04' },
  low:      { bar: 'border-l-green-400',  dot: 'bg-green-400',  bg: 'bg-green-50/20',  icon: Info,           iconColor: '#16A34A' },
};

const channels = [
  { icon: Bell,          label: 'Push',     badge: '3 pending', badgeCls: 'badge-danger',
    preview: 'Salem Farm: Critical drought risk detected. Soil moisture at 42%. Irrigate within 24 hours.' },
  { icon: Phone,         label: 'SMS',      badge: 'Sent',      badgeCls: 'badge-success',
    preview: 'AgriSense Alert: High pest risk at Coimbatore Farm. Humidity conditions critical. Inspect field.' },
  { icon: MessageSquare, label: 'WhatsApp', badge: 'Delivered', badgeCls: 'badge-info',
    preview: 'AgriSense: Paddy market prices rising 8% by Thursday. Consider delaying sale if storage permits.' },
];

type FilterType = 'all' | 'unread' | 'critical' | 'high' | 'medium' | 'low';

function AlertCard({ alert, onRead, onAction }: {
  alert: Alert;
  onRead: () => void;
  onAction: (route: string) => void;
}) {
  const conf = alertConfig[alert.type];
  const AlertIcon = conf.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 14, height: 0 }}
      onClick={onRead}
      className={`rounded-2xl border-l-4 border border-[var(--border)] ${conf.bar}
        px-5 py-4 cursor-pointer transition-all group
        ${!alert.read ? `shadow-sm ${conf.bg}` : 'opacity-60 bg-white hover:opacity-80'}`}
    >
      <div className="flex items-start gap-3.5">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: `${conf.iconColor}15` }}>
          <AlertIcon size={15} style={{ color: conf.iconColor }} strokeWidth={2} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--text-dark)]">{alert.title}</span>
              {!alert.read && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${conf.dot} opacity-50`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${conf.dot}`} />
                </span>
              )}
            </div>
            <RiskBadge level={alert.type === 'medium' ? 'moderate' : alert.type as any} size="sm" />
          </div>

          <p className="text-xs text-[var(--text-mid)] leading-relaxed mb-2.5">{alert.message}</p>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-[10px]">
              <span className="font-semibold text-[var(--green-primary)]">{alert.farm}</span>
              <span className="text-[var(--text-light)]">·</span>
              <span className="text-[var(--text-light)]">{alert.timestamp}</span>
            </div>

            {/* Action button */}
            {alert.actionLabel && alert.actionRoute && (
              <button
                onClick={e => { e.stopPropagation(); onAction(alert.actionRoute!); }}
                className="shrink-0 flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all"
                style={{
                  color: conf.iconColor,
                  background: `${conf.iconColor}12`,
                  border: `1px solid ${conf.iconColor}30`,
                }}
              >
                {alert.actionLabel} <ChevronRight size={9} />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function AlertsPage() {
  const { alerts, markAlertRead, unreadAlerts } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>('all');

  const markAllRead = () => alerts.forEach(a => !a.read && markAlertRead(a.id));

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.read;
    if (filter === 'all') return true;
    return a.type === filter;
  });

  const counts = {
    all: alerts.length,
    unread: alerts.filter(a => !a.read).length,
    critical: alerts.filter(a => a.type === 'critical').length,
    high: alerts.filter(a => a.type === 'high').length,
    medium: alerts.filter(a => a.type === 'medium').length,
    low: alerts.filter(a => a.type === 'low').length,
  };

  const filterLabels: { key: FilterType; label: string; dot?: string }[] = [
    { key: 'all',      label: 'All' },
    { key: 'unread',   label: 'Unread',   dot: 'bg-blue-500' },
    { key: 'critical', label: 'Critical', dot: 'bg-red-500' },
    { key: 'high',     label: 'High',     dot: 'bg-orange-400' },
    { key: 'medium',   label: 'Medium',   dot: 'bg-amber-400' },
    { key: 'low',      label: 'Low',      dot: 'bg-green-400' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Bell}
        title="Alerts & Notifications"
        subtitle={`${unreadAlerts} unread · Multi-channel delivery · SMS, Push, WhatsApp`}
        badge="Live Alerts"
        gradient="from-[#3a1a1a] via-[#5a2020] to-[#3a1a1a]"
        action={
          unreadAlerts > 0 ? (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <Check size={12} strokeWidth={2.5} /> Mark all read
            </Button>
          ) : undefined
        }
      />

      {/* Channel cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {channels.map(({ icon: Icon, label, badge, badgeCls, preview }, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} whileHover={{ y: -4 }}
            className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[var(--green-light)] flex items-center justify-center">
                  <Icon size={15} className="text-[var(--green-primary)]" strokeWidth={2} />
                </div>
                <span className="text-sm font-bold text-[var(--text-dark)]">{label}</span>
              </div>
              <span className={badgeCls}>{badge}</span>
            </div>
            <p className="text-xs text-[var(--text-mid)] bg-[var(--bg)] rounded-xl p-3 leading-relaxed border border-[var(--border)]">
              {preview}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={14} className="text-[var(--text-mid)]" />
          <span className="text-sm font-bold text-[var(--text-dark)]">Alert Feed</span>
          <span className="ml-auto flex items-center gap-2">
            <span className="text-xs text-[var(--text-light)]">{filtered.length} alerts</span>
            <button onClick={markAllRead} className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-[var(--text-light)] hover:text-[var(--green-primary)] transition-colors" title="Refresh">
              <RefreshCw size={13} />
            </button>
          </span>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap mb-4">
          {filterLabels.map(({ key, label, dot }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === key
                  ? 'bg-[var(--green-primary)] text-white shadow-sm'
                  : 'bg-[var(--bg)] text-[var(--text-mid)] border border-[var(--border)] hover:border-[var(--green-secondary)]'
              }`}>
              {dot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
              {label}
              {counts[key] > 0 && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                  filter === key ? 'bg-white/25 text-white' : 'bg-[var(--border)] text-[var(--text-light)]'
                }`}>{counts[key]}</span>
              )}
            </button>
          ))}
        </div>

        {/* Alert list */}
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="py-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center mx-auto mb-3">
                  <Bell size={20} className="text-[var(--border-strong)]" strokeWidth={1.5} />
                </div>
                <p className="text-sm font-medium text-[var(--text-dark)]">No alerts</p>
                <p className="text-xs text-[var(--text-light)] mt-1">All clear for this filter</p>
              </motion.div>
            ) : (
              filtered.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onRead={() => markAlertRead(alert.id)}
                  onAction={(route) => navigate(route)}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
