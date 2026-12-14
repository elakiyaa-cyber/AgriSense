/**
 * Advanced Satellite Intelligence Module
 * Interactive satellite maps, NDVI analysis, crop health monitoring
 */
import { motion } from 'framer-motion';
import {
  Satellite, MapPin, Layers, Target, TrendingUp,
  Calendar, Activity, Settings,
  RefreshCw, Eye, Maximize
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, RadialBarChart,
  RadialBar, Line
} from 'recharts';
import Card from './Card';
import { useState } from 'react';

// ── Mock Data ──────────────────────────────────────────────────────────────

const satelliteLayers = [
  {
    id: 'true_color',
    name: 'True Color',
    description: 'Natural color satellite imagery',
    active: true,
    acquisitionDate: '2024-03-22',
    cloudCover: 5.2,
    resolution: '10m'
  },
  {
    id: 'ndvi',
    name: 'NDVI Vegetation',
    description: 'Normalized Difference Vegetation Index',
    active: false,
    acquisitionDate: '2024-03-22',
    cloudCover: 5.2,
    resolution: '10m'
  },
  {
    id: 'false_color',
    name: 'False Color IR',
    description: 'Near-infrared composite',
    active: false,
    acquisitionDate: '2024-03-22',
    cloudCover: 5.2,
    resolution: '10m'
  },
  {
    id: 'moisture',
    name: 'Soil Moisture',
    description: 'Moisture content analysis',
    active: false,
    acquisitionDate: '2024-03-22',
    cloudCover: 5.2,
    resolution: '20m'
  },
  {
    id: 'terrain',
    name: 'Terrain',
    description: 'Digital elevation model',
    active: false,
    acquisitionDate: '2024-03-22',
    cloudCover: 0.0,
    resolution: '30m'
  }
];

const ndviTrendData = [
  { date: '2024-01-15', ndvi: 0.25, evi: 0.18, quality: 'good' },
  { date: '2024-01-20', ndvi: 0.28, evi: 0.21, quality: 'good' },
  { date: '2024-01-25', ndvi: 0.32, evi: 0.25, quality: 'fair' },
  { date: '2024-02-01', ndvi: 0.38, evi: 0.30, quality: 'good' },
  { date: '2024-02-05', ndvi: 0.45, evi: 0.36, quality: 'good' },
  { date: '2024-02-10', ndvi: 0.52, evi: 0.42, quality: 'good' },
  { date: '2024-02-15', ndvi: 0.58, evi: 0.47, quality: 'excellent' },
  { date: '2024-02-20', ndvi: 0.65, evi: 0.52, quality: 'excellent' },
  { date: '2024-02-25', ndvi: 0.68, evi: 0.55, quality: 'good' },
  { date: '2024-03-01', ndvi: 0.71, evi: 0.58, quality: 'good' },
  { date: '2024-03-05', ndvi: 0.74, evi: 0.61, quality: 'excellent' },
  { date: '2024-03-10', ndvi: 0.76, evi: 0.63, quality: 'good' },
  { date: '2024-03-15', ndvi: 0.73, evi: 0.60, quality: 'fair' },
  { date: '2024-03-20', ndvi: 0.75, evi: 0.62, quality: 'good' },
  { date: '2024-03-25', ndvi: 0.72, evi: 0.59, quality: 'excellent' }
];

const cropHealthZones = [
  { zone: 'High Vigor', percentage: 35.8, avgNdvi: 0.72, color: '#16A34A', recommendations: ['Maintain practices', 'Monitor pests'] },
  { zone: 'Moderate', percentage: 48.5, avgNdvi: 0.55, color: '#CA8A04', recommendations: ['Standard fertilizer', 'Regular irrigation'] },
  { zone: 'Stressed', percentage: 15.7, avgNdvi: 0.32, color: '#DC2626', recommendations: ['Increase irrigation', 'Check soil pH', 'Test nutrients'] }
];

const vegetationIndices = [
  { name: 'NDVI', value: 0.72, description: 'Vegetation health', color: '#16A34A', status: 'Excellent' },
  { name: 'EVI', value: 0.59, description: 'Enhanced vegetation', color: '#2563EB', status: 'Good' },
  { name: 'SAVI', value: 0.64, description: 'Soil adjusted', color: '#7C3AED', status: 'Good' },
  { name: 'MSAVI', value: 0.61, description: 'Modified soil adj.', color: '#DC2626', status: 'Good' }
];

// ── Components ─────────────────────────────────────────────────────────────

function SatelliteMap() {
  const [activeLayer, setActiveLayer] = useState('true_color');
  
  return (
    <Card className="relative overflow-hidden">
      {/* Map Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--green-light)] flex items-center justify-center">
            <Satellite size={16} className="text-[var(--green-primary)]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Satellite Intelligence</h3>
            <p className="text-xs text-[var(--text-light)]">Field boundary • 2.4 hectares</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--border)] transition-colors"
          >
            <RefreshCw size={14} className="text-[var(--text-mid)]" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--border)] transition-colors"
          >
            <Maximize size={14} className="text-[var(--text-mid)]" />
          </motion.button>
        </div>
      </div>
      
      {/* Mock Map Area */}
      <div className="relative h-80 bg-gradient-to-br from-green-50 to-emerald-100">
        {/* Simulated satellite imagery background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 via-emerald-300/30 to-green-500/20" />
        
        {/* Field boundary overlay */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 320">
          <defs>
            <pattern id="cropPattern" patternUnits="userSpaceOnUse" width="20" height="20">
              <rect width="20" height="20" fill="#16A34A" fillOpacity="0.1" />
              <circle cx="10" cy="10" r="2" fill="#16A34A" fillOpacity="0.3" />
            </pattern>
          </defs>
          
          {/* Field boundary */}
          <polygon
            points="80,60 320,60 320,260 80,260"
            fill="url(#cropPattern)"
            stroke="#16A34A"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          
          {/* Field center marker */}
          <circle cx="200" cy="160" r="4" fill="#16A34A" />
          <circle cx="200" cy="160" r="8" fill="none" stroke="#16A34A" strokeWidth="2" />
          
          {/* Sample points */}
          <circle cx="150" cy="120" r="3" fill="#CA8A04" />
          <circle cx="250" cy="200" r="3" fill="#DC2626" />
          <circle cx="180" cy="220" r="3" fill="#16A34A" />
        </svg>
        
        {/* Map overlays */}
        <div className="absolute top-4 left-4">
          <div className="bg-white/90 backdrop-blur rounded-lg p-2 shadow-sm">
            <div className="flex items-center gap-1 text-xs">
              <MapPin size={12} className="text-[var(--green-primary)]" />
              <span className="font-medium">28.614°N, 77.209°E</span>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-4 left-4">
          <div className="bg-white/90 backdrop-blur rounded-lg p-2 shadow-sm">
            <div className="text-xs">
              <div className="font-medium mb-1">Legend</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span>High Vigor (NDVI &gt;0.7)</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded bg-amber-500" />
                <span>Moderate (NDVI 0.4-0.7)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-500" />
                <span>Stressed (NDVI &lt;0.4)</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scale bar */}
        <div className="absolute bottom-4 right-4">
          <div className="bg-white/90 backdrop-blur rounded-lg p-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-8 h-0.5 bg-black" />
              <span>100m</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Layer Controls */}
      <div className="p-4 border-t border-[var(--border)] bg-[var(--bg)]">
        <div className="flex items-center gap-2 mb-3">
          <Layers size={14} className="text-[var(--text-mid)]" />
          <span className="text-xs font-medium text-[var(--text-mid)]">Satellite Layers</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {satelliteLayers.map((layer) => (
            <motion.button
              key={layer.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveLayer(layer.id)}
              className={`p-2 rounded-lg text-left transition-all ${
                activeLayer === layer.id
                  ? 'bg-[var(--green-primary)] text-white shadow-sm'
                  : 'bg-white hover:bg-[var(--green-light)] border border-[var(--border)]'
              }`}
            >
              <div className="text-xs font-medium truncate">{layer.name}</div>
              <div className="text-[10px] opacity-80 truncate">{layer.resolution}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function NDVITrendChart() {
  const ChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    
    const data = payload[0]?.payload;
    return (
      <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
        <div className="font-semibold text-[var(--text-dark)] mb-2">{label}</div>
        <div className="space-y-1">
          <div className="flex justify-between gap-4">
            <span className="text-green-600">NDVI</span>
            <span className="font-bold">{data?.ndvi?.toFixed(3)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-blue-600">EVI</span>
            <span className="font-bold">{data?.evi?.toFixed(3)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[var(--text-light)]">Quality</span>
            <span className={`font-medium capitalize ${
              data?.quality === 'excellent' ? 'text-green-600' :
              data?.quality === 'good' ? 'text-blue-600' : 'text-amber-600'
            }`}>{data?.quality}</span>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">NDVI Trend Analysis</h3>
          <p className="text-xs text-[var(--text-light)]">90-day vegetation health timeline</p>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-green-500" />
          <span className="text-xs font-medium text-green-600">+18% growth</span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={ndviTrendData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="ndviGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16A34A" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="eviGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false}
            tickFormatter={(date) => new Date(date).getDate().toString()}
          />
          <YAxis 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false}
            domain={[0, 1]}
          />
          <Tooltip content={<ChartTooltip />} />
          <Area 
            type="monotone" 
            dataKey="ndvi" 
            name="NDVI" 
            stroke="#16A34A" 
            fill="url(#ndviGradient)" 
            strokeWidth={2.5}
            dot={{ fill: '#16A34A', r: 3, strokeWidth: 2, stroke: 'white' }}
          />
          <Line 
            type="monotone" 
            dataKey="evi" 
            name="EVI" 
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
            <span className="text-[var(--text-light)]">NDVI</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-0.5 bg-blue-500" />
            <span className="text-[var(--text-light)]">EVI</span>
          </div>
        </div>
        <div className="text-xs text-[var(--text-light)]">
          Current: <span className="font-bold text-green-600">0.72 NDVI</span>
        </div>
      </div>
    </Card>
  );
}

function CropHealthAnalysis() {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
          <Activity size={16} className="text-green-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Crop Health Analysis</h3>
          <p className="text-xs text-[var(--text-light)]">AI-powered vegetation assessment</p>
        </div>
      </div>
      
      {/* Overall Health Score */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-green-600" style={{ fontFamily: 'Manrope' }}>
              85%
            </div>
            <div className="text-sm font-medium text-green-700">Health Score</div>
            <div className="text-xs text-green-600">Excellent condition</div>
          </div>
          <div className="w-16 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={[{ value: 85 }]}>
                <RadialBar dataKey="value" cornerRadius={8} fill="#16A34A" />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Vegetation Indices */}
      <div className="space-y-3 mb-4">
        <h4 className="text-xs font-bold text-[var(--text-dark)] uppercase tracking-wider">Vegetation Indices</h4>
        {vegetationIndices.map((index, i) => (
          <motion.div
            key={index.name}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                style={{ background: index.color }}
              >
                {index.name.substring(0, 2)}
              </div>
              <div>
                <div className="text-sm font-medium text-[var(--text-dark)]">{index.name}</div>
                <div className="text-xs text-[var(--text-light)]">{index.description}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold" style={{ color: index.color }}>{index.value}</div>
              <div className="text-xs text-[var(--text-light)]">{index.status}</div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Management Zones */}
      <div>
        <h4 className="text-xs font-bold text-[var(--text-dark)] uppercase tracking-wider mb-3">Management Zones</h4>
        <div className="space-y-2">
          {cropHealthZones.map((zone, i) => (
            <motion.div
              key={zone.zone}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)]"
            >
              <div className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded"
                  style={{ background: zone.color }}
                />
                <div>
                  <div className="text-sm font-medium text-[var(--text-dark)]">{zone.zone}</div>
                  <div className="text-xs text-[var(--text-light)]">NDVI: {zone.avgNdvi}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-[var(--text-dark)]">{zone.percentage}%</div>
                <div className="text-xs text-[var(--text-light)]">of field</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function SatelliteStats() {
  const stats = [
    { label: 'Field Area', value: '2.4 ha', icon: Target, color: 'green' },
    { label: 'Cloud Cover', value: '5.2%', icon: Eye, color: 'blue' },
    { label: 'Resolution', value: '10m', icon: Settings, color: 'purple' },
    { label: 'Updated', value: '3 days ago', icon: Calendar, color: 'amber' }
  ];
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm"
        >
          <div className="flex items-start justify-between mb-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              stat.color === 'green' ? 'bg-green-100' :
              stat.color === 'blue' ? 'bg-blue-100' :
              stat.color === 'purple' ? 'bg-purple-100' : 'bg-amber-100'
            }`}>
              <stat.icon size={16} className={`${
                stat.color === 'green' ? 'text-green-600' :
                stat.color === 'blue' ? 'text-blue-600' :
                stat.color === 'purple' ? 'text-purple-600' : 'text-amber-600'
              }`} />
            </div>
          </div>
          <div className="text-lg font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
            {stat.value}
          </div>
          <div className="text-xs text-[var(--text-light)]">{stat.label}</div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function SatelliteIntelligence() {
  return (
    <div className="space-y-6">
      <SatelliteStats />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SatelliteMap />
        </div>
        <div>
          <CropHealthAnalysis />
        </div>
      </div>
      
      <NDVITrendChart />
    </div>
  );
}