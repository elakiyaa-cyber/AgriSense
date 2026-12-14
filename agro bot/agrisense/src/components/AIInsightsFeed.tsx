import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Droplets, CloudRain, Bug, TrendingDown, TrendingUp,
  Leaf, AlertTriangle, CheckCircle, RefreshCw,
  ChevronRight, Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface Insight {
  id: string;
  type: 'irrigation' | 'weather' | 'disease' | 'market' | 'nutrient' | 'pest' | 'harvest' | 'action';
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  message: string;
  action?: string;
  actionRoute?: string;
  timestamp: string;
  icon: any;
  color: string;
  bg: string;
}

function generateInsights(farm: any, weather: any, riskData: any, mlResult: any, diseaseScans: any[]): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();

  // Weather-based
  if (weather.rainfall > 8) {
    insights.push({
      id: 'ins_rain', type: 'irrigation', priority: 'high',
      title: 'Delay Irrigation — Rain Expected',
      message: `${weather.rainfall}mm rainfall forecast. Skip today's ${farm?.irrigationType ?? 'drip'} irrigation to save water and prevent waterlogging.`,
      action: 'View Weather', actionRoute: '/weather',
      timestamp: 'Just now', icon: CloudRain, color: '#2563EB', bg: 'bg-blue-50 border-blue-200',
    });
  } else if (weather.temperature > 36) {
    insights.push({
      id: 'ins_heat', type: 'irrigation', priority: 'critical',
      title: 'Emergency Irrigation Required',
      message: `Temperature ${weather.temperature}°C detected. High evapotranspiration stress on ${farm?.crop ?? 'crops'}. Irrigate within 6 hours.`,
      action: 'Irrigation Plan', actionRoute: '/irrigation',
      timestamp: '2 min ago', icon: Droplets, color: '#DC2626', bg: 'bg-red-50 border-red-200',
    });
  }

  if (weather.humidity > 82) {
    insights.push({
      id: 'ins_humidity', type: 'disease', priority: 'high',
      title: 'High Disease Risk — Fungal Conditions',
      message: `Humidity ${weather.humidity}% sustained — ideal for blast and blight on ${farm?.crop ?? 'crops'}. Apply preventive fungicide today.`,
      action: 'Disease Scanner', actionRoute: '/disease',
      timestamp: '5 min ago', icon: Bug, color: '#D97706', bg: 'bg-amber-50 border-amber-200',
    });
  }

  // Risk-based
  if (riskData.drought >= 65) {
    insights.push({
      id: 'ins_drought', type: 'action', priority: 'critical',
      title: `Drought Risk ${riskData.drought}% — Critical`,
      message: `Soil moisture critically low. ${farm?.crop ?? 'Crop'} at ${farm?.growthStage ?? 'current'} stage is highly vulnerable. Irrigate all zones immediately.`,
      action: 'View AI Prediction', actionRoute: '/prediction',
      timestamp: '10 min ago', icon: AlertTriangle, color: '#DC2626', bg: 'bg-red-50 border-red-200',
    });
  }

  if (riskData.pest >= 60) {
    insights.push({
      id: 'ins_pest', type: 'pest', priority: 'high',
      title: 'Pest Risk Elevated — Scout Field',
      message: `Pest risk at ${riskData.pest}%. Weather conditions favour stem borer and aphid activity. Install pheromone traps and inspect crop rows.`,
      action: 'Pest Management', actionRoute: '/pest-management',
      timestamp: '15 min ago', icon: Bug, color: '#CA8A04', bg: 'bg-amber-50 border-amber-100',
    });
  }

  // ML-based
  if (mlResult?.recommendations?.[0]) {
    const rec = mlResult.recommendations[0];
    insights.push({
      id: 'ins_ml', type: 'action', priority: rec.priority === 'immediate' ? 'critical' : 'medium',
      title: `AI Recommendation: ${rec.riskType.charAt(0).toUpperCase() + rec.riskType.slice(1)} Risk`,
      message: `${rec.action}. Confidence: ${rec.confidencePct}%. ${rec.why}`,
      action: 'Full Analysis', actionRoute: '/prediction',
      timestamp: '20 min ago', icon: Brain, color: '#7C3AED', bg: 'bg-purple-50 border-purple-200',
    });
  }

  // Nutrient-based
  insights.push({
    id: 'ins_n', type: 'nutrient', priority: 'medium',
    title: 'Nitrogen Levels Decreasing',
    message: `Soil nitrogen trending down. ${farm?.crop ?? 'Crop'} at ${farm?.growthStage ?? 'current stage'} needs 45kg/ha top-dressing within the next 7 days.`,
    action: 'Fertilizer Advisor', actionRoute: '/fertilizer',
    timestamp: '1 hr ago', icon: TrendingDown, color: '#D97706', bg: 'bg-amber-50 border-amber-100',
  });

  // Market
  insights.push({
    id: 'ins_market', type: 'market', priority: 'low',
    title: `${farm?.crop ?? 'Paddy'} Prices Rising — Good Sell Window`,
    message: `${farm?.crop ?? 'Paddy'} prices expected +8% this week due to festival demand. If storage permits, consider delaying harvest sale by 3–5 days.`,
    action: 'Market Intelligence', actionRoute: '/market',
    timestamp: '2 hrs ago', icon: TrendingUp, color: '#16A34A', bg: 'bg-green-50 border-green-100',
  });

  // Disease history alert
  const untreated = diseaseScans.filter(s => !s.treated && s.farmId === farm?.id);
  if (untreated.length > 0) {
    insights.push({
      id: 'ins_disease', type: 'disease', priority: 'high',
      title: `${untreated.length} Untreated Disease Record${untreated.length > 1 ? 's' : ''}`,
      message: `${untreated.map(s => s.disease).join(', ')} — detected but treatment not marked. Apply remedies and update status.`,
      action: 'Disease History', actionRoute: '/disease',
      timestamp: '3 hrs ago', icon: Leaf, color: '#DC2626', bg: 'bg-red-50 border-red-100',
    });
  }

  // Harvest countdown
  if (farm?.expectedHarvestDate) {
    const days = Math.max(0, Math.round((new Date(farm.expectedHarvestDate).getTime() - now.getTime()) / 86400000));
    if (days <= 21) {
      insights.push({
        id: 'ins_harvest', type: 'harvest', priority: days <= 7 ? 'high' : 'medium',
        title: `Harvest in ${days} Days — Prepare Now`,
        message: `${farm.name} (${farm.crop}) harvest approaching. Arrange labour, check equipment, and monitor APMC prices for best sell timing.`,
        action: 'Farm Schedule', actionRoute: '/schedule',
        timestamp: '4 hrs ago', icon: CheckCircle, color: '#059669', bg: 'bg-green-50 border-green-100',
      });
    }
  }

  // Sort by priority
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  return insights.sort((a, b) => order[a.priority] - order[b.priority]).slice(0, 8);
}

const priorityBadge = {
  critical: 'bg-red-100 text-red-700',
  high:     'bg-orange-100 text-orange-700',
  medium:   'bg-amber-100 text-amber-700',
  low:      'bg-green-100 text-green-700',
};

interface Props { maxItems?: number; compact?: boolean; }

export default function AIInsightsFeed({ maxItems = 6, compact = false }: Props) {
  const { selectedFarm, farmWeather, riskData, mlResult, diseaseScans } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [dismissed, setDismissed]   = useState<Set<string>>(new Set());

  const allInsights = generateInsights(selectedFarm, farmWeather, riskData, mlResult, diseaseScans);
  const visible = allInsights.filter(i => !dismissed.has(i.id)).slice(0, maxItems);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  };

  if (compact) {
    return (
      <div className="space-y-2">
        {visible.slice(0, 3).map((ins) => {
          const Icon = ins.icon;
          return (
            <Link key={ins.id} to={ins.actionRoute ?? '#'}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-all hover:shadow-sm ${ins.bg}`}>
              <Icon size={14} style={{ color: ins.color }} className="shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-[var(--text-dark)] truncate">{ins.title}</div>
                <div className="text-[10px] text-[var(--text-light)] mt-0.5 line-clamp-2">{ins.message}</div>
              </div>
              <ChevronRight size={12} style={{ color: ins.color }} className="shrink-0 mt-0.5" />
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] bg-gradient-to-r from-[var(--green-light)] to-white">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-[var(--green-primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Insights Feed</h3>
          <span className="text-[10px] px-2 py-0.5 bg-[var(--green-primary)] text-white rounded-full font-bold">{visible.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[var(--text-light)] flex items-center gap-1">
            <Clock size={10} /> Live · {selectedFarm?.name ?? 'All Farms'}
          </span>
          <button onClick={handleRefresh}
            className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-[var(--text-light)] transition-colors">
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="divide-y divide-[var(--border)]">
        <AnimatePresence>
          {visible.map((ins, i) => {
            const Icon = ins.icon;
            return (
              <motion.div key={ins.id}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-start gap-4 p-4 hover:bg-[var(--bg)] transition-colors group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${ins.color}15` }}>
                  <Icon size={16} style={{ color: ins.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-[var(--text-dark)]">{ins.title}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${priorityBadge[ins.priority]}`}>
                      {ins.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-mid)] leading-relaxed mb-2">{ins.message}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-[var(--text-light)]">{ins.timestamp}</span>
                    {ins.action && ins.actionRoute && (
                      <Link to={ins.actionRoute}
                        className="flex items-center gap-1 text-[10px] font-bold transition-colors"
                        style={{ color: ins.color }}>
                        {ins.action} <ChevronRight size={9} />
                      </Link>
                    )}
                  </div>
                </div>
                <button onClick={() => setDismissed(prev => new Set([...prev, ins.id]))}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-[var(--border)] text-[var(--text-light)] transition-all text-[10px] shrink-0">
                  ✕
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {visible.length === 0 && (
          <div className="py-10 text-center">
            <CheckCircle size={28} className="mx-auto mb-3 text-green-500" strokeWidth={1.5} />
            <p className="text-sm font-medium text-[var(--text-dark)]">All insights reviewed</p>
            <p className="text-xs text-[var(--text-light)] mt-1">No active recommendations right now</p>
          </div>
        )}
      </div>
    </div>
  );
}
