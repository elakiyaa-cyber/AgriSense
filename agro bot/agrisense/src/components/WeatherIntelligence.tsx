/**
 * Advanced Weather Intelligence Module
 * Comprehensive weather dashboard with API integration support
 */
import { motion } from 'framer-motion';
import {
  CloudRain, Thermometer, Wind, Droplets, Eye, Sun, CloudSun,
  Umbrella, Gauge, AlertTriangle, Clock, Calendar,
  Info, Shield
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Line
} from 'recharts';
import Card, { StatCard } from './Card';

// ── Mock Data (Replace with API calls) ────────────────────────────────────
const currentWeather = {
  temperature: 32.5,
  feelsLike: 35.2,
  humidity: 68,
  pressure: 1012,
  windSpeed: 12,
  windDirection: "NE",
  rainfall24h: 2.3,
  uvIndex: 7.2,
  visibility: 10.0,
  cloudCover: 45,
  dewPoint: 24.1,
  condition: "Partly Cloudy",
  icon: "partly-cloudy",
  timestamp: new Date()
};

const hourlyForecast = [
  { time: '6AM', temp: 28, rain: 0, humidity: 72, wind: 8 },
  { time: '9AM', temp: 31, rain: 0, humidity: 65, wind: 10 },
  { time: '12PM', temp: 34, rain: 0, humidity: 58, wind: 14 },
  { time: '3PM', temp: 36, rain: 2, humidity: 55, wind: 16 },
  { time: '6PM', temp: 34, rain: 5, humidity: 62, wind: 12 },
  { time: '9PM', temp: 31, rain: 8, humidity: 68, wind: 8 },
  { time: '12AM', temp: 29, rain: 12, humidity: 75, wind: 6 },
  { time: '3AM', temp: 28, rain: 6, humidity: 78, wind: 4 },
];

const weeklyForecast = [
  { day: 'Today', date: 'Mar 25', temp: 35, tempMin: 24, rain: 8, humidity: 68, condition: 'Partly Cloudy', icon: 'partly-cloudy' },
  { day: 'Tomorrow', date: 'Mar 26', temp: 33, tempMin: 23, rain: 15, humidity: 72, condition: 'Light Rain', icon: 'rain' },
  { day: 'Wednesday', date: 'Mar 27', temp: 31, tempMin: 22, rain: 25, humidity: 78, condition: 'Heavy Rain', icon: 'heavy-rain' },
  { day: 'Thursday', date: 'Mar 28', temp: 34, tempMin: 24, rain: 5, humidity: 65, condition: 'Sunny', icon: 'sunny' },
  { day: 'Friday', date: 'Mar 29', temp: 36, tempMin: 25, rain: 0, humidity: 60, condition: 'Clear', icon: 'clear' },
  { day: 'Saturday', date: 'Mar 30', temp: 38, tempMin: 26, rain: 0, humidity: 55, condition: 'Hot', icon: 'hot' },
  { day: 'Sunday', date: 'Mar 31', temp: 35, tempMin: 24, rain: 10, humidity: 64, condition: 'Scattered', icon: 'scattered' },
];

const weatherAlerts = [
  {
    id: 'alert-1',
    type: 'high_humidity',
    severity: 'warning',
    title: 'High Humidity Alert',
    description: 'Humidity &gt;70% for 3+ days increases blast disease risk in rice crops. Consider preventive fungicide application.',
    color: '#2563EB',
    icon: Droplets,
    action: 'Apply fungicide',
    validUntil: '2 days'
  },
  {
    id: 'alert-2',
    type: 'heat_stress',
    severity: 'warning',
    title: 'Heat Stress Warning',
    description: 'Temperature exceeding 35°C may cause heat stress. Increase irrigation frequency and provide shade.',
    color: '#DC2626',
    icon: Thermometer,
    action: 'Increase irrigation',
    validUntil: '1 day'
  }
];

// ── Components ─────────────────────────────────────────────────────────────

interface WeatherIconProps {
  condition: string;
  size?: number;
  animated?: boolean;
}

function WeatherIcon({ condition, size = 32, animated = true }: WeatherIconProps) {
  const iconMap = {
    'sunny': Sun,
    'clear': Sun,
    'partly-cloudy': CloudSun,
    'cloudy': CloudSun,
    'rain': CloudRain,
    'light-rain': CloudRain,
    'heavy-rain': CloudRain,
    'scattered': CloudSun,
    'hot': Sun
  };
  
  const Icon = iconMap[condition as keyof typeof iconMap] || CloudSun;
  
  if (!animated) {
    return <Icon size={size} className="text-amber-500" strokeWidth={1.5} />;
  }
  
  return (
    <motion.div 
      animate={
        condition.includes('rain') 
          ? { y: [0, -3, 0] } 
          : condition.includes('sun') 
            ? { rotate: [0, 8, 0, -8, 0] }
            : { x: [-2, 2, -2] }
      }
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Icon size={size} className="text-amber-500" strokeWidth={1.5} />
    </motion.div>
  );
}

function CurrentWeatherCard() {
  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-200">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -translate-y-8 translate-x-8" />
      
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-light)] mb-1">Current Weather</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
              {currentWeather.temperature}°C
            </span>
            <span className="text-sm text-[var(--text-light)]">
              feels {currentWeather.feelsLike}°C
            </span>
          </div>
          <p className="text-sm text-[var(--text-mid)] capitalize mt-1">{currentWeather.condition}</p>
        </div>
        <WeatherIcon condition={currentWeather.icon} size={48} />
      </div>
      
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-2">
          <Droplets size={14} className="text-blue-500" />
          <span className="text-xs text-[var(--text-mid)]">{currentWeather.humidity}% humidity</span>
        </div>
        <div className="flex items-center gap-2">
          <Wind size={14} className="text-purple-500" />
          <span className="text-xs text-[var(--text-mid)]">{currentWeather.windSpeed}km/h {currentWeather.windDirection}</span>
        </div>
        <div className="flex items-center gap-2">
          <Gauge size={14} className="text-green-500" />
          <span className="text-xs text-[var(--text-mid)]">{currentWeather.pressure} hPa</span>
        </div>
        <div className="flex items-center gap-2">
          <CloudRain size={14} className="text-indigo-500" />
          <span className="text-xs text-[var(--text-mid)]">{currentWeather.rainfall24h}mm today</span>
        </div>
      </div>
    </Card>
  );
}

function WeatherAlertsPanel() {
  if (weatherAlerts.length === 0) {
    return (
      <Card>
        <div className="text-center py-6">
          <Shield size={24} className="mx-auto mb-2 text-green-500" />
          <p className="text-sm text-[var(--text-mid)]">No active weather alerts</p>
          <p className="text-xs text-[var(--text-light)] mt-1">All conditions are within normal range</p>
        </div>
      </Card>
    );
  }
  
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangle size={16} className="text-amber-500" />
        <h3 className="text-sm font-bold text-[var(--text-dark)]">Weather Alerts</h3>
        <span className="badge-warning text-[10px]">{weatherAlerts.length} active</span>
      </div>
      
      {weatherAlerts.map((alert, i) => (
        <motion.div
          key={alert.id}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className={`rounded-xl p-4 border ${
            alert.severity === 'critical' 
              ? 'bg-red-50 border-red-200' 
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              alert.severity === 'critical' ? 'bg-red-100' : 'bg-amber-100'
            }`}>
              <alert.icon size={14} style={{ color: alert.color }} strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-bold text-[var(--text-dark)]">{alert.title}</h4>
                <span className="text-xs text-[var(--text-light)]">Valid {alert.validUntil}</span>
              </div>
              <p className="text-xs text-[var(--text-mid)] leading-relaxed mb-2">{alert.description}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium" style={{ color: alert.color }}>
                  Recommended: {alert.action}
                </span>
                <Info size={10} className="text-[var(--text-light)]" />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function HourlyForecastChart() {
  const ChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
        <div className="font-semibold text-[var(--text-dark)] mb-2">{label}</div>
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex justify-between gap-4 items-center">
            <span style={{ color: p.color }}>{p.name}</span>
            <span className="font-bold">{p.value}{p.dataKey === 'temp' ? '°C' : p.dataKey === 'rain' ? 'mm' : '%'}</span>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">24-Hour Forecast</h3>
          <p className="text-xs text-[var(--text-light)]">Temperature, rainfall & humidity</p>
        </div>
        <Clock size={16} className="text-[var(--text-light)]" />
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={hourlyForecast} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
          <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="temp" name="Temperature" stroke="#DC2626" fill="url(#tempGradient)" strokeWidth={2.5} />
          <Area type="monotone" dataKey="rain" name="Rainfall" stroke="#2563EB" fill="url(#rainGradient)" strokeWidth={2} />
          <Line type="monotone" dataKey="humidity" name="Humidity" stroke="#7C3AED" strokeWidth={1.5} strokeDasharray="5 5" />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}

function WeeklyForecastGrid() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">7-Day Forecast</h3>
          <p className="text-xs text-[var(--text-light)]">Extended weather outlook</p>
        </div>
        <Calendar size={16} className="text-[var(--text-light)]" />
      </div>
      
      <div className="space-y-2">
        {weeklyForecast.map((day, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-default ${
              i === 0 
                ? 'bg-[var(--green-light)] border border-[var(--green-secondary)]/30' 
                : 'hover:bg-[var(--bg)] border border-transparent hover:border-[var(--border)]'
            }`}
          >
            <div className="flex items-center gap-3 flex-1">
              <div className="text-center min-w-0">
                <div className="text-xs font-bold text-[var(--text-dark)]">{day.day}</div>
                <div className="text-[10px] text-[var(--text-light)]">{day.date}</div>
              </div>
              
              <div className="w-8 h-8 flex items-center justify-center">
                <WeatherIcon condition={day.icon} size={20} animated={false} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[var(--text-dark)] capitalize">{day.condition}</div>
                <div className="text-xs text-[var(--text-light)]">{day.humidity}% humidity</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {day.rain > 0 && (
                <div className="flex items-center gap-1">
                  <Umbrella size={12} className="text-blue-500" />
                  <span className="text-xs text-blue-600 font-medium">{day.rain}mm</span>
                </div>
              )}
              
              <div className="text-right">
                <div className="text-sm font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
                  {day.temp}°
                </div>
                <div className="text-xs text-[var(--text-light)]">{day.tempMin}°</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function WeatherIntelligence() {
  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Thermometer}
          label="Temperature"
          value={`${currentWeather.temperature}°C`}
          sub="3°C above average"
          color="red"
          delay={0}
        />
        <StatCard
          icon={Droplets}
          label="Humidity" 
          value={`${currentWeather.humidity}%`}
          sub="High - disease risk"
          color="blue"
          delay={0.05}
        />
        <StatCard
          icon={Wind}
          label="Wind Speed"
          value={`${currentWeather.windSpeed}km/h`}
          sub={`${currentWeather.windDirection} direction`}
          color="blue"
          delay={0.1}
        />
        <StatCard
          icon={Eye}
          label="UV Index"
          value={currentWeather.uvIndex.toString()}
          sub="High exposure"
          color="amber"
          delay={0.15}
        />
      </div>
      
      {/* Main Weather Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <CurrentWeatherCard />
          <HourlyForecastChart />
          <WeeklyForecastGrid />
        </div>
        
        <div className="space-y-6">
          <WeatherAlertsPanel />
          
          {/* Additional metrics */}
          <div className="grid grid-cols-2 gap-3">
            <Card padding="sm">
              <div className="text-center">
                <Gauge size={20} className="mx-auto mb-1 text-green-500" />
                <div className="text-lg font-bold text-[var(--text-dark)]">{currentWeather.pressure}</div>
                <div className="text-xs text-[var(--text-light)]">Pressure (hPa)</div>
              </div>
            </Card>
            
            <Card padding="sm">
              <div className="text-center">
                <Eye size={20} className="mx-auto mb-1 text-blue-500" />
                <div className="text-lg font-bold text-[var(--text-dark)]">{currentWeather.visibility}</div>
                <div className="text-xs text-[var(--text-light)]">Visibility (km)</div>
              </div>
            </Card>
            
            <Card padding="sm">
              <div className="text-center">
                <Droplets size={20} className="mx-auto mb-1 text-purple-500" />
                <div className="text-lg font-bold text-[var(--text-dark)]">{currentWeather.dewPoint}°</div>
                <div className="text-xs text-[var(--text-light)]">Dew Point</div>
              </div>
            </Card>
            
            <Card padding="sm">
              <div className="text-center">
                <CloudSun size={20} className="mx-auto mb-1 text-amber-500" />
                <div className="text-lg font-bold text-[var(--text-dark)]">{currentWeather.cloudCover}%</div>
                <div className="text-xs text-[var(--text-light)]">Cloud Cover</div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}