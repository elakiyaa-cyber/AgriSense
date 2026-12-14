/**
 * IoT Sensor Dashboard
 * Real-time sensor monitoring with ESP32 integration support
 */
import { motion } from 'framer-motion';
import {
  Wifi, WifiOff, Battery, Thermometer, Droplets, Zap,
  Activity, AlertCircle, CheckCircle, Sun,
  MapPin, Calendar, TrendingUp, Signal
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
import Card from './Card';
import { useState, useEffect } from 'react';

// ── Mock Sensor Data ───────────────────────────────────────────────────────

const sensorNodes = [
  {
    id: 'ESP32_001',
    name: 'Field Center',
    location: { lat: 28.6139, lng: 77.2090 },
    batteryLevel: 87,
    signalStrength: -65, // dBm
    lastSeen: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    status: 'online',
    sensors: {
      soilMoisture: { value: 42.5, unit: '%', status: 'warning', threshold: 45 },
      temperature: { value: 28.3, unit: '°C', status: 'normal', threshold: 35 },
      humidity: { value: 68.2, unit: '%', status: 'normal', threshold: 80 },
      soilPH: { value: 6.8, unit: 'pH', status: 'normal', threshold: 7.5 },
      nitrogen: { value: 115, unit: 'ppm', status: 'normal', threshold: 100 },
      phosphorus: { value: 35, unit: 'ppm', status: 'good', threshold: 30 },
      potassium: { value: 58, unit: 'ppm', status: 'normal', threshold: 50 },
      lightIntensity: { value: 45000, unit: 'lux', status: 'normal', threshold: 50000 }
    }
  },
  {
    id: 'ESP32_002', 
    name: 'North Border',
    location: { lat: 28.6142, lng: 77.2092 },
    batteryLevel: 92,
    signalStrength: -58,
    lastSeen: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    status: 'online',
    sensors: {
      soilMoisture: { value: 52.1, unit: '%', status: 'good', threshold: 45 },
      temperature: { value: 27.8, unit: '°C', status: 'normal', threshold: 35 },
      humidity: { value: 72.5, unit: '%', status: 'normal', threshold: 80 },
      soilPH: { value: 7.1, unit: 'pH', status: 'normal', threshold: 7.5 },
      nitrogen: { value: 98, unit: 'ppm', status: 'low', threshold: 100 },
      phosphorus: { value: 28, unit: 'ppm', status: 'normal', threshold: 30 },
      potassium: { value: 61, unit: 'ppm', status: 'good', threshold: 50 },
      lightIntensity: { value: 47500, unit: 'lux', status: 'normal', threshold: 50000 }
    }
  },
  {
    id: 'ESP32_003',
    name: 'South Border',
    location: { lat: 28.6136, lng: 77.2088 },
    batteryLevel: 34,
    signalStrength: -78,
    lastSeen: new Date(Date.now() - 25 * 60 * 1000), // 25 minutes ago  
    status: 'warning',
    sensors: {
      soilMoisture: { value: 38.2, unit: '%', status: 'critical', threshold: 45 },
      temperature: { value: 29.1, unit: '°C', status: 'normal', threshold: 35 },
      humidity: { value: 65.8, unit: '%', status: 'normal', threshold: 80 },
      soilPH: { value: 6.5, unit: 'pH', status: 'normal', threshold: 7.5 },
      nitrogen: { value: 89, unit: 'ppm', status: 'low', threshold: 100 },
      phosphorus: { value: 22, unit: 'ppm', status: 'low', threshold: 30 },
      potassium: { value: 45, unit: 'ppm', status: 'normal', threshold: 50 },
      lightIntensity: { value: 42800, unit: 'lux', status: 'normal', threshold: 50000 }
    }
  }
];

const historicalData = [
  { time: '06:00', moisture: 48, temp: 25, humidity: 82, ph: 6.8 },
  { time: '07:00', moisture: 47, temp: 26, humidity: 80, ph: 6.8 },
  { time: '08:00', moisture: 46, temp: 27, humidity: 78, ph: 6.8 },
  { time: '09:00', moisture: 45, temp: 28, humidity: 75, ph: 6.9 },
  { time: '10:00', moisture: 44, temp: 29, humidity: 72, ph: 6.9 },
  { time: '11:00', moisture: 43, temp: 30, humidity: 70, ph: 6.9 },
  { time: '12:00', moisture: 42, temp: 31, humidity: 68, ph: 7.0 },
  { time: '13:00', moisture: 41, temp: 32, humidity: 65, ph: 7.0 },
  { time: '14:00', moisture: 40, temp: 33, humidity: 63, ph: 7.0 },
  { time: '15:00', moisture: 39, temp: 32, humidity: 65, ph: 7.0 },
  { time: '16:00', moisture: 38, temp: 31, humidity: 67, ph: 6.9 },
  { time: '17:00', moisture: 39, temp: 30, humidity: 70, ph: 6.9 }
];

// ── Utility Functions ──────────────────────────────────────────────────────

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'online': return CheckCircle;
    case 'warning': return AlertCircle;
    case 'offline': return WifiOff;
    default: return AlertCircle;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'online': case 'good': case 'normal': return '#16A34A';
    case 'warning': case 'low': return '#D97706';
    case 'critical': case 'offline': return '#DC2626';
    default: return '#6B7280';
  }
};

const getSensorIcon = (sensorType: string) => {
  const iconMap = {
    soilMoisture: Droplets,
    temperature: Thermometer,
    humidity: Droplets,
    soilPH: Activity,
    nitrogen: Zap,
    phosphorus: Zap,
    potassium: Zap,
    lightIntensity: Sun
  };
  return iconMap[sensorType as keyof typeof iconMap] || Activity;
};

const formatValue = (value: number, unit: string) => {
  if (unit === 'lux') {
    return (value / 1000).toFixed(1) + 'k lux';
  }
  return value.toFixed(1) + unit;
};

// ── Components ─────────────────────────────────────────────────────────────

function SensorNodeCard({ node, delay = 0 }: { node: typeof sensorNodes[0]; delay?: number }) {
  const StatusIcon = getStatusIcon(node.status);
  const statusColor = getStatusColor(node.status);
  
  // Calculate signal strength percentage
  const signalPercent = Math.max(0, Math.min(100, ((node.signalStrength + 100) / 50) * 100));
  
  // Minutes since last seen
  const minutesAgo = Math.floor((Date.now() - node.lastSeen.getTime()) / (1000 * 60));
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <Card className={`border-l-4 ${
        node.status === 'online' ? 'border-l-green-500' :
        node.status === 'warning' ? 'border-l-amber-500' : 'border-l-red-500'
      }`}>
        {/* Node Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              node.status === 'online' ? 'bg-green-100' :
              node.status === 'warning' ? 'bg-amber-100' : 'bg-red-100'
            }`}>
              <StatusIcon size={20} style={{ color: statusColor }} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[var(--text-dark)]">{node.name}</h4>
              <p className="text-xs text-[var(--text-light)]">{node.id}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Battery Level */}
            <div className="flex items-center gap-1">
              <Battery 
                size={14} 
                className={`${
                  node.batteryLevel > 50 ? 'text-green-500' :
                  node.batteryLevel > 20 ? 'text-amber-500' : 'text-red-500'
                }`} 
              />
              <span className="text-xs font-medium">{node.batteryLevel}%</span>
            </div>
            
            {/* Signal Strength */}
            <div className="flex items-center gap-1">
              <Signal 
                size={14} 
                className={`${
                  signalPercent > 60 ? 'text-green-500' :
                  signalPercent > 30 ? 'text-amber-500' : 'text-red-500'
                }`} 
              />
              <span className="text-xs font-medium">{node.signalStrength}dBm</span>
            </div>
          </div>
        </div>
        
        {/* Sensor Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {Object.entries(node.sensors).slice(0, 4).map(([key, sensor]) => {
            const SensorIcon = getSensorIcon(key);
            const sensorColor = getStatusColor(sensor.status);
            
            return (
              <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg)]">
                <div className="flex items-center gap-2">
                  <SensorIcon size={14} style={{ color: sensorColor }} />
                  <div>
                    <div className="text-xs font-medium text-[var(--text-dark)]">
                      {formatValue(sensor.value, sensor.unit)}
                    </div>
                    <div className="text-[10px] text-[var(--text-light)] capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                  </div>
                </div>
                <div 
                  className={`w-2 h-2 rounded-full ${
                    sensor.status === 'good' || sensor.status === 'normal' ? 'bg-green-500' :
                    sensor.status === 'warning' || sensor.status === 'low' ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                />
              </div>
            );
          })}
        </div>
        
        {/* Node Status Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs text-[var(--text-light)]">
          <div className="flex items-center gap-1">
            <MapPin size={10} />
            <span>{node.location.lat.toFixed(4)}, {node.location.lng.toFixed(4)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar size={10} />
            <span>{minutesAgo}m ago</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function SensorTrendChart() {
  const [selectedMetric, setSelectedMetric] = useState('moisture');
  
  const metrics = [
    { key: 'moisture', label: 'Soil Moisture', color: '#2563EB', unit: '%' },
    { key: 'temp', label: 'Temperature', color: '#DC2626', unit: '°C' },
    { key: 'humidity', label: 'Humidity', color: '#16A34A', unit: '%' },
    { key: 'ph', label: 'Soil pH', color: '#7C3AED', unit: 'pH' }
  ];
  
  const selectedMetricData = metrics.find(m => m.key === selectedMetric);
  
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Sensor Trends</h3>
          <p className="text-xs text-[var(--text-light)]">12-hour historical data</p>
        </div>
        
        <div className="flex gap-1">
          {metrics.map((metric) => (
            <motion.button
              key={metric.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedMetric(metric.key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                selectedMetric === metric.key
                  ? 'text-white shadow-sm'
                  : 'text-[var(--text-mid)] bg-[var(--bg)] hover:bg-[var(--border)]'
              }`}
              style={{ 
                background: selectedMetric === metric.key ? metric.color : undefined 
              }}
            >
              {metric.label}
            </motion.button>
          ))}
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={historicalData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="sensorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={selectedMetricData?.color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={selectedMetricData?.color} stopOpacity={0} />
            </linearGradient>
          </defs>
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
          <Area 
            type="monotone" 
            dataKey={selectedMetric} 
            stroke={selectedMetricData?.color} 
            fill="url(#sensorGradient)" 
            strokeWidth={2.5}
            dot={{ fill: selectedMetricData?.color, r: 3, strokeWidth: 2, stroke: 'white' }}
          />
        </AreaChart>
      </ResponsiveContainer>
      
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
        <div className="text-xs text-[var(--text-light)]">
          Current: <span className="font-bold" style={{ color: selectedMetricData?.color }}>
            {historicalData[historicalData.length - 1]?.[selectedMetric as keyof typeof historicalData[0]]}{selectedMetricData?.unit}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-[var(--text-light)]">
          <TrendingUp size={12} />
          <span>Real-time updates</span>
        </div>
      </div>
    </Card>
  );
}

function NetworkStatus() {
  const totalNodes = sensorNodes.length;
  const onlineNodes = sensorNodes.filter(n => n.status === 'online').length;
  const warningNodes = sensorNodes.filter(n => n.status === 'warning').length;
  const offlineNodes = sensorNodes.filter(n => n.status === 'offline').length;
  
  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
          <Wifi size={20} className="text-blue-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Network Status</h3>
          <p className="text-xs text-[var(--text-light)]">IoT sensor network health</p>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 rounded-lg bg-green-50 border border-green-200">
          <div className="text-lg font-black text-green-600" style={{ fontFamily: 'Manrope' }}>
            {onlineNodes}
          </div>
          <div className="text-xs text-green-700">Online</div>
        </div>
        
        <div className="text-center p-3 rounded-lg bg-amber-50 border border-amber-200">
          <div className="text-lg font-black text-amber-600" style={{ fontFamily: 'Manrope' }}>
            {warningNodes}
          </div>
          <div className="text-xs text-amber-700">Warning</div>
        </div>
        
        <div className="text-center p-3 rounded-lg bg-red-50 border border-red-200">
          <div className="text-lg font-black text-red-600" style={{ fontFamily: 'Manrope' }}>
            {offlineNodes}
          </div>
          <div className="text-xs text-red-700">Offline</div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-light)]">Network Coverage</span>
          <span className="font-bold text-green-600">{Math.round((onlineNodes / totalNodes) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-[var(--border)] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(onlineNodes / totalNodes) * 100}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
          />
        </div>
      </div>
      
      <div className="pt-3 border-t border-[var(--border)] mt-4">
        <div className="text-xs text-[var(--text-light)] mb-2">Active Alerts</div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <AlertCircle size={12} className="text-red-500" />
            <span className="text-[var(--text-mid)]">ESP32_003: Low soil moisture (38%)</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <AlertCircle size={12} className="text-amber-500" />
            <span className="text-[var(--text-mid)]">ESP32_003: Low battery (34%)</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────

export default function IoTSensorDashboard() {
  const [lastUpdate, setLastUpdate] = useState(new Date());
  
  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-dark)]">IoT Sensor Network</h2>
          <p className="text-sm text-[var(--text-light)]">
            Real-time field monitoring • ESP32 integration ready
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-light)]">
          <Activity size={12} className="text-green-500" />
          <span>Last update: {lastUpdate.toLocaleTimeString()}</span>
        </div>
      </div>
      
      {/* Sensor Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sensorNodes.map((node, i) => (
          <SensorNodeCard key={node.id} node={node} delay={i * 0.1} />
        ))}
      </div>
      
      {/* Trends and Network Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SensorTrendChart />
        </div>
        <div>
          <NetworkStatus />
        </div>
      </div>
    </div>
  );
}