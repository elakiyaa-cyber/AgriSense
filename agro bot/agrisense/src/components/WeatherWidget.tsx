/**
 * WeatherWidget — compact animated weather display
 * Used in Dashboard header and Landing preview
 */
import { motion } from 'framer-motion';
import { Droplets, Wind, Eye } from 'lucide-react';
import Card from './Card';

interface WeatherWidgetProps {
  temperature: number;
  humidity: number;
  windSpeed: number;
  description: string;
  location?: string;
}

// Animated weather icon based on description
function WeatherIcon({ desc }: { desc: string }) {
  const d = desc.toLowerCase();
  if (d.includes('rain') || d.includes('shower')) {
    return (
      <motion.div
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-5xl"
      >🌧️</motion.div>
    );
  }
  if (d.includes('thunder')) {
    return (
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="text-5xl"
      >⛈️</motion.div>
    );
  }
  if (d.includes('cloud')) {
    return (
      <motion.div
        animate={{ x: [-2, 2, -2] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="text-5xl"
      >⛅</motion.div>
    );
  }
  // Sunny
  return (
    <motion.div
      animate={{ rotate: [0, 10, 0, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="text-5xl"
    >☀️</motion.div>
  );
}

export default function WeatherWidget({
  temperature, humidity, windSpeed, description, location = 'Salem, Tamil Nadu'
}: WeatherWidgetProps) {
  return (
    <Card hover={false} padding="md">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-[10px] font-semibold text-[var(--text-light)] uppercase tracking-wider mb-0.5">Current Weather</div>
          <div className="text-xs text-[var(--text-light)]">{location}</div>
        </div>
        <span className="badge-info text-[10px]">{description}</span>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <WeatherIcon desc={description} />
        <div>
          <div className="text-4xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
            {temperature}°C
          </div>
          <div className="text-xs text-[var(--text-light)] mt-0.5">Feels like {temperature + 2}°C</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Droplets,    label: 'Humidity',  value: `${humidity}%`,     color: '#2563EB' },
          { icon: Wind,        label: 'Wind',       value: `${windSpeed}km/h`, color: '#7C3AED' },
          { icon: Eye,         label: 'Visibility', value: '8.5km',            color: '#16A34A' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="text-center p-2 rounded-10 bg-[var(--bg)] border border-[var(--border)]">
            <Icon size={12} className="mx-auto mb-1" style={{ color }} />
            <div className="text-xs font-bold text-[var(--text-dark)]">{value}</div>
            <div className="text-[9px] text-[var(--text-light)]">{label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
