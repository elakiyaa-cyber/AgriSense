import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Line
} from 'recharts';
import {
  RefreshCw, Droplets, Thermometer, Wind, TrendingUp,
  AlertTriangle, Cpu, Zap, MapPin, Leaf, ArrowUpRight,
  ArrowDownRight, Activity, ChevronRight, Satellite
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import RecommendationCard from '../components/RecommendationCard';
import { PipelineLoader } from '../components/PipelineStatus';
import SensorDashboard from '../components/SensorDashboard';
import IndiaRiskMap from '../components/IndiaRiskMap';
import { useApp } from '../context/AppContext';
import { riskTrendData, soilMoistureData } from '../utils/demoData';
import { Link } from 'react-router-dom';

// ── helpers ────────────────────────────────────────────────────
const rl = (v: number): 'low' | 'moderate' | 'high' | 'critical' =>
  v >= 75 ? 'critical' : v >= 55 ? 'high' : v >= 35 ? 'moderate' : 'low';

const riskColor = (v: number) =>
  v >= 75 ? '#DC2626' : v >= 55 ? '#D97706' : v >= 35 ? '#CA8A04' : '#16A34A';

const riskBg = (v: number) =>
  v >= 75 ? 'from-red-500/10 to-red-500/0 border-red-200'
  : v >= 55 ? 'from-orange-400/10 to-orange-400/0 border-orange-200'
  : v >= 35 ? 'from-amber-400/10 to-amber-400/0 border-amber-200'
  : 'from-green-500/10 to-green-500/0 border-green-200';

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
      <div className="text-[var(--text-light)] mb-2 font-semibold">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4" style={{ color: p.color }}>
          <span>{p.name}</span><span className="font-bold">{p.value}%</span>
        </div>
      ))}
    </div>
  );
};

// ── Animated number counter ─────────────────────────────────────
function AnimNum({ value, suffix = '' }: { value: number; suffix?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {value}{suffix}
    </motion.span>
  );
}

// ── Big risk score card ─────────────────────────────────────────
function RiskScoreCard({ label, value, color, icon, delay }: {
  label: string; value: number; color: string; icon: string; delay: number;
}) {
  const level = rl(value);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -5, scale: 1.02 }}
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-b ${riskBg(value)} p-4 cursor-pointer`}
    >
      {/* Glow blob */}
      <div
        className="absolute -top-4 -right-4 w-20 h-20 rounded-full blur-2xl opacity-30"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between mb-3">
        <div className="text-xl">{icon}</div>
        <RiskBadge level={level} size="sm" pulse={value >= 65} />
      </div>

      {/* Ring meter */}
      <div className="flex items-center gap-3">
        <svg width={70} height={70} className="-rotate-90 shrink-0">
          <circle cx={35} cy={35} r={r} fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth={6} />
          <motion.circle
            cx={35} cy={35} r={r}
            fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: delay + 0.2 }}
          />
        </svg>
        <div>
          <div className="text-3xl font-black leading-none" style={{ fontFamily: 'Manrope', color }}>
            <AnimNum value={value} suffix="%" />
          </div>
          <div className="text-xs font-semibold text-[var(--text-mid)] mt-1">{label}</div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Weather stat pill ───────────────────────────────────────────
function WeatherPill({ icon, label, value, trend, color }: {
  icon: any; label: string; value: string; trend?: 'up' | 'down'; color: string;
}) {
  const Icon = icon;
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[var(--border)] shadow-sm"
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${color}15` }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div>
        <div className="text-[10px] text-[var(--text-light)] font-medium">{label}</div>
        <div className="text-sm font-bold text-[var(--text-dark)] flex items-center gap-1">
          {value}
          {trend === 'up' && <ArrowUpRight size={11} className="text-red-500" />}
          {trend === 'down' && <ArrowDownRight size={11} className="text-green-500" />}
        </div>
      </div>
    </motion.div>
  );
}

// ── Timeline row ────────────────────────────────────────────────
function TimelineRow({ day, i }: { day: any; i: number }) {
  const color = riskColor(day.riskScore);
  const icons: Record<string, string> = {
    drought: '🌵', flood: '🌊', pest: '🐛', disease: '🍂', weather: '⛈️', market: '📈',
  };
  const icon = icons[day.dominantRisk?.toLowerCase()] ?? '⚠️';

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 + i * 0.07 }}
      className="group flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[var(--bg)] transition-all cursor-default"
    >
      {/* Day column */}
      <div className="w-16 shrink-0">
        <div className="text-xs font-bold text-[var(--text-dark)]">{day.day}</div>
        <div className="text-[10px] text-[var(--text-light)]">{day.date}</div>
      </div>

      {/* Icon */}
      <div className="text-base shrink-0">{icon}</div>

      {/* Bar */}
      <div className="flex-1 h-2.5 bg-[var(--border)] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${day.riskScore}%` }}
          transition={{ delay: 0.4 + i * 0.07, duration: 0.6 }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}cc, ${color})` }}
        />
      </div>

      {/* Score */}
      <span className="w-10 text-xs font-black text-right shrink-0" style={{ color }}>
        {day.riskScore}%
      </span>

      {/* Badge */}
      <RiskBadge level={day.riskLevel} size="sm" />

      {/* Risk name */}
      <span className="text-[10px] text-[var(--text-light)] w-20 shrink-0 hidden lg:block truncate">
        {day.dominantRisk}
      </span>
    </motion.div>
  );
}

// ── Main Dashboard ──────────────────────────────────────────────
export default function Dashboard() {
  const { riskData, selectedFarm, demoMode, mlResult, mlLoading,
          runPipeline, lastRunAt, pipelineRunCount, weather,
          farms, setSelectedFarm } = useApp();

  const timeline = mlResult?.timeline ?? [];
  const topRecs  = mlResult?.recommendations.slice(0, 2) ?? [];
  const topExp   = mlResult?.explanations.find(e => e.riskType === mlResult?.fusion?.dominantRisk);
  const fusion   = mlResult?.fusion;

  const riskCards = [
    { key: 'overall' as const, label: 'Overall Risk', color: '#DC2626', icon: '⚠️' },
    { key: 'drought' as const, label: 'Drought',       color: '#D97706', icon: '🌵' },
    { key: 'flood'   as const, label: 'Flood',         color: '#2563EB', icon: '🌊' },
    { key: 'pest'    as const, label: 'Pest',          color: '#CA8A04', icon: '🐛' },
    { key: 'disease' as const, label: 'Disease',       color: '#7C3AED', icon: '🍂' },
    { key: 'market'  as const, label: 'Market',        color: '#16A34A', icon: '📈' },
  ];

  return (
    <div className="space-y-6 pb-8">

      {/* ── Hero header ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1A3A1A] p-6 shadow-lg"
      >
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
        />
        {/* Leaf watermark */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-10">
          <Leaf size={96} className="text-white" />
        </div>

        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-300 text-xs font-semibold uppercase tracking-wider">Live · ML Pipeline Active</span>
            </div>
            <h1 className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Manrope' }}>
              {selectedFarm ? selectedFarm.name : 'Farm'} Dashboard
            </h1>
            <p className="text-white/80 text-sm flex items-center gap-1.5">
              <MapPin size={12} />
              {selectedFarm
                ? `${selectedFarm.crop} · ${selectedFarm.growthStage} · ${selectedFarm.location}`
                : 'Select a farm to start monitoring'}
              {lastRunAt && (
                <span className="ml-2 text-white/50">
                  · Updated {lastRunAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {demoMode && (
              <span className="px-3 py-1.5 rounded-xl bg-white/15 text-white text-xs font-bold">
                DEMO · Run #{pipelineRunCount}
              </span>
            )}
            <PipelineLoader loading={mlLoading} />
            {fusion && (
              <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-center">
                <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope' }}>
                  {fusion.overallRisk}%
                </div>
                <div className="text-[10px] text-white/70 capitalize">
                  {fusion.dominantRisk} dominant
                </div>
              </div>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => selectedFarm && runPipeline(selectedFarm)}
              disabled={mlLoading}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white disabled:opacity-40 transition-all"
            >
              <RefreshCw size={16} className={mlLoading ? 'animate-spin' : ''} />
            </motion.button>
          </div>
        </div>

        {/* Quick nav to pages */}
        <div className="relative flex gap-2 mt-4 flex-wrap items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {[
              { to: '/prediction', icon: Cpu, label: 'AI Prediction' },
              { to: '/satellite',  icon: Satellite, label: 'Satellite' },
              { to: '/weather',    icon: Wind, label: 'Weather' },
              { to: '/market',     icon: TrendingUp, label: 'Market' },
              { to: '/disease',    icon: Leaf, label: 'Disease' },
              { to: '/reports',    icon: Activity, label: 'Reports' },
            ].map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-medium transition-all">
                <Icon size={11} /> {label}
                <ChevronRight size={10} className="opacity-60" />
              </Link>
            ))}
          </div>
          {/* Farm quick-switcher */}
          {farms.length > 1 && (
            <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1">
              {farms.slice(0, 4).map(f => (
                <button key={f.id} onClick={() => { setSelectedFarm(f); runPipeline(f); }}
                  title={f.name}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    selectedFarm?.id === f.id ? 'bg-white text-[var(--green-primary)]' : 'text-white/60 hover:text-white hover:bg-white/15'
                  }`}>
                  {f.name.split(' ')[0]}
                </button>
              ))}
              {farms.length > 4 && (
                <Link to="/farms" className="px-2 py-1 rounded-lg text-[10px] font-bold text-white/60 hover:text-white hover:bg-white/15">
                  +{farms.length - 4}
                </Link>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Weather pills row ────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <WeatherPill icon={Thermometer} label="Temperature" value={`${weather.temperature}°C`} trend="up"    color="#DC2626" />
        <WeatherPill icon={Droplets}    label="Humidity"    value={`${weather.humidity}%`}      trend="up"    color="#2563EB" />
        <WeatherPill icon={Wind}        label="Wind Speed"  value={`${weather.windSpeed}km/h`}               color="#7C3AED" />
        <WeatherPill icon={TrendingUp}  label="Paddy Price" value="₹2,180 ↑8%"                 trend="up"    color="#16A34A" />
      </div>

      {/* ── 6 Risk Score Cards ───────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {riskCards.map(({ key, label, color, icon }, i) => (
          <RiskScoreCard
            key={key}
            label={label}
            value={riskData[key]}
            color={color}
            icon={icon}
            delay={i * 0.07}
          />
        ))}
      </div>

      {/* ── Charts ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Risk trend */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl border border-[var(--border)] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-dark)]">Risk Trend — 7 Days</h3>
              <p className="text-xs text-[var(--text-light)]">Multi-risk historical pattern</p>
            </div>
            <div className="flex gap-3">
              {[['Drought','#DC2626'],['Flood','#2563EB'],['Pest','#CA8A04'],['Disease','#7C3AED']].map(([n,c])=>(
                <div key={n} className="flex items-center gap-1 text-[10px] text-[var(--text-light)]">
                  <div className="w-2 h-2 rounded-full" style={{ background: c }} />{n}
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={riskTrendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                {[['drought','#DC2626'],['flood','#2563EB'],['pest','#CA8A04'],['disease','#7C3AED']].map(([k,c])=>(
                  <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={c} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={c} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
              <XAxis dataKey="date" tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} domain={[0,100]} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="drought" name="Drought" stroke="#DC2626" fill="url(#g-drought)" strokeWidth={2} />
              <Area type="monotone" dataKey="flood"   name="Flood"   stroke="#2563EB" fill="url(#g-flood)"   strokeWidth={2} />
              <Area type="monotone" dataKey="pest"    name="Pest"    stroke="#CA8A04" fill="url(#g-pest)"    strokeWidth={2} />
              <Area type="monotone" dataKey="disease" name="Disease" stroke="#7C3AED" fill="url(#g-disease)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Soil moisture */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-[var(--border)] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-dark)]">Soil Moisture Today</h3>
              <p className="text-xs text-[var(--text-light)]">Critical threshold: 40%</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-semibold text-red-600">42% — Critical</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={soilMoistureData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="g-moist" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#16A34A" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
              <XAxis dataKey="time" tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} domain={[0,100]} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey={()=>40} name="Critical" stroke="#DC2626" strokeDasharray="5 3" strokeWidth={1.5} dot={false} />
              <Area type="monotone" dataKey="moisture" name="Moisture" stroke="#16A34A" fill="url(#g-moist)" strokeWidth={2.5} dot={{ fill:'#16A34A', r:4, strokeWidth:2, stroke:'white' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Timeline + XAI + Recs ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* 7-day timeline — premium style */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden"
          >
            {/* Card header with gradient accent */}
            <div className="px-5 py-4 border-b border-[var(--border)] bg-gradient-to-r from-[var(--green-light)] to-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-dark)]">7-Day Risk Timeline</h3>
                <p className="text-xs text-[var(--text-light)]">
                  {mlResult ? '🤖 AI-generated forecast' : 'Run pipeline for AI forecast'} · {selectedFarm?.name}
                </p>
              </div>
              {mlResult && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--green-primary)] text-white text-[10px] font-bold">
                  <Zap size={10} /> ML Active
                </span>
              )}
            </div>

            <div className="p-2">
              {timeline.length > 0
                ? timeline.map((day, i) => <TimelineRow key={i} day={day} i={i} />)
                : (
                  <div className="text-center py-10">
                    <Activity size={28} className="mx-auto mb-2 text-[var(--border-strong)]" />
                    <p className="text-sm text-[var(--text-light)]">
                      {mlLoading ? 'Generating AI forecast…' : 'Run pipeline to generate 7-day forecast'}
                    </p>
                  </div>
                )}
            </div>
          </motion.div>
        </div>

        {/* Right column */}
        <div className="space-y-4">

          {/* XAI insight card */}
          {topExp && (
            <motion.div
              initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="rounded-2xl overflow-hidden border border-[var(--green-secondary)]/30 shadow-sm"
            >
              <div className="px-4 py-3 bg-gradient-to-r from-[var(--green-primary)] to-[#1B5E20]">
                <div className="flex items-center gap-2 text-green-200 text-[10px] font-semibold mb-0.5">
                  <Cpu size={10} /> EXPLAINABLE AI
                </div>
                <div className="text-sm font-bold text-white capitalize">
                  Why {fusion?.dominantRisk} is dominant
                </div>
              </div>
              <div className="bg-white p-4 space-y-2.5">
                {topExp.xaiPanel.topFeatures.slice(0, 3).map((f, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[var(--text-mid)] font-medium">{f.label}</span>
                      <span className="font-bold text-[var(--green-primary)]">{f.importance}%</span>
                    </div>
                    <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${f.importance}%` }}
                        transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                        className="h-full rounded-full bg-gradient-to-r from-[var(--green-primary)] to-[var(--green-secondary)]"
                      />
                    </div>
                  </div>
                ))}
                <p className="text-[10px] text-[var(--text-light)] pt-1 border-t border-[var(--border)]">
                  Confidence: {topExp.xaiPanel.confidence}% · {topExp.xaiPanel.modelUsed}
                </p>
              </div>
            </motion.div>
          )}

          {/* Recommendations */}
          {topRecs.map((rec, i) => (
            <RecommendationCard key={rec.id} rec={rec} index={i} />
          ))}

          {!mlResult && !mlLoading && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="rounded-2xl border border-amber-200 bg-amber-50 p-4"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle size={15} className="text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[var(--text-dark)] mb-1">Pipeline not run yet</div>
                  <p className="text-xs text-[var(--text-mid)] leading-relaxed">Click ↻ to run the AI pipeline and get live predictions.</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Model confidence summary */}
          {mlResult && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm"
            >
              <div className="text-xs font-bold text-[var(--text-dark)] mb-3 flex items-center gap-1.5">
                <Activity size={12} className="text-[var(--green-primary)]" /> Model Confidence
              </div>
              <div className="grid grid-cols-3 gap-2">
                {mlResult.models.map(m => {
                  const c = riskColor(m.probability);
                  return (
                    <div key={m.riskType} className="text-center p-2 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                      <div className="text-sm font-black" style={{ color: c }}>{m.confidence}%</div>
                      <div className="text-[9px] text-[var(--text-light)] capitalize mt-0.5">{m.riskType}</div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* ── Sensor + Map ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <SensorDashboard />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <IndiaRiskMap />
        </motion.div>
      </div>

    </div>
  );
}
