import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Plus, 
  ChevronRight,
  Sprout as Seedling,
  Droplets,
  Zap,
  Scissors,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import Card from './Card';

interface FarmTask {
  id: string;
  title: string;
  type: 'planting' | 'irrigation' | 'fertilizer' | 'harvest' | 'maintenance' | 'inspection';
  date: string;
  time?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  field: string;
  crop: string;
  description: string;
  aiRecommended?: boolean;
}

const taskTypes = {
  planting: { icon: Seedling, color: 'text-green-600 bg-green-50', label: 'Planting' },
  irrigation: { icon: Droplets, color: 'text-blue-600 bg-blue-50', label: 'Irrigation' },
  fertilizer: { icon: Zap, color: 'text-amber-600 bg-amber-50', label: 'Fertilizer' },
  harvest: { icon: Scissors, color: 'text-purple-600 bg-purple-50', label: 'Harvest' },
  maintenance: { icon: CheckCircle, color: 'text-gray-600 bg-gray-50', label: 'Maintenance' },
  inspection: { icon: Clock, color: 'text-orange-600 bg-orange-50', label: 'Inspection' }
};

const mockTasks: FarmTask[] = [
  {
    id: '1',
    title: 'Rice Transplanting',
    type: 'planting',
    date: '2026-09-25',
    time: '06:00',
    status: 'pending',
    priority: 'high',
    field: 'Field A',
    crop: 'Rice',
    description: 'Transplant 25-day old rice seedlings',
    aiRecommended: true
  },
  {
    id: '2',
    title: 'Drip Irrigation Check',
    type: 'irrigation',
    date: '2026-09-25',
    time: '14:30',
    status: 'pending',
    priority: 'medium',
    field: 'Field B',
    crop: 'Wheat',
    description: 'Inspect and maintain drip irrigation system'
  },
  {
    id: '3',
    title: 'NPK Fertilizer Application',
    type: 'fertilizer',
    date: '2026-09-26',
    time: '07:00',
    status: 'pending',
    priority: 'high',
    field: 'Field C',
    crop: 'Cotton',
    description: 'Apply NPK fertilizer 20:10:15 at 150kg/acre'
  },
  {
    id: '4',
    title: 'Pest Monitoring',
    type: 'inspection',
    date: '2026-09-26',
    time: '09:00',
    status: 'pending',
    priority: 'medium',
    field: 'All Fields',
    crop: 'All Crops',
    description: 'Weekly pest and disease inspection',
    aiRecommended: true
  },
  {
    id: '5',
    title: 'Wheat Harvesting',
    type: 'harvest',
    date: '2026-09-28',
    time: '05:30',
    status: 'pending',
    priority: 'high',
    field: 'Field D',
    crop: 'Wheat',
    description: 'Harvest mature wheat crop - moisture content 12%'
  },
  {
    id: '6',
    title: 'Equipment Maintenance',
    type: 'maintenance',
    date: '2026-09-27',
    time: '16:00',
    status: 'pending',
    priority: 'low',
    field: 'Equipment Shed',
    crop: 'N/A',
    description: 'Service tractor and spray equipment'
  }
];

export default function FarmCalendar() {
  const [tasks, setTasks] = useState<FarmTask[]>(mockTasks);
  const [selectedFilter, setSelectedFilter] = useState<'all' | FarmTask['type']>('all');

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const getStatusColor = (status: FarmTask['status']) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'in-progress': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'overdue': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-amber-600 bg-amber-50 border-amber-200';
    }
  };

  const getPriorityColor = (priority: FarmTask['priority']) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-amber-500';
      default: return 'border-l-green-500';
    }
  };

  const filteredTasks = selectedFilter === 'all' 
    ? tasks 
    : tasks.filter(task => task.type === selectedFilter);

  const todayTasks = filteredTasks.filter(task => task.date === todayStr);
  const upcomingTasks = filteredTasks.filter(task => task.date > todayStr).slice(0, 10);

  const updateTaskStatus = (taskId: string, newStatus: FarmTask['status']) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-12 bg-[var(--green-light)] flex items-center justify-center">
            <Calendar size={20} className="text-[var(--green-primary)]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--text-dark)]">Farm Calendar</h2>
            <p className="text-sm text-[var(--text-light)]">Smart farming schedule with AI recommendations</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {Object.entries(taskTypes).map(([type, config]) => (
              <button
                key={type}
                onClick={() => setSelectedFilter(selectedFilter === type ? 'all' : type as FarmTask['type'])}
                className={`px-3 py-1.5 text-xs font-medium rounded-8 transition-colors flex items-center gap-1 ${
                  selectedFilter === type
                    ? `${config.color} border border-current`
                    : 'bg-[var(--bg)] text-[var(--text-light)] hover:bg-[var(--border)]'
                }`}
              >
                <config.icon size={12} />
                {config.label}
              </button>
            ))}
          </div>
          <button className="btn-primary">
            <Plus size={16} />
            Add Task
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-light)] mb-1">Today's Tasks</p>
              <p className="text-2xl font-bold text-[var(--text-dark)]">{todayTasks.length}</p>
            </div>
            <div className="w-9 h-9 rounded-10 bg-[var(--green-light)] flex items-center justify-center">
              <Clock size={17} className="text-[var(--green-primary)]" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-light)] mb-1">Pending</p>
              <p className="text-2xl font-bold text-[var(--text-dark)]">
                {tasks.filter(t => t.status === 'pending').length}
              </p>
            </div>
            <div className="w-9 h-9 rounded-10 bg-amber-50 flex items-center justify-center">
              <AlertTriangle size={17} className="text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-light)] mb-1">Completed</p>
              <p className="text-2xl font-bold text-[var(--text-dark)]">
                {tasks.filter(t => t.status === 'completed').length}
              </p>
            </div>
            <div className="w-9 h-9 rounded-10 bg-green-50 flex items-center justify-center">
              <CheckCircle size={17} className="text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-light)] mb-1">AI Suggestions</p>
              <p className="text-2xl font-bold text-[var(--text-dark)]">
                {tasks.filter(t => t.aiRecommended).length}
              </p>
            </div>
            <div className="w-9 h-9 rounded-10 bg-blue-50 flex items-center justify-center">
              <TrendingUp size={17} className="text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--text-dark)] flex items-center gap-2">
              <Clock size={18} className="text-[var(--green-primary)]" />
              Today's Schedule
            </h3>
            <span className="text-xs px-2 py-1 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-medium">
              {todayTasks.length} tasks
            </span>
          </div>

          {todayTasks.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--green-light)] flex items-center justify-center">
                <Calendar size={24} className="text-[var(--green-primary)]" />
              </div>
              <p className="text-sm text-[var(--text-light)]">No tasks scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTasks.map((task, idx) => {
                const taskType = taskTypes[task.type];
                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`border-l-4 ${getPriorityColor(task.priority)} border border-[var(--border)] rounded-12 p-4`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${taskType.color}`}>
                          <taskType.icon size={16} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-[var(--text-dark)]">{task.title}</h4>
                            {task.aiRecommended && (
                              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                AI
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-[var(--text-light)] space-y-0.5">
                            <div>{task.field} • {task.crop}</div>
                            <div>{task.description}</div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {task.time && (
                          <div className="font-medium text-[var(--text-dark)] mb-1">
                            {formatTime(task.time)}
                          </div>
                        )}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${
                          task.priority === 'high' ? 'bg-red-500' :
                          task.priority === 'medium' ? 'bg-amber-500' : 'bg-green-500'
                        }`}></span>
                        <span className="text-xs font-medium text-[var(--text-light)] capitalize">
                          {task.priority} Priority
                        </span>
                      </div>
                      
                      {task.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateTaskStatus(task.id, 'in-progress')}
                            className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-6 hover:bg-blue-100 transition-colors"
                          >
                            Start
                          </button>
                          <button
                            onClick={() => updateTaskStatus(task.id, 'completed')}
                            className="px-3 py-1 text-xs font-medium text-[var(--green-primary)] bg-[var(--green-light)] rounded-6 hover:bg-green-100 transition-colors"
                          >
                            Complete
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Upcoming Tasks */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2">
            <ChevronRight size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Upcoming Tasks</h3>
          </div>

          <div className="space-y-3">
            {upcomingTasks.map((task, idx) => {
              const taskType = taskTypes[task.type];
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="border border-[var(--border)] rounded-10 p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center mt-0.5 ${taskType.color}`}>
                      <taskType.icon size={12} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-[var(--text-dark)] text-sm">{task.title}</h4>
                        {task.aiRecommended && (
                          <span className="px-1 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                            AI
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--text-light)] mb-2">
                        {task.field} • {task.crop}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[var(--text-dark)]">
                          {formatDate(task.date)}
                          {task.time && ` at ${formatTime(task.time)}`}
                        </span>
                        <span className={`w-2 h-2 rounded-full ${
                          task.priority === 'high' ? 'bg-red-500' :
                          task.priority === 'medium' ? 'bg-amber-500' : 'bg-green-500'
                        }`}></span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* AI Recommendations */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-50/50 rounded-12 p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-blue-600" />
              <span className="text-sm font-semibold text-blue-600">AI Recommendations</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5"></div>
                <p className="text-blue-700">Schedule irrigation 2 hours earlier due to high temperature forecast</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-1.5"></div>
                <p className="text-blue-700">Optimal time for pest monitoring: 7-9 AM when insects are most active</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-amber-600 rounded-full mt-1.5"></div>
                <p className="text-blue-700">Delay fertilizer application by 1 day due to expected rainfall</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-[var(--text-dark)]">Quick Actions</h4>
            <button className="w-full text-left p-2 hover:bg-[var(--green-light)] rounded-8 transition-colors text-sm text-[var(--text-dark)]">
              📅 Schedule Irrigation
            </button>
            <button className="w-full text-left p-2 hover:bg-[var(--green-light)] rounded-8 transition-colors text-sm text-[var(--text-dark)]">
              🌱 Add Planting Task
            </button>
            <button className="w-full text-left p-2 hover:bg-[var(--green-light)] rounded-8 transition-colors text-sm text-[var(--text-dark)]">
              ⚡ Fertilizer Reminder
            </button>
            <button className="w-full text-left p-2 hover:bg-[var(--green-light)] rounded-8 transition-colors text-sm text-[var(--text-dark)]">
              ✂️ Harvest Planning
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}