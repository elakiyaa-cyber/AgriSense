/**
 * SensorDashboard — ESP32 live sensor data with animated gauges
 * Used in the Dashboard page sidebar
 */
import { motion } from 'framer-motion';
import { Droplets, Thermometer, Wind, Zap, Activity } from 'lucide-react';
import Card from './Card';

interface SensorProps {
  soilMoisture: number;
  temperature: number;
  humidity: number;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
}

function Gauge({ value, max, label, unit, color, icon: Icon }: {
  value: number; max: number; label: string; unit: string; color: string; icon: any;
}) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[var(--border)] last:border-0">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}18` }}>
        <Icon size={13} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-[var(--text-mid)] font-medium">{label}</span>
          <span className="font-bold text-[var(--text-dark)]">{value}{unit}</span>
        </div>
        <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: color }}
          />
        </div>
      </div>
    </div>
  );
}

function NPKBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-center">
      <div className="relative w-10 h-20 bg-[var(--border)] rounded-lg overflow-hidden mx-auto mb-1">
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${value}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute bottom-0 left-0 right-0 rounded-lg"
          style={{ background: color }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-bold text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
            {value}
          </span>
        </div>
      </div>
      <span className="text-[10px] font-semibold text-[var(--text-light)]">{label}</span>
    </div>
  );
}

const DEFAULT_DATA: SensorProps = {
  soilMoisture: 42,
  temperature: 34,
  humidity: 72,
  ph: 6.8,
  nitrogen: 68,
  phosphorus: 45,
  potassium: 82,
};

export default function SensorDashboard({ data = DEFAULT_DATA }: { data?: SensorProps }) {
  return (
    <Card hover={false} padding="sm">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-1.5">
          <Activity size={13} className="text-[var(--green-primary)]" />
          <span className="text-xs font-bold text-[var(--text-dark)]">ESP32 Sensors</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--green-secondary)] animate-pulse" />
          <span className="text-[10px] text-[var(--green-primary)] font-medium">Live</span>
        </div>
      </div>

      <div className="px-1">
        <Gauge value={data.soilMoisture} max={100} label="Soil Moisture" unit="%" color="#2563EB" icon={Droplets} />
        <Gauge value={data.temperature}  max={50}  label="Temperature"   unit="°C" color="#DC2626" icon={Thermometer} />
        <Gauge value={data.humidity}     max={100} label="Humidity"       unit="%" color="#7C3AED" icon={Wind} />
        <Gauge value={data.ph}           max={14}  label="Soil pH"        unit=""  color="#16A34A" icon={Zap} />
      </div>

      {/* NPK */}
      <div className="mt-3 pt-3 border-t border-[var(--border)]">
        <div className="text-[10px] font-semibold text-[var(--text-light)] uppercase tracking-wider mb-3 px-1">NPK Values (kg/ha)</div>
        <div className="flex justify-around">
          <NPKBar label="N" value={data.nitrogen}    color="#16A34A" />
          <NPKBar label="P" value={data.phosphorus}  color="#D97706" />
          <NPKBar label="K" value={data.potassium}   color="#2563EB" />
        </div>
      </div>

      <div className="mt-2 px-1 text-[10px] text-[var(--text-light)] text-right">
        Updated just now · Salem Farm
      </div>
    </Card>
  );
}
