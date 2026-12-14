import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Droplets, 
  Clock, 
  Calendar,
  Gauge,
  Zap,
  CheckCircle,
  AlertTriangle,
  TrendingDown,
  Timer,
  Leaf,
  CloudRain,
  ThermometerSun
} from 'lucide-react';
import Card, { StatCard } from './Card';

interface IrrigationSchedule {
  id: string;
  zone: string;
  nextIrrigation: string;
  duration: number;
  waterAmount: number;
  soilMoisture: number;
  status: 'scheduled' | 'active' | 'completed' | 'delayed';
  priority: 'high' | 'medium' | 'low';
}

interface WaterMetrics {
  dailyRequirement: number;
  weeklyUsage: number;
  savings: number;
  efficiency: number;
  reservoirLevel: number;
}

const mockSchedules: IrrigationSchedule[] = [
  {
    id: '1',
    zone: 'Field A - Rice',
    nextIrrigation: '2026-09-25T06:00:00',
    duration: 45,
    waterAmount: 25,
    soilMoisture: 32,
    status: 'scheduled',
    priority: 'high'
  },
  {
    id: '2',
    zone: 'Field B - Wheat',
    nextIrrigation: '2026-09-25T14:30:00',
    duration: 30,
    waterAmount: 18,
    soilMoisture: 45,
    status: 'scheduled',
    priority: 'medium'
  },
  {
    id: '3',
    zone: 'Field C - Cotton',
    nextIrrigation: '2026-09-26T05:30:00',
    duration: 60,
    waterAmount: 35,
    soilMoisture: 28,
    status: 'scheduled',
    priority: 'high'
  },
  {
    id: '4',
    zone: 'Greenhouse - Tomato',
    nextIrrigation: '2026-09-25T10:15:00',
    duration: 15,
    waterAmount: 8,
    soilMoisture: 52,
    status: 'active',
    priority: 'medium'
  }
];

const mockMetrics: WaterMetrics = {
  dailyRequirement: 86,
  weeklyUsage: 520,
  savings: 18,
  efficiency: 87,
  reservoirLevel: 75
};

export default function SmartIrrigationPlanner() {
  const [schedules] = useState<IrrigationSchedule[]>(mockSchedules);
  const [metrics] = useState<WaterMetrics>(mockMetrics);
  const [animatedValues, setAnimatedValues] = useState({
    requirement: 0,
    savings: 0,
    efficiency: 0,
    reservoir: 0
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValues({
        requirement: metrics.dailyRequirement,
        savings: metrics.savings,
        efficiency: metrics.efficiency,
        reservoir: metrics.reservoirLevel
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [metrics]);

  const getStatusColor = (status: IrrigationSchedule['status']) => {
    switch (status) {
      case 'active': return 'text-blue-600 bg-blue-50';
      case 'completed': return 'text-[var(--green-primary)] bg-[var(--green-light)]';
      case 'delayed': return 'text-red-600 bg-red-50';
      default: return 'text-amber-600 bg-amber-50';
    }
  };

  const getPriorityIcon = (priority: IrrigationSchedule['priority']) => {
    switch (priority) {
      case 'high': return <AlertTriangle size={14} className="text-red-500" />;
      case 'medium': return <Clock size={14} className="text-amber-500" />;
      default: return <CheckCircle size={14} className="text-[var(--green-primary)]" />;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-12 bg-blue-50 flex items-center justify-center">
          <Droplets size={20} className="text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-dark)]">Smart Irrigation Planner</h2>
          <p className="text-sm text-[var(--text-light)]">AI-optimized irrigation scheduling and water management</p>
        </div>
      </div>

      {/* Water Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Water Needed Today"
          value={`${Math.round(animatedValues.requirement)}L`}
          sub="Across all zones"
          icon={Droplets}
          color="blue"
          delay={0.1}
        />
        <StatCard
          label="Water Savings"
          value={`${Math.round(animatedValues.savings)}%`}
          sub="vs traditional methods"
          icon={TrendingDown}
          color="green"
          delay={0.2}
        />
        <StatCard
          label="Efficiency"
          value={`${Math.round(animatedValues.efficiency)}%`}
          sub="System performance"
          icon={Zap}
          color="amber"
          delay={0.3}
        />
        <StatCard
          label="Reservoir Level"
          value={`${Math.round(animatedValues.reservoir)}%`}
          sub="Water availability"
          icon={Gauge}
          color="blue"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Irrigation Schedule */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-blue-600" />
              <h3 className="font-semibold text-[var(--text-dark)]">Irrigation Schedule</h3>
            </div>
            <span className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full font-medium">
              Next 48 Hours
            </span>
          </div>

          <div className="space-y-3">
            {schedules.map((schedule, idx) => (
              <motion.div
                key={schedule.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`border rounded-12 p-4 ${
                  schedule.status === 'active' 
                    ? 'border-blue-300 bg-blue-50/50' 
                    : 'border-[var(--border)] hover:border-blue-200'
                } transition-colors`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mt-0.5">
                      <Droplets size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-[var(--text-dark)]">{schedule.zone}</h4>
                        {getPriorityIcon(schedule.priority)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[var(--text-light)]">
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          {formatDate(schedule.nextIrrigation)} at {formatTime(schedule.nextIrrigation)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Timer size={12} />
                          {schedule.duration} min
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                    {schedule.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-light)] mb-1">Water Amount</p>
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-[var(--border)] rounded-full h-1.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(schedule.waterAmount / 40) * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.5 + idx * 0.1 }}
                          className="h-1.5 bg-blue-500 rounded-full"
                        />
                      </div>
                      <span className="text-sm font-medium text-[var(--text-dark)]">{schedule.waterAmount}L</span>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs text-[var(--text-light)] mb-1">Soil Moisture</p>
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-[var(--border)] rounded-full h-1.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${schedule.soilMoisture}%` }}
                          transition={{ duration: 0.8, delay: 0.7 + idx * 0.1 }}
                          className={`h-1.5 rounded-full ${
                            schedule.soilMoisture < 35 ? 'bg-red-500' : 
                            schedule.soilMoisture < 50 ? 'bg-amber-500' : 'bg-[var(--green-primary)]'
                          }`}
                        />
                      </div>
                      <span className="text-sm font-medium text-[var(--text-dark)]">{schedule.soilMoisture}%</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-[var(--text-light)] mb-1">Priority</p>
                    <span className={`text-sm font-medium capitalize ${
                      schedule.priority === 'high' ? 'text-red-600' :
                      schedule.priority === 'medium' ? 'text-amber-600' : 'text-[var(--green-primary)]'
                    }`}>
                      {schedule.priority}
                    </span>
                  </div>
                </div>

                {schedule.status === 'active' && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <div className="flex items-center gap-2 text-blue-600">
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium">Currently irrigating...</span>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <button className="w-full btn-outline text-blue-600 border-blue-600 hover:bg-blue-50">
            <Calendar size={16} />
            View Full Schedule
          </button>
        </Card>

        {/* Water Analytics */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2">
            <Gauge size={18} className="text-blue-600" />
            <h3 className="font-semibold text-[var(--text-dark)]">Water Analytics</h3>
          </div>

          {/* Reservoir Level */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[var(--text-dark)]">Reservoir Level</span>
                <span className="text-sm font-bold text-blue-600">{metrics.reservoirLevel}%</span>
              </div>
              <div className="relative h-20 bg-[var(--border)] rounded-12 overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${metrics.reservoirLevel}%` }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                  className="absolute bottom-0 w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-12"
                >
                  <div className="absolute top-1 left-1/2 transform -translate-x-1/2">
                    <motion.div
                      animate={{ y: [0, -2, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-1 h-1 bg-white/60 rounded-full"
                    />
                  </div>
                </motion.div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Droplets size={20} className="text-white/80" />
                </div>
              </div>
            </div>

            {/* Weekly Usage */}
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-dark)] mb-3">Weekly Usage Trend</h4>
              <div className="space-y-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                  const usage = Math.random() * 100 + 20; // Mock data
                  return (
                    <div key={day} className="flex items-center gap-3">
                      <span className="text-xs font-medium text-[var(--text-light)] w-8">{day}</span>
                      <div className="flex-1 bg-[var(--border)] rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${usage}%` }}
                          transition={{ duration: 0.8, delay: 1 + idx * 0.1 }}
                          className="h-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                        />
                      </div>
                      <span className="text-xs font-medium text-[var(--text-dark)] w-8">
                        {Math.round(usage)}L
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weather Impact */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-50/50 rounded-12 p-4">
              <div className="flex items-center gap-2 mb-3">
                <CloudRain size={16} className="text-blue-600" />
                <span className="text-sm font-semibold text-blue-600">Weather Impact</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-light)]">Rain Expected</span>
                  <span className="font-medium text-[var(--text-dark)]">15mm (Tomorrow)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-light)]">Temperature</span>
                  <span className="font-medium text-[var(--text-dark)]">28°C (Optimal)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-light)]">Humidity</span>
                  <span className="font-medium text-[var(--text-dark)]">65% (Good)</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-blue-200">
                <div className="flex items-start gap-2">
                  <ThermometerSun size={14} className="text-blue-600 mt-0.5" />
                  <p className="text-xs text-blue-700">
                    Irrigation schedule adjusted for expected rainfall. 20% water savings projected.
                  </p>
                </div>
              </div>
            </div>

            {/* Smart Recommendations */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                <Leaf size={16} className="text-[var(--green-primary)]" />
                AI Recommendations
              </h4>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <div className="w-1.5 h-1.5 bg-[var(--green-primary)] rounded-full mt-1.5"></div>
                  <p className="text-[var(--text-light)]">Delay Field B irrigation by 2 hours due to cooler temperature</p>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5"></div>
                  <p className="text-[var(--text-light)]">Increase Field C duration by 10 minutes - soil moisture below optimal</p>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>
                  <p className="text-[var(--text-light)]">Switch to drip irrigation for 30% water savings</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}