import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bug, 
  AlertTriangle, 
  Shield, 
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  Calendar,
  TrendingUp,
  Zap,
  Clock,
  Target,
  Eye,
  FlaskConical as Spray
} from 'lucide-react';
import Card, { StatCard } from './Card';

interface PestRisk {
  pest: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  probability: number;
  peakSeason: string;
  affectedCrops: string[];
  weatherFactors: {
    temperature: number;
    humidity: number;
    rainfall: number;
  };
  symptoms: string[];
  prevention: string[];
}

interface WeatherImpact {
  factor: string;
  current: number;
  optimal: number;
  impact: 'favorable' | 'neutral' | 'unfavorable';
  icon: React.ComponentType<{ size: number; className?: string }>;
}

const mockPestRisks: PestRisk[] = [
  {
    pest: 'Brown Planthopper',
    riskLevel: 'high',
    probability: 78,
    peakSeason: 'Next 2-3 weeks',
    affectedCrops: ['Rice', 'Wheat'],
    weatherFactors: {
      temperature: 28,
      humidity: 85,
      rainfall: 120
    },
    symptoms: [
      'Yellowing and wilting of leaves',
      'Stunted plant growth',
      'Honeydew secretion on leaves',
      'Hopper burn symptoms'
    ],
    prevention: [
      'Use light traps for monitoring',
      'Apply neem-based insecticides',
      'Maintain proper field drainage',
      'Remove alternate host weeds'
    ]
  },
  {
    pest: 'Stem Borer',
    riskLevel: 'medium',
    probability: 45,
    peakSeason: 'Peak in 4-5 weeks',
    affectedCrops: ['Rice', 'Sugarcane'],
    weatherFactors: {
      temperature: 26,
      humidity: 70,
      rainfall: 80
    },
    symptoms: [
      'Dead hearts in young plants',
      'White ears in mature plants',
      'Frass near stem entrance holes',
      'Reduced tillering'
    ],
    prevention: [
      'Release egg parasitoid Trichogramma',
      'Use pheromone traps',
      'Apply granular insecticides',
      'Avoid excessive nitrogen fertilization'
    ]
  },
  {
    pest: 'Aphids',
    riskLevel: 'medium',
    probability: 52,
    peakSeason: 'Active now - Next 2 weeks',
    affectedCrops: ['Wheat', 'Mustard', 'Pea'],
    weatherFactors: {
      temperature: 22,
      humidity: 60,
      rainfall: 40
    },
    symptoms: [
      'Curling and yellowing of leaves',
      'Sticky honeydew on plant surface',
      'Reduced plant vigor',
      'Transmission of viral diseases'
    ],
    prevention: [
      'Spray neem oil solution',
      'Encourage beneficial insects',
      'Use reflective mulch',
      'Regular monitoring with sticky traps'
    ]
  },
  {
    pest: 'Bollworm',
    riskLevel: 'low',
    probability: 25,
    peakSeason: 'Expected in 6-8 weeks',
    affectedCrops: ['Cotton', 'Tomato', 'Chilli'],
    weatherFactors: {
      temperature: 30,
      humidity: 55,
      rainfall: 60
    },
    symptoms: [
      'Damaged bolls and fruits',
      'Entry holes in flowers and fruits',
      'Frass around feeding sites',
      'Premature fruit drop'
    ],
    prevention: [
      'Use Bt cotton varieties',
      'Deploy pheromone traps',
      'Apply NPV (Nuclear Polyhedrosis Virus)',
      'Practice intercropping with marigold'
    ]
  }
];

const weatherImpacts: WeatherImpact[] = [
  {
    factor: 'Temperature',
    current: 28,
    optimal: 25,
    impact: 'unfavorable',
    icon: Thermometer
  },
  {
    factor: 'Humidity',
    current: 85,
    optimal: 60,
    impact: 'unfavorable',
    icon: Droplets
  },
  {
    factor: 'Rainfall',
    current: 120,
    optimal: 80,
    impact: 'unfavorable',
    icon: Droplets
  },
  {
    factor: 'Wind Speed',
    current: 12,
    optimal: 15,
    impact: 'favorable',
    icon: Wind
  }
];

export default function PestRiskForecast() {
  const [pestRisks] = useState<PestRisk[]>(mockPestRisks);
  const [selectedPest, setSelectedPest] = useState<string | null>(null);
  const [animatedRisk, setAnimatedRisk] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const highestRisk = Math.max(...pestRisks.map(p => p.probability));
      setAnimatedRisk(highestRisk);
    }, 500);
    return () => clearTimeout(timer);
  }, [pestRisks]);

  const getRiskColor = (level: PestRisk['riskLevel']) => {
    switch (level) {
      case 'critical': return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
      case 'high': return { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' };
      case 'medium': return { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' };
      default: return { bg: 'bg-[var(--green-light)]', text: 'text-[var(--green-primary)]', border: 'border-[var(--green-primary)]/20' };
    }
  };

  const getImpactColor = (impact: WeatherImpact['impact']) => {
    switch (impact) {
      case 'unfavorable': return 'text-red-600 bg-red-50';
      case 'neutral': return 'text-amber-600 bg-amber-50';
      default: return 'text-[var(--green-primary)] bg-[var(--green-light)]';
    }
  };

  const overallRiskLevel = pestRisks.reduce((max, pest) => {
    const levels = { low: 1, medium: 2, high: 3, critical: 4 };
    return Math.max(max, levels[pest.riskLevel]);
  }, 0);

  const riskLevelText = ['', 'Low', 'Medium', 'High', 'Critical'][overallRiskLevel];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-12 bg-red-50 flex items-center justify-center">
          <Bug size={20} className="text-red-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-dark)]">Pest Risk Forecast</h2>
          <p className="text-sm text-[var(--text-light)]">AI-powered pest prediction and prevention recommendations</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Overall Risk Level"
          value={riskLevelText}
          sub={`${Math.round(animatedRisk)}% probability`}
          icon={AlertTriangle}
          color={overallRiskLevel >= 3 ? 'red' : overallRiskLevel >= 2 ? 'amber' : 'green'}
          delay={0.1}
        />
        <StatCard
          label="Active Pests"
          value={pestRisks.filter(p => p.riskLevel !== 'low').length}
          sub="Requiring attention"
          icon={Bug}
          color="red"
          delay={0.2}
        />
        <StatCard
          label="Weather Impact"
          value="High"
          sub="Favorable for pest growth"
          icon={Thermometer}
          color="amber"
          delay={0.3}
        />
        <StatCard
          label="Next Inspection"
          value="2 days"
          sub="Field monitoring due"
          icon={Eye}
          color="blue"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pest Risk Analysis */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-red-600" />
              <h3 className="font-semibold text-[var(--text-dark)]">Pest Risk Analysis</h3>
            </div>
            <span className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded-full font-medium">
              Live Monitoring
            </span>
          </div>

          <div className="space-y-4">
            {pestRisks.map((pest, idx) => {
              const colors = getRiskColor(pest.riskLevel);
              const isSelected = selectedPest === pest.pest;
              
              return (
                <motion.div
                  key={pest.pest}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`border rounded-12 p-4 cursor-pointer transition-all ${
                    isSelected 
                      ? `${colors.border} ${colors.bg}` 
                      : 'border-[var(--border)] hover:border-red-200'
                  }`}
                  onClick={() => setSelectedPest(isSelected ? null : pest.pest)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${colors.bg}`}>
                        <Bug size={16} className={colors.text.replace('text-', 'text-')} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--text-dark)] mb-1">{pest.pest}</h4>
                        <div className="flex items-center gap-4 text-sm text-[var(--text-light)]">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} />
                            {pest.peakSeason}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin size={12} />
                            {pest.affectedCrops.join(', ')}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                        {pest.riskLevel}
                      </span>
                      <div className="text-lg font-bold text-[var(--text-dark)] mt-1">
                        {pest.probability}%
                      </div>
                    </div>
                  </div>

                  {/* Risk Progress Bar */}
                  <div className="mb-3">
                    <div className="w-full bg-[var(--border)] rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pest.probability}%` }}
                        transition={{ duration: 0.8, delay: 0.5 + idx * 0.1 }}
                        className={`h-2 rounded-full ${
                          pest.riskLevel === 'critical' ? 'bg-red-600' :
                          pest.riskLevel === 'high' ? 'bg-red-500' :
                          pest.riskLevel === 'medium' ? 'bg-amber-500' : 'bg-[var(--green-primary)]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Weather Conditions */}
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="flex items-center gap-1">
                      <Thermometer size={12} className="text-[var(--text-light)]" />
                      <span className="text-[var(--text-light)]">{pest.weatherFactors.temperature}°C</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets size={12} className="text-[var(--text-light)]" />
                      <span className="text-[var(--text-light)]">{pest.weatherFactors.humidity}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets size={12} className="text-[var(--text-light)]" />
                      <span className="text-[var(--text-light)]">{pest.weatherFactors.rainfall}mm</span>
                    </div>
                  </div>

                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-[var(--border)] space-y-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Eye size={14} className="text-[var(--text-dark)]" />
                          <span className="text-sm font-medium text-[var(--text-dark)]">Symptoms to Watch For</span>
                        </div>
                        <ul className="space-y-1">
                          {pest.symptoms.map((symptom, i) => (
                            <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                              <span className="text-red-500 mt-0.5">•</span>
                              {symptom}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Shield size={14} className="text-[var(--green-primary)]" />
                          <span className="text-sm font-medium text-[var(--text-dark)]">Prevention Measures</span>
                        </div>
                        <ul className="space-y-1">
                          {pest.prevention.map((measure, i) => (
                            <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                              <span className="text-[var(--green-primary)] mt-0.5">•</span>
                              {measure}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </Card>

        {/* Weather Impact & Controls */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-amber-600" />
            <h3 className="font-semibold text-[var(--text-dark)]">Weather Impact</h3>
          </div>

          <div className="space-y-4">
            {weatherImpacts.map((weather, idx) => (
              <motion.div
                key={weather.factor}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center justify-between p-3 rounded-10 bg-[var(--bg)]"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    weather.impact === 'unfavorable' ? 'bg-red-100' :
                    weather.impact === 'neutral' ? 'bg-amber-100' : 'bg-[var(--green-light)]'
                  }`}>
                    <weather.icon size={16} className={
                      weather.impact === 'unfavorable' ? 'text-red-600' :
                      weather.impact === 'neutral' ? 'text-amber-600' : 'text-[var(--green-primary)]'
                    } />
                  </div>
                  <div>
                    <div className="font-medium text-[var(--text-dark)] text-sm">{weather.factor}</div>
                    <div className="text-xs text-[var(--text-light)]">{weather.current}°C / {weather.optimal}°C optimal</div>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(weather.impact)}`}>
                  {weather.impact}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Action Items */}
          <div className="space-y-3 pt-4 border-t border-[var(--border)]">
            <h4 className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
              <Clock size={16} className="text-[var(--green-primary)]" />
              Immediate Actions
            </h4>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-2 bg-red-50 rounded-8">
                <AlertTriangle size={14} className="text-red-600 mt-0.5" />
                <div className="text-xs">
                  <div className="font-medium text-red-800 mb-1">High Priority</div>
                  <div className="text-red-700">Install pheromone traps for Brown Planthopper monitoring</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-2 bg-amber-50 rounded-8">
                <Spray size={14} className="text-amber-600 mt-0.5" />
                <div className="text-xs">
                  <div className="font-medium text-amber-800 mb-1">Medium Priority</div>
                  <div className="text-amber-700">Apply neem oil spray as preventive measure for aphids</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-2 bg-blue-50 rounded-8">
                <Eye size={14} className="text-blue-600 mt-0.5" />
                <div className="text-xs">
                  <div className="font-medium text-blue-800 mb-1">Monitoring</div>
                  <div className="text-blue-700">Increase field inspection frequency to every 2 days</div>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Forecast */}
          <div className="bg-gradient-to-r from-amber-50 to-amber-50/50 rounded-12 p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-amber-600" />
              <span className="text-sm font-semibold text-amber-600">7-Day Forecast</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-light)]">Days 1-3</span>
                <span className="font-medium text-red-600">High Risk Period</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-light)]">Days 4-5</span>
                <span className="font-medium text-amber-600">Moderate Risk</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-light)]">Days 6-7</span>
                <span className="font-medium text-[var(--green-primary)]">Lower Risk</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-amber-200">
              <div className="flex items-start gap-2">
                <Droplets size={14} className="text-amber-600 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Expected rainfall will increase humidity, creating favorable conditions for pest breeding.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}