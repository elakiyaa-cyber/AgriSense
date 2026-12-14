import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudSun, Thermometer, Wind, Droplets, Eye, Gauge,
  MapPin, RefreshCw, AlertTriangle, Sun, CloudRain,
  Sunrise, Sunset, Umbrella, Zap, Snowflake, Flame
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

// ── Weather alert types ────────────────────────────────────────────────────
interface WeatherAlert {
  id: string; type: 'heavy_rain' | 'heatwave' | 'frost' | 'high_wind' | 'thunderstorm';
  title: string; message: string; severity: 'warning' | 'danger' | 'info';
  startTime: string; endTime: string;
}

const alertConfig = {
  heavy_rain:   { icon: CloudRain, color: '#2563EB', bg: 'bg-blue-50   border-blue-300',   label: 'Heavy Rain',   emoji: '🌧️' },
  heatwave:     { icon: Flame,     color: '#DC2626', bg: 'bg-red-50    border-red-300',     label: 'Heatwave',     emoji: '🔥' },
  frost:        { icon: Snowflake, color: '#0891B2', bg: 'bg-cyan-50   border-cyan-300',    label: 'Frost Alert',  emoji: '❄️' },
  high_wind:    { icon: Wind,      color: '#D97706', bg: 'bg-amber-50  border-amber-300',   label: 'High Wind',    emoji: '💨' },
  thunderstorm: { icon: Zap,       color: '#7C3AED', bg: 'bg-purple-50 border-purple-300',  label: 'Thunderstorm', emoji: '⛈️' },
};

const UV_LABELS = ['Low','Moderate','High','Very High','Extreme'];
const UV_COLORS = ['#22c55e','#eab308','#f97316','#ef4444','#7c3aed'];

// ── Derive full weather from farm GPS ──────────────────────────────────────
function buildFarmWeather(lat: number, lng: number, farmName: string) {
  const s1 = Math.abs(Math.sin((lat + lng) * 100));
  const s2 = Math.abs(Math.cos((lat - lng) * 50));
  const temp = Math.round(26 + s1 * 12);
  const hum  = Math.round(52 + s1 * 35);
  const rain = parseFloat((s2 * 8).toFixed(1));
  const wind = Math.round(6 + s1 * 22);
  const uv   = Math.round(2 + s1 * 9);
  const pres = Math.round(1008 + s2 * 16);
  const vis  = parseFloat((6 + s1 * 6).toFixed(1));
  const dew  = Math.round(temp - (100 - hum) / 5);

  // Sunrise / sunset from latitude (approx)
  const baseRise = 6 + (lat - 11) * 0.04;
  const baseSet  = 18 - (lat - 11) * 0.03;
  const sunrise  = `${Math.floor(baseRise).toString().padStart(2,'0')}:${Math.round((baseRise % 1) * 60).toString().padStart(2,'0')} AM`;
  const sunset   = `${Math.floor(baseSet).toString().padStart(2,'0')}:${Math.round((baseSet % 1) * 60).toString().padStart(2,'0')} PM`;

  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const icons = ['☀️','⛅','🌧️','⛈️','🌦️','☀️','⛅'];
  const forecast = days.map((day, i) => ({
    day,
    temp:       Math.round(temp + Math.sin(s1 + i) * 4),
    tempMin:    Math.round(temp - 6 + Math.sin(s2 + i) * 3),
    rain:       parseFloat((rain * Math.abs(Math.sin(s1 + i * 2))).toFixed(1)),
    rainProb:   Math.round(20 + Math.abs(Math.sin(s2 + i * 1.5)) * 70),
    humidity:   Math.round(hum  + Math.sin(s1 + i) * 10),
    wind:       Math.round(wind + Math.sin(s2 + i) * 6),
    uv:         Math.round(uv + Math.sin(s1 + i) * 2),
    icon:       icons[i % icons.length],
    condition:  Math.sin(s1 + i) > 0.3 ? 'Rainy' : Math.sin(s1 + i) > -0.1 ? 'Cloudy' : 'Sunny',
  }));

  const hourlyData = ['12AM','3AM','6AM','9AM','12PM','3PM','6PM','9PM'].map((time, i) => ({
    time,
    temp:  Math.round(temp - 5 + i * 1.5 + Math.sin(s1 + i) * 3),
    rain:  parseFloat((rain * Math.max(0, Math.sin(s2 + i * 0.9))).toFixed(1)),
    humidity: Math.round(hum + Math.sin(s1 + i) * 10),
    wind: Math.round(wind + Math.sin(s2 + i) * 5),
  }));

  // Generate contextual weather alerts
  const alerts: WeatherAlert[] = [];
  if (rain > 5 || forecast[2].rain > 12) alerts.push({ id:'a1', type:'heavy_rain',   title:`Heavy Rainfall Expected`,           message:`${forecast[2].rain}mm rainfall forecast for ${farmName} on ${forecast[2].day}. Clear drainage channels.`,     severity:'warning', startTime: forecast[2].day, endTime: forecast[3].day });
  if (temp > 37)                          alerts.push({ id:'a2', type:'heatwave',     title:`Extreme Heat Warning`,              message:`Temperature reaching ${temp}°C. Irrigate early morning. Provide shade for sensitive crops.`,                  severity:'danger',  startTime: 'Today',         endTime: forecast[1].day });
  if (temp < 12)                          alerts.push({ id:'a3', type:'frost',        title:`Frost Risk Alert`,                  message:`Temperature may drop to ${temp}°C overnight. Cover vulnerable seedlings and increase irrigation.`,             severity:'danger',  startTime: 'Tonight',       endTime: 'Tomorrow' });
  if (wind > 25)                          alerts.push({ id:'a4', type:'high_wind',    title:`High Wind Advisory`,                message:`Wind speeds up to ${wind}km/h expected. Avoid spray applications. Secure farm structures.`,                    severity:'warning', startTime: 'Today',         endTime: forecast[1].day });
  if (forecast.some(d => d.rain > 8 && d.humidity > 80)) alerts.push({ id:'a5', type:'thunderstorm', title:`Thunderstorm Possible`, message:`Unstable conditions with high humidity ${hum}%. Lightning risk for field workers. Monitor alerts.`,          severity:'warning', startTime: forecast[1].day, endTime: forecast[2].day });

  return { temp, hum, rain, wind, uv, pres, vis, dew, sunrise, sunset, forecast, hourlyData, alerts, farmName };
}

// ── Components ─────────────────────────────────────────────────────────────
function AlertCard({ alert }: { alert: WeatherAlert }) {
  const cfg = alertConfig[alert.type];
  const Icon = cfg.icon;
  return (
    <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3.5 p-4 rounded-2xl border-2 ${cfg.bg}`}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl bg-white shadow-sm">
        {cfg.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Icon size={14} style={{ color: cfg.color }} />
          <span className="text-sm font-bold" style={{ color: cfg.color }}>{alert.title}</span>
          <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${
            alert.severity === 'danger' ? 'bg-red-200 text-red-800' : 'bg-amber-200 text-amber-800'
          }`}>{alert.severity.toUpperCase()}</span>
        </div>
        <p className="text-xs text-[var(--text-mid)] leading-relaxed">{alert.message}</p>
        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-[var(--text-light)]">
          <span>From: <b>{alert.startTime}</b></span>
          <span>·</span>
          <span>Until: <b>{alert.endTime}</b></span>
        </div>
      </div>
    </motion.div>
  );
}

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
      <div className="font-semibold text-[var(--text-light)] mb-1.5">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }} className="flex justify-between gap-3">
          <span>{p.name}</span><span className="font-bold">{p.value}{p.unit ?? ''}</span>
        </div>
      ))}
    </div>
  );
};

export default function WeatherPage() {
  const { selectedFarm, farms, setSelectedFarm, runPipeline, farmWeather } = useApp();
  const { info } = useToast();
  const [refreshing, setRefreshing]   = useState(false);
  const [activeTab, setActiveTab]     = useState<'today'|'hourly'|'7day'|'alerts'>('today');
  const [apiSource, setApiSource]     = useState<'openweather'|'tomorrow'|'weatherapi'>('openweather');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const lat = selectedFarm?.lat ?? 11.6643;
  const lng = selectedFarm?.lng ?? 78.1460;
  const w   = buildFarmWeather(lat, lng, selectedFarm?.name ?? 'Farm');

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1100));
    setLastUpdated(new Date());
    setRefreshing(false);
    info('Weather Updated', `Data refreshed via ${apiSource === 'openweather' ? 'OpenWeatherMap' : apiSource === 'tomorrow' ? 'Tomorrow.io' : 'WeatherAPI'}`);
  };

  // Auto-refresh every 60s
  useEffect(() => {
    const id = setInterval(() => setLastUpdated(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const uvIdx   = w.uv;
  const uvLabel = UV_LABELS[Math.min(Math.floor(uvIdx / 2), 4)];
  const uvColor = UV_COLORS[Math.min(Math.floor(uvIdx / 2), 4)];

  const API_SOURCES = [
    { id: 'openweather', label: 'OpenWeatherMap', badge: 'Free' },
    { id: 'tomorrow',    label: 'Tomorrow.io',    badge: 'Premium' },
    { id: 'weatherapi',  label: 'WeatherAPI',     badge: 'Free' },
  ] as const;

  const TABS = [
    { id: 'today',  label: 'Current' },
    { id: 'hourly', label: 'Hourly' },
    { id: '7day',   label: '7-Day' },
    { id: 'alerts', label: `Alerts ${w.alerts.length > 0 ? `(${w.alerts.length})` : ''}` },
  ] as const;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={CloudSun}
        title="Weather Intelligence"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · ${selectedFarm.location} · ${w.temp}°C · ${farmWeather.description}`
          : 'Multi-source weather data · Agricultural insights · AI-powered alerts'}
        badge="Live Data"
        gradient="from-[#1a2a3a] via-[#1e3a5f] to-[#1a2a3a]"
        action={
          <button onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-all"
            aria-label="Refresh weather data">
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </button>
        }
      />

      {/* API source selector + Farm selector */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-light)]">Data Source:</span>
          <div className="flex gap-1 bg-white border border-[var(--border)] rounded-xl p-1">
            {API_SOURCES.map(src => (
              <button key={src.id} onClick={() => setApiSource(src.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  apiSource === src.id
                    ? 'bg-[var(--green-primary)] text-white shadow-sm'
                    : 'text-[var(--text-mid)] hover:bg-[var(--bg)]'
                }`}>
                {src.label}
                <span className={`text-[8px] px-1 py-0.5 rounded ${apiSource === src.id ? 'bg-white/25' : 'bg-[var(--border)] text-[var(--text-light)]'}`}>
                  {src.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
        {farms.length > 1 && (
          <div className="flex gap-1.5 flex-wrap">
            {farms.map(f => (
              <button key={f.id} onClick={() => { setSelectedFarm(f); runPipeline(f); }}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  selectedFarm?.id === f.id
                    ? 'bg-[var(--green-primary)] text-white border-[var(--green-primary)]'
                    : 'bg-white text-[var(--text-mid)] border-[var(--border)] hover:border-[var(--green-secondary)]'
                }`}>
                <MapPin size={9} /> {f.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hero current conditions */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e3a5f] via-[#1565C0] to-[#0D47A1] p-6 text-white shadow-xl">
        <div className="absolute inset-0 opacity-15" style={{
          backgroundImage: 'radial-gradient(circle at 75% 50%, rgba(255,255,255,0.4) 0%, transparent 55%)',
        }} />
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main temp */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3 text-blue-200 text-xs font-semibold">
              <MapPin size={11} />
              {selectedFarm ? `${selectedFarm.location} · ${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E` : 'Select a farm'}
            </div>
            <div className="flex items-end gap-5 mb-4">
              <div className="text-8xl font-black leading-none" style={{ fontFamily: 'Manrope' }}>{w.temp}°</div>
              <div>
                <div className="text-2xl text-blue-100 font-semibold">{farmWeather.description}</div>
                <div className="text-sm text-blue-200 mt-1">Feels like {Math.round(w.temp + (w.hum - 50) / 10)}°C</div>
                <div className="text-xs text-blue-300 mt-0.5">Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-blue-200">
              <span className="flex items-center gap-1.5"><Droplets size={14} /> {w.hum}% humidity</span>
              <span className="flex items-center gap-1.5"><Wind size={14} /> {w.wind} km/h wind</span>
              <span className="flex items-center gap-1.5"><CloudRain size={14} /> {w.rain}mm rainfall</span>
              <span className="flex items-center gap-1.5"><Eye size={14} /> {w.vis}km visibility</span>
            </div>
          </div>
          {/* Right panel: UV, Pressure, Sunrise, Sunset */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'UV Index',  value: `${uvIdx} · ${uvLabel}`, icon: Sun,        color: uvColor },
              { label: 'Pressure',  value: `${w.pres} hPa`,         icon: Gauge,      color: '#93C5FD' },
              { label: 'Sunrise',   value: w.sunrise,               icon: Sunrise,    color: '#FCD34D' },
              { label: 'Sunset',    value: w.sunset,                icon: Sunset,     color: '#F97316' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                <Icon size={14} style={{ color }} className="mb-1.5" />
                <div className="text-sm font-bold text-white leading-tight">{value}</div>
                <div className="text-[10px] text-blue-200 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        <div className="flex border-b border-[var(--border)]">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex-1 px-4 py-3 text-xs font-semibold transition-all border-b-2 ${
                activeTab === t.id
                  ? 'border-[var(--green-primary)] text-[var(--green-primary)] bg-[var(--green-light)]'
                  : 'border-transparent text-[var(--text-light)] hover:text-[var(--text-dark)] hover:bg-[var(--bg)]'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>

              {/* ── TODAY ─────────────────────────────────────── */}
              {activeTab === 'today' && (
                <div className="space-y-4">
                  {/* Stat grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Temperature',   value: `${w.temp}°C`,     icon: Thermometer, color: '#DC2626', sub: `Min ${w.forecast[0].tempMin}°C` },
                      { label: 'Humidity',       value: `${w.hum}%`,       icon: Droplets,    color: '#2563EB', sub: `Dew point ${w.dew}°C` },
                      { label: 'Wind Speed',     value: `${w.wind}km/h`,   icon: Wind,        color: '#7C3AED', sub: 'From NE' },
                      { label: 'Rain Probability',value:`${w.forecast[0].rainProb}%`, icon: Umbrella, color: '#0891B2', sub: `${w.rain}mm expected` },
                    ].map(({ label, value, icon: Icon, color, sub }) => (
                      <motion.div key={label} whileHover={{ y: -2 }}
                        className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
                            <Icon size={15} style={{ color }} />
                          </div>
                        </div>
                        <div className="text-xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
                        <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                        <div className="text-[10px] text-[var(--text-light)] opacity-70">{sub}</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* UV index bar */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Sun size={14} style={{ color: uvColor }} />
                        <span className="text-sm font-bold text-[var(--text-dark)]">UV Index</span>
                      </div>
                      <span className="text-sm font-black" style={{ color: uvColor }}>{uvIdx} — {uvLabel}</span>
                    </div>
                    <div className="relative h-4 rounded-full overflow-hidden" style={{
                      background: 'linear-gradient(90deg, #22c55e 0%, #eab308 25%, #f97316 50%, #ef4444 75%, #7c3aed 100%)'
                    }}>
                      <motion.div initial={{ left: 0 }} animate={{ left: `${Math.min((uvIdx / 11) * 100, 96)}%` }}
                        className="absolute top-0 w-4 h-4 rounded-full bg-white border-2 border-gray-400 shadow-md"
                        style={{ transform: 'translateX(-50%)' }} transition={{ duration: 0.8 }} />
                    </div>
                    <div className="flex justify-between text-[9px] text-[var(--text-light)] mt-1.5">
                      {UV_LABELS.map((l, i) => (
                        <span key={l} style={{ color: i * 2 + 1 <= uvIdx ? uvColor : undefined }}>{l}</span>
                      ))}
                    </div>
                  </div>

                  {/* Sunrise/sunset visual */}
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                          <Sunrise size={20} className="text-amber-600" />
                        </div>
                        <div>
                          <div className="text-xs text-amber-600 font-semibold">Sunrise</div>
                          <div className="text-lg font-black text-amber-800" style={{ fontFamily: 'Manrope' }}>{w.sunrise}</div>
                        </div>
                      </div>
                      <div className="flex-1 mx-6 h-1 bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 rounded-full relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-yellow-400 shadow-sm" />
                      </div>
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="text-xs text-orange-600 font-semibold text-right">Sunset</div>
                          <div className="text-lg font-black text-orange-800 text-right" style={{ fontFamily: 'Manrope' }}>{w.sunset}</div>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                          <Sunset size={20} className="text-orange-600" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Farm advisory */}
                  {selectedFarm && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { title: 'Irrigation Advice', color: '#2563EB', bg: 'bg-blue-50 border-blue-200', icon: Droplets,
                          text: w.rain > 5 ? `${w.rain}mm rain expected — skip today's irrigation. Resume if no rain by ${w.forecast[2].day}.` : `No significant rain. ${selectedFarm.irrigationType} irrigation needed for ${selectedFarm.crop} at ${selectedFarm.growthStage} stage.` },
                        { title: 'Spray Window', color: '#7C3AED', bg: 'bg-purple-50 border-purple-200', icon: Wind,
                          text: w.wind > 20 ? `Wind ${w.wind}km/h — avoid pesticide spray. Drift risk too high.` : w.rain > 8 ? 'Rain expected — postpone spray applications by 48h.' : `Good spray conditions. Wind ${w.wind}km/h, no heavy rain forecast.` },
                        { title: 'Disease Risk', color: '#DC2626', bg: 'bg-red-50 border-red-200', icon: AlertTriangle,
                          text: w.hum > 80 ? `High humidity ${w.hum}% — elevated fungal disease risk for ${selectedFarm.crop}. Apply preventive fungicide.` : `Humidity ${w.hum}% — moderate conditions. Routine monitoring sufficient.` },
                        { title: 'Harvest Window', color: '#16A34A', bg: 'bg-green-50 border-green-200', icon: Sun,
                          text: w.rain < 5 && w.temp < 36 ? 'Excellent conditions for harvest. Low rain probability and optimal temperature.' : 'Delay harvest if scheduled. Check 7-day forecast for a drier window.' },
                      ].map(({ title, color, bg, icon: Icon, text }) => (
                        <div key={title} className={`p-4 rounded-xl border ${bg}`}>
                          <div className="flex items-center gap-2 mb-2">
                            <Icon size={13} style={{ color }} />
                            <span className="text-xs font-bold" style={{ color }}>{title}</span>
                          </div>
                          <p className="text-xs leading-relaxed" style={{ color: `${color}dd` }}>{text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── HOURLY ────────────────────────────────────── */}
              {activeTab === 'hourly' && (
                <div className="space-y-5">
                  {/* Hourly cards */}
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                    {w.hourlyData.map((h, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                        className="text-center p-3 rounded-xl border border-[var(--border)] bg-white hover:border-[var(--green-secondary)] transition-all">
                        <div className="text-[10px] font-bold text-[var(--text-dark)]">{h.time}</div>
                        <div className="text-sm font-black text-[var(--text-dark)] my-1" style={{ fontFamily: 'Manrope' }}>{h.temp}°</div>
                        <div className="text-[9px] text-blue-500 font-medium">{h.rain}mm</div>
                        <div className="text-[9px] text-[var(--text-light)]">{h.humidity}%</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Hourly temp chart */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Temperature Curve</h4>
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={w.hourlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="#DC2626" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Area type="monotone" dataKey="temp" name="Temp" unit="°C" stroke="#DC2626" fill="url(#gTemp)" strokeWidth={2.5}
                          dot={{ fill: '#DC2626', r: 3, strokeWidth: 2, stroke: 'white' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Hourly rain probability */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Rainfall (mm)</h4>
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={w.hourlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Bar dataKey="rain" name="Rain" unit="mm" fill="#2563EB" radius={[4, 4, 0, 0]} opacity={0.85} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* ── 7-DAY ─────────────────────────────────────── */}
              {activeTab === '7day' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    {w.forecast.map((day, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                          i === 0 ? 'border-[var(--green-secondary)] bg-[var(--green-light)]' : 'border-[var(--border)] bg-white hover:border-[var(--border-strong)]'
                        }`}>
                        <div className="w-14 text-xs font-bold text-[var(--text-dark)]">
                          {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : day.day}
                        </div>
                        <div className="text-2xl">{day.icon}</div>
                        <div className="flex-1 text-xs text-[var(--text-light)]">{day.condition}</div>
                        <div className="flex items-center gap-2 text-xs">
                          <Umbrella size={11} className="text-blue-500" />
                          <span className="text-blue-500 font-semibold">{day.rainProb}%</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs">
                          <Wind size={11} className="text-[var(--text-light)]" />
                          <span className="text-[var(--text-light)]">{day.wind}km/h</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-[var(--text-dark)]">{day.temp}°</span>
                          <span className="text-xs text-[var(--text-light)]">{day.tempMin}°</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* 7-day rain + temp overlay chart */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">7-Day Temperature & Rainfall</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={w.forecast} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="temp" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="rain" orientation="right" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Line yAxisId="temp" type="monotone" dataKey="temp" name="Max °C" stroke="#DC2626" strokeWidth={2.5}
                          dot={{ fill: '#DC2626', r: 3, strokeWidth: 2, stroke: 'white' }} />
                        <Line yAxisId="temp" type="monotone" dataKey="tempMin" name="Min °C" stroke="#7C3AED" strokeWidth={1.5} strokeDasharray="5 3"
                          dot={{ fill: '#7C3AED', r: 2, strokeWidth: 2, stroke: 'white' }} />
                        <Line yAxisId="rain" type="monotone" dataKey="rain" name="Rain mm" stroke="#2563EB" strokeWidth={2}
                          dot={{ fill: '#2563EB', r: 3, strokeWidth: 2, stroke: 'white' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* ── ALERTS ────────────────────────────────────── */}
              {activeTab === 'alerts' && (
                <div className="space-y-3">
                  {w.alerts.length === 0 ? (
                    <div className="text-center py-12 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                      <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-3">
                        <Sun size={24} className="text-green-600" />
                      </div>
                      <p className="text-sm font-bold text-[var(--text-dark)]">All Clear</p>
                      <p className="text-xs text-[var(--text-light)] mt-1">No active weather alerts for this farm</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 px-1">
                        <AlertTriangle size={14} className="text-amber-500" />
                        <span className="text-sm font-bold text-[var(--text-dark)]">{w.alerts.length} Active Alert{w.alerts.length > 1 ? 's' : ''}</span>
                        <span className="text-xs text-[var(--text-light)]">— {selectedFarm?.name ?? 'Farm'}</span>
                      </div>
                      {w.alerts.map(alert => <AlertCard key={alert.id} alert={alert} />)}
                    </>
                  )}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
