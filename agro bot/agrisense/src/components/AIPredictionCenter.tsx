/**
 * AI Prediction Center
 * Advanced ML predictions for yield, irrigation, fertilizer, and risk assessment
 */
import { motion } from 'framer-motion';
import {
  Brain, TrendingUp, Droplets, Sparkles, Calendar,
  AlertTriangle, CheckCircle,
  ArrowUp, RefreshCw
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import Card from './Card';

// ── Mock Prediction Data ───────────────────────────────────────────────────

const yieldPrediction = {
  predictedYield: 4.8,
  confidenceLevel: 'high',
  confidenceScore: 85,
  yieldRange: [4.2, 5.4],
  currentYield: 4.1,
  potentialIncrease: 17.1,
  harvestDate: '2024-06-15',
  factorsAnalysis: {
    weather_conditions: 35,
    soil_health: 25,
    vegetation_vigor: 20,
    nutrient_levels: 15,
    management_practices: 5
  }
};

const irrigationRecommendation = {
  waterNeeded: 28.5,
  nextIrrigationDate: '2024-03-28',
  frequency: 'every 3-4 days',
  soilMoistureThreshold: 45.0,
  waterStressRisk: 65,
  efficiencyTips: [
    'Irrigate during early morning (5-7 AM)',
    'Use mulching to retain soil moisture',
    'Monitor with sensors for precision'
  ],
  costEstimate: 342
};

const fertilizerRecommendation = {
  nitrogen: 45.2,
  phosphorus: 12.8,
  potassium: 28.6,
  applicationTiming: [
    { stage: 'Base Application', days: 0, nPercent: 40, pPercent: 100, kPercent: 50 },
    { stage: 'First Top Dress', days: 21, nPercent: 40, pPercent: 0, kPercent: 30 },
    { stage: 'Second Top Dress', days: 42, nPercent: 20, pPercent: 0, kPercent: 20 }
  ],
  organicAlternatives: [
    'Vermicompost (2-3 tons/ha)',
    'Bone meal for phosphorus', 
    'Neem cake with pest deterrent'
  ],
  costAnalysis: {
    chemical: 2850,
    organic: 3420,
    mixed: 3100
  }
};

const riskPredictions = [
  {
    riskType: 'Disease Risk',
    level: 72,
    probability: 0.72,
    timeHorizon: 7,
    factors: ['High humidity (75%)', 'Favorable temperature', 'Dense canopy'],
    mitigations: ['Apply preventive fungicide', 'Improve air circulation'],
    economicImpact: { potentialLoss: 7200, preventionCost: 800 }
  },
  {
    riskType: 'Drought Stress',
    level: 45,
    probability: 0.45,
    timeHorizon: 14,
    factors: ['Decreasing soil moisture', 'High evapotranspiration'],
    mitigations: ['Increase irrigation', 'Apply mulch'],
    economicImpact: { potentialLoss: 6750, mitigationCost: 1200 }
  },
  {
    riskType: 'Pest Pressure',
    level: 38,
    probability: 0.38,
    timeHorizon: 10,
    factors: ['Peak activity season', 'High crop vigor'],
    mitigations: ['Deploy pheromone traps', 'Monitor threshold levels'],
    economicImpact: { potentialLoss: 3040, controlCost: 600 }
  }
];

const modelPerformance = [
  { model: 'Yield Prediction', accuracy: 85, confidence: 'High', lastUpdated: '2024-03-20' },
  { model: 'Disease Risk', accuracy: 88, confidence: 'Very High', lastUpdated: '2024-03-22' },
  { model: 'Irrigation Needs', accuracy: 82, confidence: 'High', lastUpdated: '2024-03-21' },
  { model: 'Pest Risk', accuracy: 84, confidence: 'High', lastUpdated: '2024-03-19' }
];

// ── Components ─────────────────────────────────────────────────────────────

function YieldPredictionCard() {
  const trendData = [
    { week: 'W1', predicted: 3.2, actual: 3.1 },
    { week: 'W2', predicted: 3.8, actual: 3.7 },
    { week: 'W3', predicted: 4.2, actual: 4.1 },
    { week: 'W4', predicted: 4.8, actual: null }
  ];
  
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -translate-y-6 translate-x-6" />
      
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <TrendingUp size={20} className="text-green-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Crop Yield Prediction</h3>
            <p className="text-xs text-[var(--text-light)]">AI-powered yield forecasting</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-medium text-green-600 mb-1">
            {yieldPrediction.confidenceLevel.toUpperCase()} CONFIDENCE
          </div>
          <div className="text-xs text-[var(--text-light)]">{yieldPrediction.confidenceScore}% accurate</div>
        </div>
      </div>
      
      {/* Main Prediction */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-black text-green-600" style={{ fontFamily: 'Manrope' }}>
              {yieldPrediction.predictedYield} t/ha
            </div>
            <div className="text-sm text-green-700 mb-1">Predicted Yield</div>
            <div className="text-xs text-green-600">
              Range: {yieldPrediction.yieldRange[0]} - {yieldPrediction.yieldRange[1]} t/ha
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-green-600 mb-1">
              <ArrowUp size={14} />
              <span className="text-lg font-bold">{yieldPrediction.potentialIncrease}%</span>
            </div>
            <div className="text-xs text-green-700">Potential increase</div>
          </div>
        </div>
      </div>
      
      {/* Yield Trend Chart */}
      <div className="mb-4">
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={trendData} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
            <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ 
                background: 'white', 
                border: '1px solid var(--border)', 
                borderRadius: '12px',
                fontSize: '12px'
              }}
            />
            <Line type="monotone" dataKey="predicted" stroke="#16A34A" strokeWidth={2.5} dot={{ fill: '#16A34A', r: 4 }} />
            <Line type="monotone" dataKey="actual" stroke="#059669" strokeWidth={2} strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* Key Factors */}
      <div>
        <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3">Key Influencing Factors</h4>
        <div className="space-y-2">
          {Object.entries(yieldPrediction.factorsAnalysis).map(([factor, importance], i) => (
            <motion.div
              key={factor}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between"
            >
              <span className="text-xs text-[var(--text-mid)] capitalize">
                {factor.replace('_', ' ')}
              </span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${importance}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                  />
                </div>
                <span className="text-xs font-bold text-green-600 min-w-0 w-8">{importance}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--border)]">
        <div className="text-xs text-[var(--text-light)]">
          Harvest estimate: <span className="font-medium">{yieldPrediction.harvestDate}</span>
        </div>
        <Calendar size={12} className="text-[var(--text-light)]" />
      </div>
    </Card>
  );
}

function IrrigationPanel() {
  const waterGauge = (irrigationRecommendation.waterStressRisk / 100) * 360;
  
  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
          <Droplets size={20} className="text-blue-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Irrigation Recommendation</h3>
          <p className="text-xs text-[var(--text-light)]">AI-optimized water management</p>
        </div>
      </div>
      
      {/* Water Stress Gauge */}
      <div className="relative mb-4">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-2xl font-black text-blue-600" style={{ fontFamily: 'Manrope' }}>
                {irrigationRecommendation.waterNeeded}mm
              </div>
              <div className="text-sm text-blue-700">Water needed</div>
            </div>
            <div className="relative w-16 h-16">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                <circle 
                  cx="32" cy="32" r="28" 
                  fill="none" 
                  stroke="rgba(59, 130, 246, 0.1)" 
                  strokeWidth="4"
                />
                <circle
                  cx="32" cy="32" r="28"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${waterGauge * 0.49} ${360 * 0.49}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-blue-600">
                  {irrigationRecommendation.waterStressRisk}%
                </span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-blue-600 font-medium">Next irrigation</div>
              <div className="text-blue-700">{irrigationRecommendation.nextIrrigationDate}</div>
            </div>
            <div>
              <div className="text-blue-600 font-medium">Frequency</div>
              <div className="text-blue-700 capitalize">{irrigationRecommendation.frequency}</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Efficiency Tips */}
      <div>
        <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3">Efficiency Tips</h4>
        <div className="space-y-2">
          {irrigationRecommendation.efficiencyTips.map((tip, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-2"
            >
              <CheckCircle size={12} className="text-blue-500 mt-0.5 shrink-0" />
              <span className="text-xs text-[var(--text-mid)] leading-relaxed">{tip}</span>
            </motion.div>
          ))}
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--border)]">
        <div className="text-xs text-[var(--text-light)]">
          Est. cost: <span className="font-medium text-blue-600">₹{irrigationRecommendation.costEstimate}</span>
        </div>
        <div className="text-xs text-[var(--text-light)]">
          Threshold: {irrigationRecommendation.soilMoistureThreshold}%
        </div>
      </div>
    </Card>
  );
}

function FertilizerRecommendationPanel() {
  const nutrientData = [
    { nutrient: 'Nitrogen (N)', needed: fertilizerRecommendation.nitrogen, color: '#16A34A', unit: 'kg/ha' },
    { nutrient: 'Phosphorus (P)', needed: fertilizerRecommendation.phosphorus, color: '#DC2626', unit: 'kg/ha' },
    { nutrient: 'Potassium (K)', needed: fertilizerRecommendation.potassium, color: '#7C3AED', unit: 'kg/ha' }
  ];
  
  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
          <Sparkles size={20} className="text-purple-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Fertilizer Recommendation</h3>
          <p className="text-xs text-[var(--text-light)]">Precision nutrient management</p>
        </div>
      </div>
      
      {/* Nutrient Requirements */}
      <div className="space-y-3 mb-4">
        {nutrientData.map((nutrient, i) => (
          <motion.div
            key={nutrient.nutrient}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg)]"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded"
                style={{ background: nutrient.color }}
              />
              <span className="text-sm font-medium text-[var(--text-dark)]">{nutrient.nutrient}</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold" style={{ color: nutrient.color }}>
                {nutrient.needed} {nutrient.unit}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Application Timeline */}
      <div className="mb-4">
        <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3">Application Schedule</h4>
        <div className="space-y-2">
          {fertilizerRecommendation.applicationTiming.map((timing, i) => (
            <motion.div
              key={timing.stage}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg)] text-xs"
            >
              <div>
                <div className="font-medium text-[var(--text-dark)]">{timing.stage}</div>
                <div className="text-[var(--text-light)]">
                  {timing.days === 0 ? 'Now' : `${timing.days} days from now`}
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-[var(--text-dark)]">
                  N: {timing.nPercent}% • P: {timing.pPercent}% • K: {timing.kPercent}%
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Cost Analysis */}
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl p-3">
        <h4 className="text-xs font-bold text-[var(--text-dark)] mb-2">Cost Analysis (per hectare)</h4>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <div className="text-amber-600 font-medium">Chemical</div>
            <div className="font-bold text-amber-700">₹{fertilizerRecommendation.costAnalysis.chemical}</div>
          </div>
          <div>
            <div className="text-green-600 font-medium">Organic</div>
            <div className="font-bold text-green-700">₹{fertilizerRecommendation.costAnalysis.organic}</div>
          </div>
          <div>
            <div className="text-blue-600 font-medium">Mixed</div>
            <div className="font-bold text-blue-700">₹{fertilizerRecommendation.costAnalysis.mixed}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function RiskAssessmentPanel() {
  const getRiskColor = (level: number) => {
    if (level >= 70) return '#DC2626';
    if (level >= 50) return '#D97706';
    if (level >= 30) return '#CA8A04';
    return '#16A34A';
  };
  
  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
          <AlertTriangle size={20} className="text-red-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Risk Assessment</h3>
          <p className="text-xs text-[var(--text-light)]">AI-powered risk analysis</p>
        </div>
      </div>
      
      <div className="space-y-3">
        {riskPredictions.map((risk, i) => (
          <motion.div
            key={risk.riskType}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="border border-[var(--border)] rounded-xl p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="font-medium text-[var(--text-dark)] text-sm">{risk.riskType}</div>
              <div className="flex items-center gap-2">
                <div className="text-xs font-bold" style={{ color: getRiskColor(risk.level) }}>
                  {risk.level}%
                </div>
                <div className="w-8 h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${risk.level}%`,
                      background: getRiskColor(risk.level)
                    }}
                  />
                </div>
              </div>
            </div>
            
            <div className="text-xs text-[var(--text-light)] mb-2">
              Risk window: {risk.timeHorizon} days • Probability: {(risk.probability * 100).toFixed(0)}%
            </div>
            
            {risk.factors.length > 0 && (
              <div className="mb-2">
                <div className="text-xs font-medium text-[var(--text-dark)] mb-1">Key Factors:</div>
                <div className="text-xs text-[var(--text-mid)] leading-relaxed">
                  {risk.factors.slice(0, 2).join(', ')}
                </div>
              </div>
            )}
            
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-[var(--text-light)]">Potential loss:</span>
                <span className="font-medium text-red-600 ml-1">₹{risk.economicImpact.potentialLoss}</span>
              </div>
              <div>
                <span className="text-[var(--text-light)]">Prevention:</span>
                <span className="font-medium text-green-600 ml-1">₹{risk.economicImpact.preventionCost || risk.economicImpact.mitigationCost || risk.economicImpact.controlCost}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

function ModelPerformancePanel() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Brain size={20} className="text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Model Performance</h3>
            <p className="text-xs text-[var(--text-light)]">AI model accuracy metrics</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--border)] transition-colors"
        >
          <RefreshCw size={14} className="text-[var(--text-mid)]" />
        </motion.button>
      </div>
      
      <div className="space-y-3">
        {modelPerformance.map((model, i) => (
          <motion.div
            key={model.model}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg)]"
          >
            <div>
              <div className="text-sm font-medium text-[var(--text-dark)]">{model.model}</div>
              <div className="text-xs text-[var(--text-light)]">Updated {model.lastUpdated}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-bold text-indigo-600">{model.accuracy}%</div>
                <div className="text-xs text-[var(--text-light)]">{model.confidence}</div>
              </div>
              <div className="w-2 h-8 bg-[var(--border)] rounded-full overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${model.accuracy}%` }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                  className="w-full bg-gradient-to-t from-indigo-500 to-indigo-600 rounded-full"
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function AIPredictionCenter() {
  return (
    <div className="space-y-6">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <TrendingUp size={24} className="mx-auto mb-2 text-green-500" />
            <div className="text-lg font-bold text-[var(--text-dark)]">4.8 t/ha</div>
            <div className="text-xs text-[var(--text-light)]">Predicted Yield</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <Droplets size={24} className="mx-auto mb-2 text-blue-500" />
            <div className="text-lg font-bold text-[var(--text-dark)]">28.5mm</div>
            <div className="text-xs text-[var(--text-light)]">Water Needed</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <Sparkles size={24} className="mx-auto mb-2 text-purple-500" />
            <div className="text-lg font-bold text-[var(--text-dark)]">45.2kg</div>
            <div className="text-xs text-[var(--text-light)]">Nitrogen Needed</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <AlertTriangle size={24} className="mx-auto mb-2 text-red-500" />
            <div className="text-lg font-bold text-[var(--text-dark)]">72%</div>
            <div className="text-xs text-[var(--text-light)]">Disease Risk</div>
          </div>
        </Card>
      </div>
      
      {/* Main Prediction Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <YieldPredictionCard />
          <FertilizerRecommendationPanel />
        </div>
        
        <div className="space-y-6">
          <IrrigationPanel />
          <RiskAssessmentPanel />
        </div>
      </div>
      
      {/* Model Performance */}
      <ModelPerformancePanel />
    </div>
  );
}