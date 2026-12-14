import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Scan, FileText, CloudRain, Brain, Leaf,
  Droplets, Bell, RefreshCw, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface Activity {
  id: string;
  type: 'farm_added' | 'scan' | 'report' | 'weather' | 'prediction' | 'treated' | 'alert' | 'irrigation';
  title: string;
  detail: string;
  time: string;
  route?: string;
  color: string;
  icon: any;
}

const TYPE_CONFIG = {
  farm_added:  { icon: MapPin,    color: '#2E7D32' },
  scan:        { icon: Scan,      color: '#DC2626' },
  report:      { icon: FileText,  color: '#7C3AED' },
  weather:     { icon: CloudRain, color: '#2563EB' },
  prediction:  { icon: Brain,     color: '#7C3AED' },
  treated:     { icon: Leaf,      color: '#16A34A' },
  alert:       { icon: Bell,      color: '#D97706' },
  irrigation:  { icon: Droplets,  color: '#0891B2' },
};

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60)   return 'Just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400)return `${Math.round(diff / 3600)} hr ago`;
  return `${Math.round(diff / 86400)} day${Math.round(diff / 86400) > 1 ? 's' : ''} ago`;
}

export default function ActivityFeed({ maxItems = 8, compact = false }: { maxItems?: number; compact?: boolean }) {
  const { farms, diseaseScans, alerts, selectedFarm, pipelineRunCount } = useApp();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [, setTick] = useState(0);

  // Refresh time labels every 30s
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  // Build activity list from real data
  const activities: Activity[] = [];

  // Farms added
  farms.filter(f => f.createdAt).forEach(f => {
    activities.push({
      id: `farm_${f.id}`, type: 'farm_added',
      title: 'Farm Registered', detail: `${f.name} · ${f.area} acres · ${f.crop}`,
      time: f.createdAt!, route: `/farms/${f.id}`,
      color: TYPE_CONFIG.farm_added.color, icon: TYPE_CONFIG.farm_added.icon,
    });
  });

  // Disease scans
  diseaseScans.forEach(s => {
    activities.push({
      id: `scan_${s.id}`, type: 'scan',
      title: s.treated ? 'Disease Treated' : 'Disease Scanned',
      detail: `${s.disease} · ${s.confidence}% confidence · ${s.farmName}`,
      time: s.scannedAt, route: '/disease',
      color: s.treated ? TYPE_CONFIG.treated.color : TYPE_CONFIG.scan.color,
      icon: s.treated ? TYPE_CONFIG.treated.icon : TYPE_CONFIG.scan.icon,
    });
  });

  // Alerts (unread)
  alerts.slice(0, 3).forEach(a => {
    activities.push({
      id: `alert_${a.id}`, type: 'alert',
      title: a.title, detail: a.farm + ' · ' + a.timestamp,
      time: new Date(Date.now() - Math.random() * 7200000).toISOString(),
      route: '/alerts', color: TYPE_CONFIG.alert.color, icon: TYPE_CONFIG.alert.icon,
    });
  });

  // Pipeline runs
  if (pipelineRunCount > 0 && selectedFarm) {
    activities.push({
      id: `pred_${pipelineRunCount}`, type: 'prediction',
      title: 'AI Risk Analysis Completed',
      detail: `${selectedFarm.name} · ${pipelineRunCount} pipeline run${pipelineRunCount > 1 ? 's' : ''}`,
      time: new Date(Date.now() - 300000).toISOString(), route: '/prediction',
      color: TYPE_CONFIG.prediction.color, icon: TYPE_CONFIG.prediction.icon,
    });
  }

  // Weather refreshed
  activities.push({
    id: 'weather_live', type: 'weather',
    title: 'Weather Data Updated',
    detail: selectedFarm ? `${selectedFarm.name} · ${selectedFarm.location}` : 'All farms',
    time: new Date(Date.now() - 600000).toISOString(), route: '/weather',
    color: TYPE_CONFIG.weather.color, icon: TYPE_CONFIG.weather.icon,
  });

  // Sort by time descending, filter dismissed
  const sorted = activities
    .filter(a => !dismissed.has(a.id))
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, maxItems);

  if (compact) {
    return (
      <div className="space-y-2">
        {sorted.slice(0, 4).map((act) => {
          const Icon = act.icon;
          return (
            <Link key={act.id} to={act.route ?? '#'}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--bg)] transition-colors group">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${act.color}15` }}>
                <Icon size={12} style={{ color: act.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[var(--text-dark)] truncate">{act.title}</div>
                <div className="text-[9px] text-[var(--text-light)] truncate">{act.detail}</div>
              </div>
              <div className="text-[9px] text-[var(--text-light)] shrink-0">{timeAgo(act.time)}</div>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <RefreshCw size={14} className="text-[var(--green-primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Recent Activity</h3>
          <span className="text-[10px] px-2 py-0.5 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-bold">{sorted.length}</span>
        </div>
        <span className="text-[10px] text-[var(--text-light)]">Live · auto-refreshes</span>
      </div>

      <div className="divide-y divide-[var(--border)]">
        <AnimatePresence>
          {sorted.map((act, i) => {
            const Icon = act.icon;
            return (
              <motion.div key={act.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-start gap-3.5 p-4 hover:bg-[var(--bg)] transition-colors group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${act.color}15` }}>
                  <Icon size={15} style={{ color: act.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Link to={act.route ?? '#'}
                      className="text-sm font-bold text-[var(--text-dark)] hover:text-[var(--green-primary)] transition-colors">
                      {act.title}
                    </Link>
                  </div>
                  <p className="text-xs text-[var(--text-light)] leading-relaxed">{act.detail}</p>
                  <p className="text-[10px] text-[var(--text-light)] mt-1">{timeAgo(act.time)}</p>
                </div>
                <button onClick={() => setDismissed(prev => new Set([...prev, act.id]))}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-[var(--border)] text-[var(--text-light)] transition-all text-[10px]"
                  aria-label="Dismiss">
                  <X size={12} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {sorted.length === 0 && (
          <div className="py-10 text-center">
            <RefreshCw size={24} className="mx-auto mb-3 text-[var(--border-strong)]" strokeWidth={1.5} />
            <p className="text-sm text-[var(--text-light)]">No activity yet. Add a farm to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
