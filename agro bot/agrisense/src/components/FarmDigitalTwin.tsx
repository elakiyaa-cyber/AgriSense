/**
 * Farm Digital Twin
 * Complete digital representation with interactive satellite maps and real-time data
 */
import { motion } from 'framer-motion';
import {
  Map, Layers, Zap, Droplets, Thermometer, Target,
  MapPin, Maximize, Activity, Filter,
  BarChart3, TrendingUp, Satellite, Wifi
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import Card from './Card';
import { useState } from 'react';

// ── Mock Data ──────────────────────────────────────────────────────────────

const cropZones = [
  { 
    id: 'zone_1', 
    name: 'North Field', 
    crop: 'Paddy', 
    area: 1.2, 
    health: 85, 
    color: '#16A34A',
    coordinates: [[28.6139, 77.2090], [28.6142, 77.2093], [28.6140, 77.2095], [28.6137, 77.2092]]
  },
  { 
    id: 'zone_2', 
    name: 'South Field', 
    crop: 'Wheat', 
    area: 0.8, 
    health: 72, 
    color: '#CA8A04',
    coordinates: [[28.6137, 77.2092], [28.6140, 77.2095], [28.6135, 77.2096], [28.6134, 77.2091]]
  },
  { 
    id: 'zone_3', 
    name: 'East Field', 
    crop: 'Sugarcane', 
    area: 0.4, 
    health: 65, 
    color: '#DC2626',
    coordinates: [[28.6140, 77.2093], [28.6142, 77.2095], [28.6139, 77.2096], [28.6137, 77.2094]]
  }
];

const sensorLocations = [
  { id: 'ESP32_001', name: 'Field Center', lat: 28.6139, lng: 77.2093, status: 'online', battery: 87 },
  { id: 'ESP32_002', name: 'North Border', lat: 28.6141, lng: 77.2092, status: 'online', battery: 92 },
  { id: 'ESP32_003', name: 'South Border', lat: 28.6136, lng: 77.2094, status: 'warning', battery: 34 }
];

const irrigationLines = [
  { id: 'line_1', name: 'Main Line', status: 'active', flow: 25, pressure: 2.3 },
  { id: 'line_2', name: 'North Branch', status: 'active', flow: 15, pressure: 2.1 },
  { id: 'line_3', name: 'South Branch', status: 'maintenance', flow: 0, pressure: 0 }
];

const farmStatistics = {
  totalArea: 2.4,
  cultivatedArea: 2.2,
  avgHealth: 74,
  waterUsage: 125.5,
  energyConsumption: 45.2,
  yieldProjection: 8.2,
  carbonFootprint: 3.1,
  soilMoisture: 42
};

const layerOptions = [
  { id: 'satellite', name: 'Satellite', icon: Satellite, active: true },
  { id: 'ndvi', name: 'NDVI', icon: Activity, active: false },
  { id: 'moisture', name: 'Moisture', icon: Droplets, active: false },
  { id: 'temperature', name: 'Temperature', icon: Thermometer, active: false },
  { id: 'zones', name: 'Crop Zones', icon: Target, active: true },
  { id: 'sensors', name: 'Sensors', icon: Wifi, active: true }
];

const realtimeMetrics = [
  { time: '06:00', moisture: 48, temp: 25, humidity: 82 },
  { time: '08:00', moisture: 46, temp: 27, humidity: 78 },
  { time: '10:00', moisture: 44, temp: 29, humidity: 75 },
  { time: '12:00', moisture: 42, temp: 32, humidity: 68 },
  { time: '14:00', moisture: 40, temp: 35, humidity: 65 },
  { time: '16:00', moisture: 38, temp: 33, humidity: 70 },
  { time: '18:00', moisture: 39, temp: 30, humidity: 75 }
];

// ── Components ─────────────────────────────────────────────────────────────

function InteractiveMap() {
  const [_selectedLayer, setSelectedLayer] = useState('satellite');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  
  return (
    <Card className="relative overflow-hidden">
      {/* Map Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--green-light)] flex items-center justify-center">
            <Map size={16} className="text-[var(--green-primary)]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Farm Digital Twin</h3>
            <p className="text-xs text-[var(--text-light)]">{farmStatistics.totalArea} hectares • Real-time view</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--border)] transition-colors"
          >
            <Filter size={14} className="text-[var(--text-mid)]" />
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
      
      {/* Interactive Map Area */}
      <div className="relative h-96 bg-gradient-to-br from-green-50 to-emerald-100">
        {/* Simulated satellite background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-300/20 via-emerald-200/30 to-green-400/20" />
        
        {/* Farm boundary and zones */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 384">
          <defs>
            {/* Patterns for different zones */}
            <pattern id="paddyPattern" patternUnits="userSpaceOnUse" width="15" height="15">
              <rect width="15" height="15" fill="#16A34A" fillOpacity="0.1" />
              <circle cx="7.5" cy="7.5" r="2" fill="#16A34A" fillOpacity="0.3" />
            </pattern>
            <pattern id="wheatPattern" patternUnits="userSpaceOnUse" width="15" height="15">
              <rect width="15" height="15" fill="#CA8A04" fillOpacity="0.1" />
              <rect x="5" y="5" width="5" height="5" fill="#CA8A04" fillOpacity="0.3" />
            </pattern>
            <pattern id="sugarcanePattern" patternUnits="userSpaceOnUse" width="20" height="20">
              <rect width="20" height="20" fill="#DC2626" fillOpacity="0.1" />
              <line x1="0" y1="10" x2="20" y2="10" stroke="#DC2626" strokeWidth="2" strokeOpacity="0.3" />
            </pattern>
          </defs>
          
          {/* Crop Zones */}
          {cropZones.map((zone, i) => (
            <motion.g key={zone.id}>
              <polygon
                points={`${80 + i * 80},60 ${200 + i * 40},60 ${200 + i * 40},200 ${80 + i * 80},200`}
                fill={zone.id === 'zone_1' ? 'url(#paddyPattern)' : zone.id === 'zone_2' ? 'url(#wheatPattern)' : 'url(#sugarcanePattern)'}
                stroke={zone.color}
                strokeWidth="2"
                strokeDasharray="5,5"
                className={`cursor-pointer transition-all ${selectedZone === zone.id ? 'opacity-80' : 'hover:opacity-60'}`}
                onClick={() => setSelectedZone(selectedZone === zone.id ? null : zone.id)}
              />
              {/* Zone labels */}
              <text 
                x={140 + i * 60} 
                y={130} 
                textAnchor="middle" 
                fill={zone.color} 
                fontSize="10" 
                fontWeight="bold"
              >
                {zone.name}
              </text>
              <text 
                x={140 + i * 60} 
                y={145} 
                textAnchor="middle" 
                fill="#6B7280" 
                fontSize="8"
              >
                {zone.health}% Health
              </text>
            </motion.g>
          ))}
          
          {/* Sensor Locations */}
          {sensorLocations.map((sensor, i) => (
            <motion.g
              key={sensor.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.1 }}
            >
              <circle
                cx={120 + i * 80}
                cy={100 + i * 20}
                r="6"
                fill={sensor.status === 'online' ? '#16A34A' : '#DC2626'}
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer"
              />
              <circle
                cx={120 + i * 80}
                cy={100 + i * 20}
                r="12"
                fill="none"
                stroke={sensor.status === 'online' ? '#16A34A' : '#DC2626'}
                strokeWidth="1"
                opacity="0.5"
                className="animate-ping"
              />
            </motion.g>
          ))}
          
          {/* Irrigation Lines */}
          <g className="opacity-60">
            <line x1="80" y1="250" x2="320" y2="250" stroke="#2563EB" strokeWidth="3" strokeDasharray="8,4" />
            <line x1="120" y1="250" x2="120" y2="200" stroke="#2563EB" strokeWidth="2" strokeDasharray="6,3" />
            <line x1="240" y1="250" x2="240" y2="200" stroke="#DC2626" strokeWidth="2" strokeDasharray="6,3" />
          </g>
        </svg>
        
        {/* Map Overlays */}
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
              <div className="font-medium mb-1">Real-time Status</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>{sensorLocations.filter(s => s.status === 'online').length} sensors online</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span>{irrigationLines.filter(l => l.status === 'active').length} irrigation active</span>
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
          <span className="text-xs font-medium text-[var(--text-mid)]">Map Layers</span>
        </div>
        
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {layerOptions.map((layer) => {
            const Icon = layer.icon;
            return (
              <motion.button
                key={layer.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedLayer(layer.id)}
                className={`p-2 rounded-lg text-left transition-all ${
                  layer.active
                    ? 'bg-[var(--green-primary)] text-white shadow-sm'
                    : 'bg-white hover:bg-[var(--green-light)] border border-[var(--border)]'
                }`}
              >
                <Icon size={14} className="mb-1" />
                <div className="text-xs font-medium truncate">{layer.name}</div>
              </motion.button>
            );
          })}
        </div>
      </div>
      
      {/* Selected Zone Details */}
      {selectedZone && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-16 right-4 bg-white border border-[var(--border)] rounded-xl p-4 shadow-lg min-w-[200px]"
        >
          {(() => {
            const zone = cropZones.find(z => z.id === selectedZone);
            return zone ? (
              <div>
                <h4 className="text-sm font-bold text-[var(--text-dark)] mb-2">{zone.name}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-light)]">Crop:</span>
                    <span className="font-medium">{zone.crop}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-light)]">Area:</span>
                    <span className="font-medium">{zone.area} ha</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-light)]">Health:</span>
                    <span className="font-medium" style={{ color: zone.color }}>{zone.health}%</span>
                  </div>
                </div>
              </div>
            ) : null;
          })()}
        </motion.div>
      )}
    </Card>
  );
}

function FarmStatisticsPanel() {
  const stats = [
    { label: 'Total Area', value: `${farmStatistics.totalArea} ha`, icon: Target, color: 'green' },
    { label: 'Avg Health', value: `${farmStatistics.avgHealth}%`, icon: TrendingUp, color: 'green' },
    { label: 'Water Usage', value: `${farmStatistics.waterUsage}L`, icon: Droplets, color: 'blue' },
    { label: 'Yield Projection', value: `${farmStatistics.yieldProjection} t`, icon: BarChart3, color: 'purple' },
    { label: 'Energy Use', value: `${farmStatistics.energyConsumption} kWh`, icon: Zap, color: 'amber' },
    { label: 'Carbon Footprint', value: `${farmStatistics.carbonFootprint} tCO2`, icon: Activity, color: 'red' }
  ];
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              stat.color === 'green' ? 'bg-green-100' :
              stat.color === 'blue' ? 'bg-blue-100' :
              stat.color === 'purple' ? 'bg-purple-100' :
              stat.color === 'amber' ? 'bg-amber-100' : 'bg-red-100'
            }`}>
              <stat.icon size={16} className={`${
                stat.color === 'green' ? 'text-green-600' :
                stat.color === 'blue' ? 'text-blue-600' :
                stat.color === 'purple' ? 'text-purple-600' :
                stat.color === 'amber' ? 'text-amber-600' : 'text-red-600'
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

function RealtimeMetricsChart() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Real-time Metrics</h3>
          <p className="text-xs text-[var(--text-light)]">Live sensor data from digital twin</p>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[var(--text-light)]">Live</span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={realtimeMetrics} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
          <XAxis 
            dataKey="time" 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis 
            tick={{ fill: '#9CA3AF', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              background: 'white', 
              border: '1px solid var(--border)', 
              borderRadius: '12px',
              fontSize: '12px'
            }}
          />
          <Line 
            type="monotone" 
            dataKey="moisture" 
            name="Soil Moisture (%)" 
            stroke="#2563EB" 
            strokeWidth={2.5}
            dot={{ fill: '#2563EB', r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="temp" 
            name="Temperature (°C)" 
            stroke="#DC2626" 
            strokeWidth={2}
            dot={{ fill: '#DC2626', r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="humidity" 
            name="Humidity (%)" 
            stroke="#16A34A" 
            strokeWidth={2}
            strokeDasharray="5 5"
          />
        </LineChart>
      </ResponsiveContainer>
      
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-3 rounded bg-blue-500" />
            <span className="text-[var(--text-light)]">Soil Moisture</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-3 rounded bg-red-500" />
            <span className="text-[var(--text-light)]">Temperature</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-0.5 bg-green-500" />
            <span className="text-[var(--text-light)]">Humidity</span>
          </div>
        </div>
        <div className="text-xs text-[var(--text-light)]">
          Updated: <span className="font-medium">2 min ago</span>
        </div>
      </div>
    </Card>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function FarmDigitalTwin() {
  return (
    <div className="space-y-6">
      <FarmStatisticsPanel />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <InteractiveMap />
        </div>
        <div>
          <RealtimeMetricsChart />
        </div>
      </div>
    </div>
  );
}