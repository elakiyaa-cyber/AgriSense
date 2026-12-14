import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Leaf, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Beaker,
  TrendingUp,
  Calendar,
  Shield,
  Target,
  FlaskConical,
  Sprout
} from 'lucide-react';
import Card from './Card';

interface NutrientLevel {
  name: string;
  current: number;
  optimal: number;
  status: 'low' | 'optimal' | 'high';
  unit: string;
}

interface FertilizerRecommendation {
  type: 'organic' | 'chemical';
  name: string;
  quantity: number;
  unit: string;
  applicationTime: string;
  method: string;
  nutrients: { N: number; P: number; K: number };
  cost: number;
  benefits: string[];
  precautions: string[];
}

const mockNutrients: NutrientLevel[] = [
  { name: 'Nitrogen (N)', current: 35, optimal: 45, status: 'low', unit: 'ppm' },
  { name: 'Phosphorus (P)', current: 28, optimal: 25, status: 'optimal', unit: 'ppm' },
  { name: 'Potassium (K)', current: 180, optimal: 200, status: 'low', unit: 'ppm' },
  { name: 'pH Level', current: 6.2, optimal: 6.8, status: 'low', unit: '' },
  { name: 'Organic Matter', current: 2.1, optimal: 3.0, status: 'low', unit: '%' },
  { name: 'Calcium (Ca)', current: 85, optimal: 80, status: 'optimal', unit: 'ppm' }
];

const mockRecommendations: FertilizerRecommendation[] = [
  {
    type: 'organic',
    name: 'Vermicompost + Neem Cake',
    quantity: 500,
    unit: 'kg/acre',
    applicationTime: '2 weeks before sowing',
    method: 'Broadcasting and soil incorporation',
    nutrients: { N: 12, P: 8, K: 15 },
    cost: 3200,
    benefits: [
      'Improves soil structure and water retention',
      'Provides slow-release nutrients for 4-6 months',
      'Enhances beneficial microbial activity',
      'Natural pest deterrent properties'
    ],
    precautions: [
      'Apply during cooler hours to prevent nutrient loss',
      'Ensure proper soil moisture before application',
      'Mix thoroughly with soil to depth of 6 inches'
    ]
  },
  {
    type: 'chemical',
    name: 'NPK 20:10:15 + Micronutrients',
    quantity: 150,
    unit: 'kg/acre',
    applicationTime: 'Split application: 50% at sowing, 50% at tillering',
    method: 'Band placement 3-4 cm from plant row',
    nutrients: { N: 20, P: 10, K: 15 },
    cost: 2800,
    benefits: [
      'Quick nutrient availability for rapid growth',
      'Precise nutrient ratios for rice cultivation',
      'Enhanced root development and tillering',
      'Improved grain filling and yield quality'
    ],
    precautions: [
      'Do not apply during high temperature (&gt;35°C)',
      'Maintain adequate soil moisture during application',
      'Wear protective equipment during handling',
      'Avoid direct contact with plant foliage'
    ]
  }
];

export default function FertilizerAdvisor() {
  const [nutrients] = useState<NutrientLevel[]>(mockNutrients);
  const [recommendations] = useState<FertilizerRecommendation[]>(mockRecommendations);
  const [selectedType, setSelectedType] = useState<'all' | 'organic' | 'chemical'>('all');
  const [showDetails, setShowDetails] = useState<string | null>(null);

  const getStatusColor = (status: NutrientLevel['status']) => {
    switch (status) {
      case 'low': return 'text-red-600 bg-red-50';
      case 'high': return 'text-amber-600 bg-amber-50';
      default: return 'text-[var(--green-primary)] bg-[var(--green-light)]';
    }
  };

  const getStatusIcon = (status: NutrientLevel['status']) => {
    switch (status) {
      case 'low': return <AlertTriangle size={16} className="text-red-600" />;
      case 'high': return <TrendingUp size={16} className="text-amber-600" />;
      default: return <CheckCircle size={16} className="text-[var(--green-primary)]" />;
    }
  };

  const filteredRecommendations = selectedType === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.type === selectedType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-12 bg-[var(--green-light)] flex items-center justify-center">
          <FlaskConical size={20} className="text-[var(--green-primary)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-dark)]">Fertilizer Advisor</h2>
          <p className="text-sm text-[var(--text-light)]">AI-powered nutrient management and fertilizer recommendations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Soil Nutrient Analysis */}
        <Card className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <Beaker size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Soil Nutrient Analysis</h3>
            <span className="ml-auto text-xs px-2 py-1 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-medium">
              Last Updated: Today
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nutrients.map((nutrient, idx) => (
              <motion.div
                key={nutrient.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="border border-[var(--border)] rounded-12 p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(nutrient.status)}
                    <span className="font-medium text-[var(--text-dark)]">{nutrient.name}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(nutrient.status)}`}>
                    {nutrient.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-light)]">Current</span>
                    <span className="font-medium text-[var(--text-dark)]">
                      {nutrient.current}{nutrient.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-light)]">Optimal</span>
                    <span className="font-medium text-[var(--green-primary)]">
                      {nutrient.optimal}{nutrient.unit}
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="relative">
                    <div className="w-full bg-[var(--border)] rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((nutrient.current / nutrient.optimal) * 100, 100)}%` }}
                        transition={{ duration: 0.8, delay: 0.5 + idx * 0.1 }}
                        className={`h-2 rounded-full ${
                          nutrient.status === 'low' ? 'bg-red-500' :
                          nutrient.status === 'high' ? 'bg-amber-500' : 'bg-[var(--green-primary)]'
                        }`}
                      />
                    </div>
                    {/* Optimal line indicator */}
                    <div className="absolute top-0 h-2 w-0.5 bg-[var(--green-primary)] rounded-full left-full transform -translate-x-0.5 opacity-50" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Soil Health Summary */}
          <div className="bg-gradient-to-r from-[var(--green-light)] to-[var(--green-light)]/50 rounded-12 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Target size={18} className="text-[var(--green-primary)]" />
              <h4 className="font-semibold text-[var(--green-primary)]">Soil Health Summary</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-[var(--green-primary)]/80 mb-1">Overall Score</div>
                <div className="text-xl font-bold text-[var(--green-primary)]">74/100</div>
              </div>
              <div>
                <div className="text-[var(--green-primary)]/80 mb-1">Primary Deficiency</div>
                <div className="font-semibold text-[var(--green-primary)]">Nitrogen & Potassium</div>
              </div>
              <div>
                <div className="text-[var(--green-primary)]/80 mb-1">Recommended Action</div>
                <div className="font-semibold text-[var(--green-primary)]">Organic + Chemical Mix</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="space-y-6">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Nutrient Status</h3>
          </div>

          <div className="space-y-4">
            {/* Nutrient Status Cards */}
            {['Nitrogen', 'Phosphorus', 'Potassium'].map((nutrient, idx) => {
              const data = nutrients.find(n => n.name.includes(nutrient));
              if (!data) return null;
              
              return (
                <motion.div
                  key={nutrient}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-10 bg-[var(--bg)]"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      data.status === 'low' ? 'bg-red-100' :
                      data.status === 'high' ? 'bg-amber-100' : 'bg-[var(--green-light)]'
                    }`}>
                      <Sprout size={16} className={
                        data.status === 'low' ? 'text-red-600' :
                        data.status === 'high' ? 'text-amber-600' : 'text-[var(--green-primary)]'
                      } />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--text-dark)] text-sm">{nutrient}</div>
                      <div className="text-xs text-[var(--text-light)]">{data.current}{data.unit}</div>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                    {data.status}
                  </div>
                </motion.div>
              );
            })}

            {/* Application Timeline */}
            <div className="space-y-3 pt-4 border-t border-[var(--border)]">
              <h4 className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                <Calendar size={16} className="text-[var(--green-primary)]" />
                Application Timeline
              </h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-2 h-2 bg-[var(--green-primary)] rounded-full"></div>
                  <span className="text-[var(--text-light)]">Pre-sowing: Organic fertilizer</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-[var(--text-light)]">Sowing: 50% NPK application</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span className="text-[var(--text-light)]">Tillering: Remaining NPK</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-[var(--text-light)]">Flowering: Micronutrient spray</span>
                </div>
              </div>
            </div>

            {/* Weather Alert */}
            <div className="bg-amber-50 border border-amber-200 rounded-10 p-3">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} className="text-amber-600" />
                <span className="text-sm font-medium text-amber-800">Weather Alert</span>
              </div>
              <p className="text-xs text-amber-700">
                Heavy rain expected in 3 days. Delay fertilizer application to prevent nutrient leaching.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Fertilizer Recommendations */}
      <Card className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf size={18} className="text-[var(--green-primary)]" />
            <h3 className="font-semibold text-[var(--text-dark)]">Fertilizer Recommendations</h3>
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'organic', 'chemical'] as const).map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-8 transition-colors ${
                  selectedType === type
                    ? 'bg-[var(--green-primary)] text-white'
                    : 'bg-[var(--bg)] text-[var(--text-light)] hover:bg-[var(--green-light)]'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecommendations.map((rec, idx) => (
            <motion.div
              key={rec.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="border border-[var(--border)] rounded-12 p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rec.type === 'organic' 
                        ? 'bg-[var(--green-light)] text-[var(--green-primary)]' 
                        : 'bg-blue-50 text-blue-600'
                    }`}>
                      {rec.type}
                    </span>
                  </div>
                  <h4 className="font-semibold text-[var(--text-dark)] mb-1">{rec.name}</h4>
                  <p className="text-sm text-[var(--text-light)]">{rec.quantity} {rec.unit}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[var(--green-primary)]">₹{rec.cost.toLocaleString()}</div>
                  <p className="text-xs text-[var(--text-light)]">per acre</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={14} className="text-[var(--green-primary)]" />
                    <span className="text-sm font-medium text-[var(--text-dark)]">Application</span>
                  </div>
                  <p className="text-xs text-[var(--text-light)] ml-5">{rec.applicationTime}</p>
                  <p className="text-xs text-[var(--text-light)] ml-5 mt-1"><strong>Method:</strong> {rec.method}</p>
                </div>

                {/* NPK Content */}
                <div>
                  <span className="text-sm font-medium text-[var(--text-dark)] mb-2 block">Nutrient Content</span>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-[var(--bg)] rounded-8">
                      <div className="text-xs text-[var(--text-light)]">N</div>
                      <div className="font-bold text-[var(--text-dark)]">{rec.nutrients.N}%</div>
                    </div>
                    <div className="text-center p-2 bg-[var(--bg)] rounded-8">
                      <div className="text-xs text-[var(--text-light)]">P</div>
                      <div className="font-bold text-[var(--text-dark)]">{rec.nutrients.P}%</div>
                    </div>
                    <div className="text-center p-2 bg-[var(--bg)] rounded-8">
                      <div className="text-xs text-[var(--text-light)]">K</div>
                      <div className="font-bold text-[var(--text-dark)]">{rec.nutrients.K}%</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowDetails(showDetails === rec.name ? null : rec.name)}
                  className="w-full text-xs text-[var(--green-primary)] hover:text-[var(--green-primary)]/80 font-medium py-2"
                >
                  {showDetails === rec.name ? 'Hide Details' : 'View Benefits & Precautions'}
                </button>

                {showDetails === rec.name && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 pt-3 border-t border-[var(--border)]"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle size={14} className="text-[var(--green-primary)]" />
                        <span className="text-sm font-medium text-[var(--text-dark)]">Benefits</span>
                      </div>
                      <ul className="space-y-1">
                        {rec.benefits.slice(0, 3).map((benefit, i) => (
                          <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                            <span className="text-[var(--green-primary)] mt-0.5">•</span>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Shield size={14} className="text-amber-500" />
                        <span className="text-sm font-medium text-[var(--text-dark)]">Precautions</span>
                      </div>
                      <ul className="space-y-1">
                        {rec.precautions.slice(0, 3).map((precaution, i) => (
                          <li key={i} className="text-xs text-[var(--text-light)] flex items-start gap-1">
                            <span className="text-amber-500 mt-0.5">•</span>
                            {precaution}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
}