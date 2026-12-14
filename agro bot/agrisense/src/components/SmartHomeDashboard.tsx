/**
 * Smart Home Dashboard
 * Personalized overview with today's key metrics and AI insights
 */
import { motion } from 'framer-motion';
import {
  Home, CloudRain, Droplets, Calendar,
  TrendingUp, AlertTriangle, Zap, Clock, CheckCircle,
  Target, Bell, Sprout, Activity
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, Line
} from 'recharts';
import Card, { StatCard } from './Card';
import { Link } from 'react-router-dom';

// ── Mock Data ──────────────────────────────────────────────────────────────

const todaysOverview = {
  weather: {
    temperature: 32,
    humidity: 68,
    rainfall: 2.3,
    rainProbability: 75,
    condition: 'Partly Cloudy'
  },
  farmHealth: {
    score: 85,
    status: 'Excellent',
    trend: 'up',
    change: 8
  },
  soilMoisture: {
    current: 42,
    threshold: 45,
    status: 'warning',
    trend: 'down'
  },
  activeCrop: {
    name: 'Paddy',
    stage: 'Flowering',
    daysToHarvest: 45,
    health: 'Good'
  },
  nextIrrigation: {
    scheduled: '2024-03-28 06:00',
    waterNeeded: 28.5,
    duration: '2 hours'
  }
};

const recentAlerts = [
  {
    id: 1,
    type: 'weather',
    severity: 'warning',
    title: 'Heavy Rain Expected',
    message: 'Rainfall 25mm forecast for tomorrow. Delay fertilizer application.',
    time: '2 hours ago',
    icon: CloudRain,
    color: '#2563EB'
  },
  {
    id: 2,
    type: 'irrigation',
    severity: 'info',
    title: 'Irrigation Scheduled',
    message: 'Next irrigation scheduled for tomorrow 6:00 AM (28.5mm)',
    time: '4 hours ago',
    icon: Droplets,
    color: '#16A34A'
  },
  {
    id: 3,
    type: 'disease',
    severity: 'critical',
    title: 'Disease Risk High',
    message: 'Blast disease risk elevated due to high humidity. Apply fungicide.',
    time: '6 hours ago',
    icon: AlertTriangle,
    color: '#DC2626'
  }
];

const weeklyTrend = [
  { day: 'Mon', health: 78, moisture: 48, temp: 29 },
  { day: 'Tue', health: 82, moisture: 45, temp: 31 },
  { day: 'Wed', health: 84, moisture: 42, temp: 33 },
  { day: 'Thu', health: 85, moisture: 40, temp: 35 },
  { day: 'Fri', health: 87, moisture: 38, temp: 32 },
  { day: 'Sat', health: 85, moisture: 42, temp: 30 },
  { day: 'Sun', health: 85, moisture: 42, temp: 32 }
];

const upcomingTasks = [
  {
    id: 1,
    title: 'Apply Fertilizer',
    description: 'NPK application for North field',
    dueDate: 'Today',
    priority: 'high',
    category: 'fertilizer',
    estimatedTime: '2 hours'
  },
  {
    id: 2,
    title: 'Pest Monitoring',
    description: 'Check pheromone traps in all fields',
    dueDate: 'Tomorrow',
    priority: 'medium',
    category: 'pest',
    estimatedTime: '1 hour'
  },
  {
    id: 3,
    title: 'Irrigation System Check',
    description: 'Inspect drip irrigation lines',
    dueDate: 'Mar 30',
    priority: 'medium',
    category: 'irrigation',
    estimatedTime: '3 hours'
  }
];

// ── Components ─────────────────────────────────────────────────────────────

function WelcomeCard() {
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';
  
  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
      
      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <Home size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Manrope' }}>
              {greeting}, Farmer!
            </h2>
            <p className="text-white/80 text-sm">Here's your farm overview for today</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope' }}>
              {todaysOverview.weather.temperature}°C
            </div>
            <div className="text-white/80 text-sm">Current Temperature</div>
          </div>
          <div>
            <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope' }}>
              {todaysOverview.farmHealth.score}%
            </div>
            <div className="text-white/80 text-sm">Farm Health Score</div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/20">
          <div className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
          <span className="text-white/90 text-sm font-medium">All systems operational</span>
        </div>
      </div>
    </Card>
  );
}

function TodaysMetrics() {
  const metrics: Array<{
    label: string;
    value: string;
    sub: string;
    icon: React.ComponentType<{ size: number; className?: string }>;
    color: 'green' | 'amber' | 'red' | 'blue';
    trend: 'up' | 'down' | 'flat';
  }> = [
    {
      label: 'Soil Moisture',
      value: `${todaysOverview.soilMoisture.current}%`,
      sub: todaysOverview.soilMoisture.status === 'warning' ? 'Below threshold' : 'Optimal',
      icon: Droplets,
      color: todaysOverview.soilMoisture.status === 'warning' ? 'red' : 'blue',
      trend: todaysOverview.soilMoisture.trend as 'up' | 'down' | 'flat'
    },
    {
      label: 'Rain Probability',
      value: `${todaysOverview.weather.rainProbability}%`,
      sub: 'Next 24 hours',
      icon: CloudRain,
      color: 'blue',
      trend: 'up'
    },
    {
      label: 'Days to Harvest',
      value: todaysOverview.activeCrop.daysToHarvest.toString(),
      sub: todaysOverview.activeCrop.name,
      icon: Calendar,
      color: 'green',
      trend: 'down'
    },
    {
      label: 'Farm Health',
      value: `${todaysOverview.farmHealth.score}%`,
      sub: `+${todaysOverview.farmHealth.change}% this week`,
      icon: Sprout,
      color: 'green',
      trend: todaysOverview.farmHealth.trend as 'up' | 'down' | 'flat'
    }
  ];
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {metrics.map((metric, i) => (
        <StatCard
          key={metric.label}
          icon={metric.icon}
          label={metric.label}
          value={metric.value}
          sub={metric.sub}
          color={metric.color}
          trend={metric.trend}
          delay={i * 0.05}
        />
      ))}
    </div>
  );
}

function WeeklyTrendChart() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Weekly Farm Trends</h3>
          <p className="text-xs text-[var(--text-light)]">Health score and soil moisture</p>
        </div>
        <TrendingUp size={16} className="text-green-500" />
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={weeklyTrend} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16A34A" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="moistureGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
          <XAxis 
            dataKey="day" 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false}
            domain={[0, 100]}
          />
          <Tooltip 
            contentStyle={{ 
              background: 'white', 
              border: '1px solid var(--border)', 
              borderRadius: '12px',
              fontSize: '12px'
            }}
          />
          <Area 
            type="monotone" 
            dataKey="health" 
            name="Farm Health (%)" 
            stroke="#16A34A" 
            fill="url(#healthGradient)" 
            strokeWidth={2.5}
          />
          <Line 
            type="monotone" 
            dataKey="moisture" 
            name="Soil Moisture (%)" 
            stroke="#2563EB" 
            strokeWidth={2}
            strokeDasharray="5 5"
          />
        </AreaChart>
      </ResponsiveContainer>
      
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-3 rounded bg-green-500" />
            <span className="text-[var(--text-light)]">Farm Health</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-0.5 bg-blue-500" />
            <span className="text-[var(--text-light)]">Soil Moisture</span>
          </div>
        </div>
        <div className="text-xs text-[var(--text-light)]">
          Average: <span className="font-bold text-green-600">{Math.round(weeklyTrend.reduce((sum, day) => sum + day.health, 0) / weeklyTrend.length)}%</span>
        </div>
      </div>
    </Card>
  );
}

function RecentAlertsPanel() {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-amber-50 border-amber-200';
      case 'info': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };
  
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-[var(--text-mid)]" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Recent Alerts</h3>
        </div>
        <Link 
          to="/alerts" 
          className="text-xs text-[var(--green-primary)] hover:text-[var(--green-secondary)] font-medium"
        >
          View all
        </Link>
      </div>
      
      <div className="space-y-3">
        {recentAlerts.slice(0, 3).map((alert, i) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`rounded-xl p-3 border ${getSeverityColor(alert.severity)}`}
          >
            <div className="flex items-start gap-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${alert.color}15` }}
              >
                <alert.icon size={14} style={{ color: alert.color }} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-[var(--text-dark)]">{alert.title}</h4>
                  <span className="text-xs text-[var(--text-light)]">{alert.time}</span>
                </div>
                <p className="text-xs text-[var(--text-mid)] leading-relaxed">{alert.message}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {recentAlerts.length === 0 && (
        <div className="text-center py-6">
          <CheckCircle size={24} className="mx-auto mb-2 text-green-500" />
          <p className="text-sm text-[var(--text-mid)]">No recent alerts</p>
          <p className="text-xs text-[var(--text-light)] mt-1">Your farm is running smoothly</p>
        </div>
      )}
    </Card>
  );
}

function UpcomingTasksPanel() {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-amber-600 bg-amber-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'fertilizer': return Zap;
      case 'pest': return Target;
      case 'irrigation': return Droplets;
      default: return Calendar;
    }
  };
  
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[var(--text-mid)]" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Upcoming Tasks</h3>
        </div>
        <Link 
          to="/tasks" 
          className="text-xs text-[var(--green-primary)] hover:text-[var(--green-secondary)] font-medium"
        >
          Manage tasks
        </Link>
      </div>
      
      <div className="space-y-3">
        {upcomingTasks.map((task, i) => {
          const Icon = getCategoryIcon(task.category);
          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-[var(--border)] flex items-center justify-center shrink-0">
                <Icon size={14} className="text-[var(--text-mid)]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium text-[var(--text-dark)]">{task.title}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-light)] mb-1">{task.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-mid)]">Due: {task.dueDate}</span>
                  <span className="text-[var(--text-light)]">{task.estimatedTime}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}

function QuickActions() {
  const actions = [
    { label: 'Run AI Scan', to: '/prediction', icon: Zap, color: 'purple' },
    { label: 'Check Weather', to: '/weather', icon: CloudRain, color: 'blue' },
    { label: 'View Satellite', to: '/satellite', icon: Target, color: 'green' },
    { label: 'IoT Dashboard', to: '/iot', icon: Activity, color: 'orange' }
  ];
  
  return (
    <Card>
      <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, i) => (
          <Link
            key={action.label}
            to={action.to}
            className="group"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] group-hover:border-[var(--border-strong)] transition-all text-center"
            >
              <action.icon 
                size={20} 
                className={`mx-auto mb-2 ${
                  action.color === 'purple' ? 'text-purple-500' :
                  action.color === 'blue' ? 'text-blue-500' :
                  action.color === 'green' ? 'text-green-500' : 'text-orange-500'
                }`} 
              />
              <div className="text-xs font-medium text-[var(--text-dark)]">{action.label}</div>
            </motion.div>
          </Link>
        ))}
      </div>
    </Card>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function SmartHomeDashboard() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WelcomeCard />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
      
      {/* Today's Metrics */}
      <TodaysMetrics />
      
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WeeklyTrendChart />
        </div>
        <div className="space-y-6">
          <RecentAlertsPanel />
          <UpcomingTasksPanel />
        </div>
      </div>
    </div>
  );
}