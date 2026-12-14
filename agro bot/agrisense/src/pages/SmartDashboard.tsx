import AIInsightsFeed from '../components/AIInsightsFeed';
import { motion } from 'framer-motion';
import {
  Home, CloudRain, Droplets, Leaf, Brain, Activity,
  TrendingUp, AlertTriangle, MapPin, ChevronRight,
  Calendar, Zap, CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const riskColor = (v: number) =>
  v >= 75 ? '#DC2626' : v >= 55 ? '#D97706' : v >= 35 ? '#CA8A04' : '#16A34A';

function QuickStat({ label, value, icon: Icon, color, to }: {
  label: string; value: string; icon: any; color: string; to: string;
}) {
  return (
    <Link to={to}>
      <motion.div whileHover={{ y: -3 }}
        className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm flex items-center gap-3 hover:border-[var(--green-secondary)] transition-all">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
          <div className="text-[10px] text-[var(--text-light)]">{label}</div>
        </div>
        <ChevronRight size={13} className="text-[var(--text-light)] shrink-0" />
      </motion.div>
    </Link>
  );
}

export default function SmartDashboardPage() {
  const { selectedFarm, riskData, farmWeather, alerts, diseaseScans, farms, mlResult } = useApp();
  const unread = alerts.filter(a => !a.read).length;
  const pendingScans = diseaseScans.filter(s => !s.treated).length;
  const daysToHarvest = selectedFarm?.expectedHarvestDate
    ? Math.max(0, Math.round((new Date(selectedFarm.expectedHarvestDate).getTime() - Date.now()) / 86400000))
    : null;

  const todayTasks = [
    { task: 'Check soil moisture levels', done: false, priority: 'high' },
    { task: `Run ${selectedFarm?.irrigationType ?? 'drip'} irrigation`, done: true, priority: 'medium' },
    { task: 'Monitor for pest activity', done: false, priority: 'medium' },
    { task: 'Review AI risk predictions', done: false, priority: 'high' },
    { task: 'Check market prices for ' + (selectedFarm?.crop ?? 'crops'), done: false, priority: 'low' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Home}
        title="Smart Farm Dashboard"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · Today's overview · Risk: ${riskData.overall}%`
          : 'Personalized overview · Today metrics · AI insights · Quick actions'}
        badge="Live Updates"
        gradient="from-[#0f172a] via-[#1e293b] to-[#0f172a]"
      />

      {/* Greeting card */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] p-6">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(255,255,255,0.4) 0%, transparent 60%)',
        }} />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-black text-white mb-1" style={{ fontFamily: 'Manrope' }}>
                Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}! 🌱
              </h2>
              <p className="text-white/70 text-sm max-w-md">
                {selectedFarm
                  ? `${selectedFarm.name} (${selectedFarm.crop}) has ${riskData.overall >= 75 ? 'critical' : riskData.overall >= 55 ? 'high' : 'moderate'} risk today. ${mlResult?.recommendations[0]?.action ?? 'Check AI predictions.'}`
                  : 'Select a farm from My Farms to see personalised insights.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-center px-4 py-3 rounded-xl bg-white/10">
                <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope', color: riskColor(riskData.overall) }}>
                  {riskData.overall}%
                </div>
                <div className="text-[10px] text-white/60">Overall Risk</div>
              </div>
              <div className="text-center px-4 py-3 rounded-xl bg-white/10">
                <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope' }}>
                  {farmWeather.temperature}°C
                </div>
                <div className="text-[10px] text-white/60">{farmWeather.description}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStat label="Farms Monitored"    value={farms.length.toString()}                                        icon={MapPin}        color="#2E7D32"  to="/farms" />
        <QuickStat label="Unread Alerts"      value={unread.toString()}                                              icon={AlertTriangle} color="#DC2626"  to="/alerts" />
        <QuickStat label="Untreated Diseases" value={pendingScans.toString()}                                        icon={Leaf}          color="#D97706"  to="/disease" />
        <QuickStat label="Days to Harvest"    value={daysToHarvest !== null ? `${daysToHarvest}d` : 'Not set'}       icon={Calendar}      color="#7C3AED"  to="/schedule" />
      </div>

      {/* Risk overview + today's weather */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Risk snapshot */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={15} className="text-purple-600" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Risk Snapshot</h3>
            <Link to="/prediction" className="ml-auto text-xs font-semibold text-purple-600 hover:text-purple-800">
              Full Analysis →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Drought',  value: riskData.drought,  color: '#D97706' },
              { label: 'Flood',    value: riskData.flood,    color: '#2563EB' },
              { label: 'Pest',     value: riskData.pest,     color: '#CA8A04' },
              { label: 'Disease',  value: riskData.disease,  color: '#7C3AED' },
            ].map(({ label, value, color }) => (
              <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[var(--text-light)]">{label}</span>
                  <span className="font-bold" style={{ color }}>{value}%</span>
                </div>
                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8 }}
                    className="h-full rounded-full" style={{ background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Today's weather */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <CloudRain size={15} className="text-blue-500" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Today's Weather</h3>
            <Link to="/weather" className="ml-auto text-xs font-semibold text-blue-600 hover:text-blue-800">
              7-Day Forecast →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            {[
              { label: 'Temperature', value: `${farmWeather.temperature}°C`, color: '#DC2626', icon: Activity },
              { label: 'Humidity',    value: `${farmWeather.humidity}%`,     color: '#2563EB', icon: Droplets },
              { label: 'Rainfall',    value: `${farmWeather.rainfall}mm`,    color: '#0891B2', icon: CloudRain },
              { label: 'Wind',        value: `${farmWeather.windSpeed}km/h`, color: '#7C3AED', icon: TrendingUp },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <Icon size={13} style={{ color }} />
                <div>
                  <div className="text-xs font-bold text-[var(--text-dark)]">{value}</div>
                  <div className="text-[9px] text-[var(--text-light)]">{label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {farmWeather.forecast.slice(0, 5).map((day, i) => (
              <div key={i} className="flex-1 min-w-[60px] text-center p-2 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="text-[9px] font-semibold text-[var(--text-dark)]">{day.day}</div>
                <div className="text-sm my-0.5">{day.icon}</div>
                <div className="text-[9px] font-bold text-[var(--text-dark)]">{day.temp}°</div>
                <div className="text-[9px] text-blue-500">{day.rain}mm</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's tasks + alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's tasks */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={15} className="text-[var(--green-primary)]" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Today's Tasks</h3>
            <Link to="/schedule" className="ml-auto text-xs font-semibold text-[var(--green-primary)]">View All →</Link>
          </div>
          <div className="space-y-2">
            {todayTasks.map(({ task, done, priority }, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${done ? 'bg-gray-50' : 'bg-white border border-[var(--border)]'}`}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                  done ? 'border-[var(--green-primary)] bg-[var(--green-primary)]' : 'border-[var(--border)]'
                }`}>
                  {done && <CheckCircle size={11} className="text-white" />}
                </div>
                <span className={`flex-1 text-xs font-medium ${done ? 'line-through text-[var(--text-light)]' : 'text-[var(--text-dark)]'}`}>
                  {task}
                </span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                  priority === 'high' ? 'bg-red-100 text-red-700' :
                  priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                }`}>{priority}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recent alerts */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={15} className="text-amber-600" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Recent Alerts</h3>
            <Link to="/alerts" className="ml-auto text-xs font-semibold text-amber-600">View All →</Link>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 4).map((alert, i) => (
              <Link key={alert.id} to={alert.actionRoute ?? '/alerts'}>
                <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all hover:shadow-sm cursor-pointer ${
                    !alert.read ? 'border-amber-200 bg-amber-50/40' : 'border-[var(--border)] bg-white hover:bg-[var(--bg)]'
                  }`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    alert.type === 'critical' ? 'bg-red-500' :
                    alert.type === 'high' ? 'bg-orange-400' :
                    alert.type === 'medium' ? 'bg-amber-400' : 'bg-green-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[var(--text-dark)] truncate">{alert.title}</div>
                    <div className="text-[10px] text-[var(--text-light)] truncate mt-0.5">{alert.message}</div>
                  </div>
                  <span className="text-[9px] text-[var(--text-light)] shrink-0">{alert.timestamp}</span>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick action links */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap size={15} className="text-amber-500" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Scan Disease',    to: '/disease',     icon: Leaf,          color: '#DC2626' },
            { label: 'AI Prediction',   to: '/prediction',  icon: Brain,         color: '#7C3AED' },
            { label: 'Check Market',    to: '/market',      icon: TrendingUp,    color: '#16A34A' },
            { label: 'Ask AgroBot',     to: '/assistant',   icon: Activity,      color: '#2563EB' },
            { label: 'View Satellite',  to: '/satellite',   icon: MapPin,        color: '#0891B2' },
            { label: 'IoT Sensors',     to: '/iot-dashboard',icon: Activity,     color: '#D97706' },
            { label: 'Generate Report', to: '/reports',     icon: CheckCircle,   color: '#059669' },
            { label: 'Farm Schedule',   to: '/schedule',    icon: Calendar,      color: '#6366F1' },
          ].map(({ label, to, icon: Icon, color }) => (
            <Link key={to} to={to}
              className="flex items-center gap-2.5 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)] transition-all group">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
                <Icon size={15} style={{ color }} />
              </div>
              <span className="text-xs font-semibold text-[var(--text-mid)] group-hover:text-[var(--green-primary)]">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Insights Feed */}
      <AIInsightsFeed maxItems={5} />
    </div>
  );
}
