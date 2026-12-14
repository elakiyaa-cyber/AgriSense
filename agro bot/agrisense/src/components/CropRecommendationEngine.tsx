import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Sprout as Seedling, 
  TrendingUp, 
  DollarSign, 
  Lightbulb, 
  Thermometer,
  Droplets,
  Zap,
  MapPin,
  Calculator,
  CheckCircle
} from 'lucide-react';
import Card from './Card';

interface SoilData {
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
}

interface CropRecommendation {
  crop: string;
  confidence: number;
  expectedProfit: number;
  growingDays: number;
  waterRequirement: string;
  tips: string[];
  reasons: string[];
}

const mockRecommendations: CropRecommendation[] = [
  {
    crop: 'Rice',
    confidence: 94,
    expectedProfit: 45000,
    growingDays: 120,
    waterRequirement: 'High',
    tips: [
      'Plant during monsoon season for optimal water availability',
      'Use hybrid varieties for better yield',
      'Apply nitrogen fertilizer in split doses'
    ],
    reasons: [
      'Ideal pH level for rice cultivation',
      'High rainfall supports growth',
      'Soil nutrients are well-balanced'
    ]
  },
  {
    crop: 'Wheat',
    confidence: 87,
    expectedProfit: 38000,
    growingDays: 110,
    waterRequirement: 'Medium',
    tips: [
      'Sow seeds in November for winter crop',
      'Ensure proper drainage',
      'Monitor for rust diseases'
    ],
    reasons: [
      'Temperature suitable for wheat',
      'Good phosphorus content',
      'Moderate water requirement matches conditions'
    ]
  },
  {
    crop: 'Cotton',
    confidence: 82,
    expectedProfit: 52000,
    growingDays: 180,
    waterRequirement: 'Medium-High',
    tips: [
      'Plant after soil temperature reaches 18°C',
      'Use drip irrigation for water efficiency',
      'Monitor for bollworm infestation'
    ],
    reasons: [
      'High potassium content ideal for cotton',
      'Temperature within optimal range',
      'Good market demand expected'
    ]
  }
];

export default function CropRecommendationEngine() {
  const [soilData, setSoilData] = useState<SoilData>({
    ph: 6.8,
    nitrogen: 45,
    phosphorus: 25,
    potassium: 180,
    temperature: 28,
    humidity: 65,
    rainfall: 120
  });
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2500)); // Simulate AI analysis
    setIsAnalyzing(false);
    setShowResults(true);
  };

  const updateSoilData = (key: keyof SoilData, value: number) => {
    setSoilData(prev => ({ ...prev, [key]: value }));
    setShowResults(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-12 bg-[var(--green-light)] flex items-center justify-center">
          <Seedling size={20} className="text-[var(--green-primary)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-dark)]">AI Crop Recommendation</h2>
          <p className="text-sm text-[var(--text-light)]">Get personalized crop suggestions based on soil conditions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-[var(--border)]">
            <Calculator size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Soil & Environmental Data</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                Soil pH Level
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="4"
                  max="9"
                  value={soilData.ph}
                  onChange={(e) => updateSoilData('ph', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">pH</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                Nitrogen (N)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={soilData.nitrogen}
                  onChange={(e) => updateSoilData('nitrogen', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">ppm</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                Phosphorus (P)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={soilData.phosphorus}
                  onChange={(e) => updateSoilData('phosphorus', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">ppm</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                Potassium (K)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={soilData.potassium}
                  onChange={(e) => updateSoilData('potassium', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">ppm</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                <Thermometer size={12} className="inline mr-1" />
                Temperature
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={soilData.temperature}
                  onChange={(e) => updateSoilData('temperature', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">°C</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                <Droplets size={12} className="inline mr-1" />
                Humidity
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={soilData.humidity}
                  onChange={(e) => updateSoilData('humidity', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">%</div>
              </div>
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-medium text-[var(--text-light)] mb-2">
                Annual Rainfall
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="2000"
                  value={soilData.rainfall}
                  onChange={(e) => updateSoilData('rainfall', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-10 bg-[var(--bg-card)] text-[var(--text-dark)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--green-primary)]/20 focus:border-[var(--green-primary)]"
                />
                <div className="absolute right-3 top-2 text-xs text-[var(--text-light)]">mm</div>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full btn-primary relative overflow-hidden"
          >
            {isAnalyzing ? (
              <div className="flex items-center justify-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Zap size={16} />
                </motion.div>
                Analyzing Soil Conditions...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Zap size={16} />
                Get AI Recommendations
              </div>
            )}
          </motion.button>
        </Card>

        {/* Results Panel */}
        <Card className={`transition-all duration-500 ${showResults ? 'opacity-100' : 'opacity-40'}`}>
          <div className="flex items-center gap-2 pb-4 border-b border-[var(--border)]">
            <TrendingUp size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">AI Recommendations</h3>
            {showResults && (
              <span className="ml-auto text-xs px-2 py-1 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-medium">
                Analysis Complete
              </span>
            )}
          </div>

          {!showResults ? (
            <div className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--green-light)] flex items-center justify-center">
                <Seedling size={24} className="text-[var(--green-primary)]" />
              </div>
              <p className="text-sm text-[var(--text-light)]">Enter soil data and click "Get AI Recommendations" to see personalized crop suggestions</p>
            </div>
          ) : (
            <div className="space-y-4">
              {mockRecommendations.map((rec, idx) => (
                <motion.div
                  key={rec.crop}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="border border-[var(--border)] rounded-12 p-4 hover:border-[var(--green-primary)]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[var(--green-light)] flex items-center justify-center">
                        <Seedling size={16} className="text-[var(--green-primary)]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--text-dark)]">{rec.crop}</h4>
                        <div className="flex items-center gap-2 text-xs text-[var(--text-light)]">
                          <CheckCircle size={12} className="text-[var(--green-primary)]" />
                          {rec.confidence}% Confidence
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-[var(--green-primary)] font-semibold">
                        <DollarSign size={14} />
                        ₹{rec.expectedProfit.toLocaleString()}
                      </div>
                      <p className="text-xs text-[var(--text-light)]">Expected profit/acre</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs mb-3">
                    <div>
                      <span className="text-[var(--text-light)]">Growing Period:</span>
                      <span className="ml-1 font-medium text-[var(--text-dark)]">{rec.growingDays} days</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-light)]">Water Need:</span>
                      <span className="ml-1 font-medium text-[var(--text-dark)]">{rec.waterRequirement}</span>
                    </div>
                  </div>

                  {idx === 0 && (
                    <div className="space-y-3 mt-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Lightbulb size={14} className="text-[var(--green-primary)]" />
                          <span className="text-xs font-medium text-[var(--text-dark)]">Growing Tips</span>
                        </div>
                        <ul className="space-y-1">
                          {rec.tips.slice(0, 2).map((tip, i) => (
                            <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                              <span className="text-[var(--green-primary)] mt-0.5">•</span>
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin size={14} className="text-[var(--green-primary)]" />
                          <span className="text-xs font-medium text-[var(--text-dark)]">Why This Crop?</span>
                        </div>
                        <ul className="space-y-1">
                          {rec.reasons.slice(0, 2).map((reason, i) => (
                            <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                              <span className="text-[var(--green-primary)] mt-0.5">•</span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}