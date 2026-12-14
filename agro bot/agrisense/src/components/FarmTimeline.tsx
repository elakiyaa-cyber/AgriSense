import { motion } from 'framer-motion';
import { Sprout, Droplets, Zap, Scissors, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import type { Farm } from '../types';

interface TimelineEvent {
  id: string; label: string; date: string; daysFromPlant: number;
  type: 'planting' | 'irrigation' | 'fertilizer' | 'harvest' | 'spray';
  done: boolean; upcoming: boolean; icon: any; color: string; detail: string;
}

function buildTimeline(farm: Farm): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const today = Date.now();

  const plant   = farm.plantingDate        ? new Date(farm.plantingDate).getTime()        : today - 30 * 86400000;
  const harvest = farm.expectedHarvestDate ? new Date(farm.expectedHarvestDate).getTime() : today + 90 * 86400000;
  const total   = harvest - plant;

  // Planting
  events.push({
    id: 'plant', label: 'Planting', date: new Date(plant).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    daysFromPlant: 0, type: 'planting', done: today > plant, upcoming: Math.abs(today - plant) < 2 * 86400000,
    icon: Sprout, color: '#16A34A', detail: `${farm.crop} seedlings · ${farm.soilType} soil`,
  });

  // Fertilizer (at ~20% of crop cycle)
  const fert1 = plant + total * 0.2;
  events.push({
    id: 'fert1', label: 'Base Fertilizer', date: new Date(fert1).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    daysFromPlant: Math.round((fert1 - plant) / 86400000), type: 'fertilizer', done: today > fert1,
    upcoming: Math.abs(today - fert1) < 3 * 86400000,
    icon: Zap, color: '#D97706', detail: 'NPK base application · 40N+100P+50K',
  });

  // Irrigation milestones (every 30 days)
  for (let i = 1; i <= 2; i++) {
    const irrDate = plant + i * 30 * 86400000;
    if (irrDate < harvest) {
      events.push({
        id: `irr_${i}`, label: `Irrigation Cycle ${i}`, date: new Date(irrDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        daysFromPlant: i * 30, type: 'irrigation', done: today > irrDate,
        upcoming: Math.abs(today - irrDate) < 3 * 86400000,
        icon: Droplets, color: '#2563EB', detail: `${farm.irrigationType} · ${Math.round(farm.area * 150)}L`,
      });
    }
  }

  // Top-dress fertilizer
  const fert2 = plant + total * 0.5;
  events.push({
    id: 'fert2', label: 'Top-Dress Fertilizer', date: new Date(fert2).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    daysFromPlant: Math.round((fert2 - plant) / 86400000), type: 'fertilizer', done: today > fert2,
    upcoming: Math.abs(today - fert2) < 3 * 86400000,
    icon: Zap, color: '#D97706', detail: '40N + 30K top-dress application',
  });

  // Spray
  const spray = plant + total * 0.6;
  events.push({
    id: 'spray', label: 'Pesticide Spray', date: new Date(spray).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    daysFromPlant: Math.round((spray - plant) / 86400000), type: 'spray', done: today > spray,
    upcoming: Math.abs(today - spray) < 3 * 86400000,
    icon: AlertTriangle, color: '#DC2626', detail: 'Preventive fungicide + insecticide',
  });

  // Harvest
  events.push({
    id: 'harvest', label: 'Harvest', date: new Date(harvest).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    daysFromPlant: Math.round((harvest - plant) / 86400000), type: 'harvest', done: today > harvest,
    upcoming: Math.abs(today - harvest) < 7 * 86400000,
    icon: Scissors, color: '#7C3AED', detail: `Est. ${Math.round(farm.area * 25)} quintals`,
  });

  return events.sort((a, b) => a.daysFromPlant - b.daysFromPlant);
}

export default function FarmTimeline({ farm }: { farm: Farm }) {
  const events = buildTimeline(farm);
  const today = Date.now();
  const plant = farm.plantingDate ? new Date(farm.plantingDate).getTime() : today - 30 * 86400000;
  const harvest = farm.expectedHarvestDate ? new Date(farm.expectedHarvestDate).getTime() : today + 90 * 86400000;
  const pct = Math.max(0, Math.min(100, ((today - plant) / (harvest - plant)) * 100));

  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={15} className="text-[var(--green-primary)]" />
        <h3 className="text-sm font-bold text-[var(--text-dark)]">Farm Timeline</h3>
        <span className="ml-auto text-xs font-semibold text-[var(--green-primary)]">{Math.round(pct)}% complete</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden mb-6">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-green-400 to-amber-400" />
      </div>

      {/* Events */}
      <div className="space-y-3">
        {events.map((ev, i) => {
          const Icon = ev.icon;
          return (
            <motion.div key={ev.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                ev.upcoming ? 'border-[var(--green-secondary)] bg-[var(--green-light)]' :
                ev.done ? 'border-[var(--border)] opacity-60' : 'border-[var(--border)] bg-white'
              }`}>
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: ev.done ? '#f0fdf4' : `${ev.color}15` }}>
                  {ev.done
                    ? <CheckCircle size={14} className="text-green-500" />
                    : <Icon size={14} style={{ color: ev.color }} />
                  }
                </div>
                {i < events.length - 1 && (
                  <div className={`w-0.5 h-4 rounded-full ${ev.done ? 'bg-green-300' : 'bg-[var(--border)]'}`} />
                )}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-bold ${ev.done ? 'line-through text-[var(--text-light)]' : 'text-[var(--text-dark)]'}`}>
                    {ev.label}
                  </span>
                  {ev.upcoming && (
                    <span className="text-[9px] font-bold bg-[var(--green-primary)] text-white px-1.5 py-0.5 rounded-full">Upcoming</span>
                  )}
                  {ev.done && (
                    <span className="text-[9px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Done</span>
                  )}
                </div>
                <p className="text-[10px] text-[var(--text-light)] mt-0.5">{ev.detail}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-bold" style={{ color: ev.done ? '#9CA3AF' : ev.color }}>{ev.date}</div>
                <div className="text-[9px] text-[var(--text-light)]">Day {ev.daysFromPlant}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
