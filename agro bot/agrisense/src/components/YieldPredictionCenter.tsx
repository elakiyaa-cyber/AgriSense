import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Target, 
  Zap,
  Clock,
  Award,
  AlertCircle,
  CheckCircle,
  LineChart
} from 'lucide-react';
import Card, { StatCard } from './Card';

interface YieldPrediction {
  crop: string;
  currentYield: number;
  predictedYield: number;
  confidence: number;
  harvestDate: string;
  daysToHarvest: number;
  growthStage: string;
  yieldComparison: {
    lastYear: number;
    average: number;
    potential: number;
  };
  factors: {
    weather: number;
    soil: number;
    irrigation: number;
    fertilizer: number;
  };
}

const mockPrediction: YieldPrediction = {
  crop: 'Rice',
  currentYield: 0,
  predictedYield: 4.2,
  confidence: 87,
  harvestDate: '2026-12-15',
  daysToHarvest: 45,
  growthStage: 'Grain Filling',
  yieldComparison: {
    lastYear: 3.8,
    average: 3.9,
    potential: 4.8,
  },
  factors: {
    weather: 85,
    soil: 92,
    irrigation: 78,
    fertilizer: 88,
  }
};

const growthStages = [
  { name: 'Planting', progress: 100, status: 'completed' },
  { name: 'Germination', progress: 100, status: 'completed' },
  { name: 'Tillering', progress: 100, status: 'completed' },
  { name: 'Booting', progress: 100, status: 'completed' },
  { name: 'Flowering', progress: 100, status: 'completed' },
  { name: 'Grain Filling', progress: 65, status: 'current' },
  { name: 'Maturity', progress: 0, status: 'pending' },
];

export default function YieldPredictionCenter() {
  const [prediction] = useState<YieldPrediction>(mockPrediction);
  const [animatedYield, setAnimatedYield] = useState(0);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedYield(prediction.predictedYield);
      setAnimatedProgress(prediction.confidence);
    }, 500);
    return () => clearTimeout(timer);
  }, [prediction]);

  const overallProgress = (growthStages.findIndex(s => s.status === 'current') + 1) / growthStages.length * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-12 bg-[var(--green-light)] flex items-center justify-center">
          <BarChart3 size={20} className="text-[var(--green-primary)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-dark)]">Yield Prediction Center</h2>
          <p className="text-sm text-[var(--text-light)]">AI-powered yield forecasting and growth tracking</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Predicted Yield"
          value={`${animatedYield.toFixed(1)} t/ha`}
          sub="Rice - Kharif 2026"
          icon={Target}
          color="green"
          delay={0.1}
        />
        <StatCard
          label="Confidence"
          value={`${Math.round(animatedProgress)}%`}
          sub="High accuracy"
          icon={CheckCircle}
          color="blue"
          delay={0.2}
        />
        <StatCard
          label="Days to Harvest"
          value={prediction.daysToHarvest}
          sub={prediction.harvestDate}
          icon={Calendar}
          color="amber"
          delay={0.3}
        />
        <StatCard
          label="Growth Stage"
          value={prediction.growthStage}
          sub={`${Math.round(overallProgress)}% complete`}
          icon={TrendingUp}
          color="green"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Yield Prediction Chart */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LineChart size={18} className="text-[var(--green-primary)]" />
              <h3 className="font-semibold text-[var(--text-dark)]">Yield Analysis</h3>
            </div>
            <span className="text-xs px-2 py-1 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-medium">
              Live Forecast
            </span>
          </div>

          {/* Yield Comparison Bars */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[var(--text-dark)]">Predicted Yield (2026)</span>
                <span className="text-sm font-bold text-[var(--green-primary)]">{prediction.predictedYield} t/ha</span>
              </div>
              <div className="w-full bg-[var(--border)] rounded-full h-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(prediction.predictedYield / prediction.yieldComparison.potential) * 100}%` }}
                  transition={{ duration: 1.2, delay: 0.5 }}
                  className="h-3 bg-[var(--green-primary)] rounded-full relative"
                >
                  <div className="absolute right-2 top-0.5 w-2 h-2 bg-white rounded-full"></div>
                </motion.div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-[var(--text-mid)]">Last Year (2025)</span>
                <span className="text-sm font-medium text-[var(--text-mid)]">{prediction.yieldComparison.lastYear} t/ha</span>
              </div>
              <div className="w-full bg-[var(--border)] rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(prediction.yieldComparison.lastYear / prediction.yieldComparison.potential) * 100}%` }}
                  transition={{ duration: 1, delay: 0.7 }}
                  className="h-2 bg-gray-400 rounded-full"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-[var(--text-mid)]">3-Year Average</span>
                <span className="text-sm font-medium text-[var(--text-mid)]">{prediction.yieldComparison.average} t/ha</span>
              </div>
              <div className="w-full bg-[var(--border)] rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(prediction.yieldComparison.average / prediction.yieldComparison.potential) * 100}%` }}
                  transition={{ duration: 1, delay: 0.9 }}
                  className="h-2 bg-blue-400 rounded-full"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-[var(--text-light)]">Maximum Potential</span>
                <span className="text-sm font-medium text-[var(--text-light)]">{prediction.yieldComparison.potential} t/ha</span>
              </div>
              <div className="w-full bg-[var(--border)] rounded-full h-1">
                <div className="h-1 bg-[var(--border-strong)] rounded-full w-full" />
              </div>
            </div>
          </div>

          {/* Yield Impact Factors */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-dark)] mb-4 flex items-center gap-2">
              <Zap size={16} className="text-[var(--green-primary)]" />
              Yield Impact Factors
            </h4>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(prediction.factors).map(([factor, score], idx) => (
                <motion.div
                  key={factor}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.1 + idx * 0.1 }}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-sm text-[var(--text-mid)] capitalize">{factor}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-[var(--border)] rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.8, delay: 1.2 + idx * 0.1 }}
                        className={`h-2 rounded-full ${
                          score >= 80 ? 'bg-[var(--green-primary)]' : 
                          score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                    <span className={`text-xs font-medium ${
                      score >= 80 ? 'text-[var(--green-primary)]' : 
                      score >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {score}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </Card>

        {/* Growth Progress */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Growth Progress</h3>
          </div>

          {/* Overall Progress Ring */}
          <div className="flex flex-col items-center py-4">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="var(--border)"
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="var(--green-primary)"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray="251.2"
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 - (overallProgress / 100) * 251.2 }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-[var(--text-dark)]">{Math.round(overallProgress)}%</span>
                <span className="text-xs text-[var(--text-light)]">Complete</span>
              </div>
            </div>
            <p className="text-sm font-medium text-[var(--text-dark)] mt-2">Crop Maturity</p>
          </div>

          {/* Growth Stages */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[var(--text-dark)]">Growth Stages</h4>
            {growthStages.map((stage, idx) => (
              <motion.div
                key={stage.name}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + idx * 0.1 }}
                className={`flex items-center gap-3 p-2 rounded-10 ${
                  stage.status === 'current' ? 'bg-[var(--green-light)]' : 'bg-transparent'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  stage.status === 'completed' ? 'bg-[var(--green-primary)]' :
                  stage.status === 'current' ? 'bg-[var(--green-primary)]' :
                  'bg-[var(--border)]'
                }`}>
                  {stage.status === 'completed' ? (
                    <CheckCircle size={14} className="text-white" />
                  ) : stage.status === 'current' ? (
                    <Clock size={14} className="text-white" />
                  ) : (
                    <AlertCircle size={14} className="text-[var(--text-light)]" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${
                      stage.status === 'current' ? 'text-[var(--green-primary)]' : 'text-[var(--text-dark)]'
                    }`}>
                      {stage.name}
                    </span>
                    <span className="text-xs text-[var(--text-light)]">
                      {stage.progress}%
                    </span>
                  </div>
                  {stage.status === 'current' && (
                    <div className="w-full bg-white rounded-full h-1.5 mt-1">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stage.progress}%` }}
                        transition={{ duration: 1, delay: 1.2 }}
                        className="h-1.5 bg-[var(--green-primary)] rounded-full"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Harvest Countdown */}
          <div className="bg-gradient-to-r from-[var(--green-light)] to-[var(--green-light)]/50 rounded-12 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award size={16} className="text-[var(--green-primary)]" />
              <span className="text-sm font-semibold text-[var(--green-primary)]">Harvest Ready In</span>
            </div>
            <div className="text-2xl font-bold text-[var(--green-primary)]">{prediction.daysToHarvest} days</div>
            <div className="text-xs text-[var(--green-primary)]/80 mt-1">
              Expected: {new Date(prediction.harvestDate).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}