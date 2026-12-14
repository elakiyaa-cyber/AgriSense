import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, Wifi, WifiOff, Battery, Thermometer, Droplets,
  Zap, MapPin, RefreshCw, AlertTriangle,
  Signal, Sun, Leaf, Link2
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

// ── Circular gauge ─────────────────────────────────────────────────────────
function CircularGauge({
  value, max = 100, label, unit, color, size = 88, warning, danger,
}: {
  value: number; max?: number; label: string; unit: string; color: string;
  size?: number; warning?: number; danger?: number;
}) {
  const pct    = Math.min(Math.max(value / max, 0), 1);
  const r      = (size - 14) / 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ - pct * circ;
  const cx     = size / 2;
  const cy     = size / 2;

  const statusColor =
    danger  !== undefined && value >= danger  ? '#DC2626' :
    warning !== undefined && value >= warning ? '#D97706' : color;

  const status =
    danger  !== undefined && value >= danger  ? 'danger' :
    warning !== undefined && value >= warning ? 'warning' : 'normal';

  return (
    <div className="flex flex-col items-center gap-1.5 group">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background track */}
        <svg width={size} height={size} className="-rotate-90 absolute inset-0">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth={7} />
          <motion.circle
            cx={cx} cy={cy} r={r}
            fill="none" stroke={statusColor} strokeWidth={7}
            strokeLinecap="round" strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        {/* Pulse ring for danger/warning */}
        {status !== 'normal' && (
          <motion.div
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: statusColor }}
            animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.1, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        )}
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-base font-black leading-none" style={{ fontFamily: 'Manrope', color: statusColor }}>
            {typeof value === 'number' && value % 1 !== 0 ? value.toFixed(1) : value}
          </span>
          <span className="text-[9px] text-[var(--text-light)] mt-0.5">{unit}</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-[10px] font-semibold text-[var(--text-dark)]">{label}</div>
        {status !== 'normal' && (
          <div className="text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-0.5"
            style={{ background: `${statusColor}15`, color: statusColor }}>
            {status === 'danger' ? '⚠ Alert' : '△ Warn'}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Seed sensor data from farm GPS ─────────────────────────────────────────
function buildNodes(lat: number, lng: number) {
  const s = (i: number) => Math.abs(Math.sin((lat + lng + i) * 37));
  return [
    {
      id: 'ESP32_001', name: 'Field Center', zone: 'Main Block',
      battery: Math.round(72 + s(1) * 25), signal: Math.round(75 + s(2) * 22),
      online: true, firmware: 'v2.3.1', lastSeen: '2 min ago',
      sensors: {
        soilMoisture: parseFloat((38 + s(3) * 28).toFixed(1)),
        temperature:  parseFloat((26 + s(4) * 10).toFixed(1)),
        humidity:     Math.round(54 + s(5) * 32),
        soilPH:       parseFloat((5.8 + s(6) * 2).toFixed(1)),
        nitrogen:     Math.round(68 + s(7) * 55),
        phosphorus:   Math.round(28 + s(8) * 30),
        potassium:    Math.round(45 + s(9) * 40),
        lightIntensity: Math.round(28000 + s(10) * 42000),
      },
    },
    {
      id: 'ESP32_002', name: 'North Border', zone: 'North Block',
      battery: Math.round(85 + s(11) * 14), signal: Math.round(82 + s(12) * 16),
      online: true, firmware: 'v2.3.1', lastSeen: '5 min ago',
      sensors: {
        soilMoisture: parseFloat((44 + s(13) * 22).toFixed(1)),
        temperature:  parseFloat((27 + s(14) * 9).toFixed(1)),
        humidity:     Math.round(58 + s(15) * 28),
        soilPH:       parseFloat((6.2 + s(16) * 1.5).toFixed(1)),
        nitrogen:     Math.round(78 + s(17) * 45),
        phosphorus:   Math.round(32 + s(18) * 25),
        potassium:    Math.round(52 + s(19) * 35),
        lightIntensity: Math.round(32000 + s(20) * 38000),
      },
    },
    {
      id: 'ESP32_003', name: 'South End', zone: 'South Block',
      battery: Math.round(40 + s(21) * 30), signal: Math.round(60 + s(22) * 20),
      online: s(23) > 0.15, firmware: 'v2.2.8', lastSeen: '18 min ago',
      sensors: {
        soilMoisture: parseFloat((30 + s(24) * 25).toFixed(1)),
        temperature:  parseFloat((28 + s(25) * 11).toFixed(1)),
        humidity:     Math.round(50 + s(26) * 35),
        soilPH:       parseFloat((6.0 + s(27) * 2).toFixed(1)),
        nitrogen:     Math.round(55 + s(28) * 60),
        phosphorus:   Math.round(22 + s(29) * 32),
        potassium:    Math.round(38 + s(30) * 42),
        lightIntensity: Math.round(25000 + s(31) * 45000),
      },
    },
  ];
}

function buildHistory(base: number, points = 12, key = 'value') {
  return Array.from({ length: points }, (_, i) => ({
    time: `${(6 + i).toString().padStart(2, '0')}:00`,
    [key]: parseFloat((base + Math.sin(i * 0.6) * base * 0.12).toFixed(1)),
  }));
}

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
      <div className="font-semibold text-[var(--text-light)] mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color ?? '#16A34A' }} className="flex justify-between gap-3">
          <span>{p.name}</span><span className="font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function IoTDashboardPage() {
  const { selectedFarm } = useApp();
  const { success } = useToast();
  const lat   = selectedFarm?.lat ?? 11.6643;
  const lng   = selectedFarm?.lng ?? 78.1460;
  const nodes = buildNodes(lat, lng);

  const [activeNode, setActiveNode]   = useState(0);
  const [refreshing, setRefreshing]   = useState(false);
  const [connecting, setConnecting]   = useState(false);
  const [connected, setConnected]     = useState(false);
  const [lastUpdate, setLastUpdate]   = useState(new Date());
  const [espIP, setEspIP]             = useState('192.168.1.100');
  const [liveMode, setLiveMode]       = useState(true);

  const node = nodes[activeNode];
  const moist = buildHistory(node.sensors.soilMoisture, 12, 'moisture');
  const temps  = buildHistory(node.sensors.temperature,  12, 'temp');

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 900));
    setLastUpdate(new Date());
    setRefreshing(false);
  };

  const handleConnect = async () => {
    setConnecting(true);
    await new Promise(r => setTimeout(r, 1800));
    setConnecting(false);
    setConnected(true);
    success('ESP32 Connected', `Node ${node.id} connected at ${espIP}`);
  };

  // Live-mode auto-refresh every 30s
  useEffect(() => {
    if (!liveMode) return;
    const id = setInterval(() => setLastUpdate(new Date()), 30000);
    return () => clearInterval(id);
  }, [liveMode]);

  const onlineCount = nodes.filter(n => n.online).length;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Activity}
        title="IoT Sensor Network"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · ${onlineCount}/${nodes.length} nodes online · ESP32 integration`
          : 'Real-time field monitoring · ESP32 integration · Live sensor data'}
        badge={`${onlineCount}/${nodes.length} Online`}
        gradient="from-[#1e1b4b] via-[#312e81] to-[#1e1b4b]"
        action={
          <div className="flex items-center gap-2">
            <button onClick={() => setLiveMode(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                liveMode ? 'bg-green-500 text-white' : 'bg-white/15 text-white hover:bg-white/25'
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${liveMode ? 'bg-white animate-pulse' : 'bg-white/40'}`} />
              {liveMode ? 'Live' : 'Paused'}
            </button>
            <button onClick={handleRefresh}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-all">
              <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
              {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </button>
          </div>
        }
      />

      {/* ESP32 connection panel */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Link2 size={15} className="text-indigo-600" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">ESP32 Device Connection</h3>
          {connected && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full ml-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Connected
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[180px] space-y-1.5">
            <label className="block text-[10px] font-semibold text-[var(--text-mid)] uppercase tracking-wider">Device IP / mDNS</label>
            <input value={espIP} onChange={e => setEspIP(e.target.value)}
              placeholder="192.168.1.100 or esp32.local"
              className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all" />
          </div>
          <div className="flex-1 min-w-[140px] space-y-1.5">
            <label className="block text-[10px] font-semibold text-[var(--text-mid)] uppercase tracking-wider">Protocol</label>
            <select className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
              <option>HTTP REST API</option>
              <option>MQTT (port 1883)</option>
              <option>WebSocket</option>
              <option>BLE (Bluetooth)</option>
            </select>
          </div>
          <button onClick={handleConnect} disabled={connecting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold transition-all shadow-md">
            {connecting ? (
              <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> Connecting…</>
            ) : (
              <><Wifi size={14} /> {connected ? 'Reconnect' : 'Connect Device'}</>
            )}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-[var(--text-light)]">
          {[
            { label: 'Nodes Deployed', value: nodes.length },
            { label: 'Online Now',     value: onlineCount },
            { label: 'Data Points/hr', value: '2,880' },
            { label: 'Uptime',         value: '99.2%' },
          ].map(({ label, value }) => (
            <div key={label} className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
              <div className="text-base font-black text-indigo-700" style={{ fontFamily: 'Manrope' }}>{value}</div>
              <div className="text-[9px] text-indigo-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Node selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {nodes.map((n, i) => (
          <motion.div key={n.id} whileHover={{ y: -3 }} onClick={() => setActiveNode(i)}
            className={`bg-white rounded-2xl border-2 cursor-pointer transition-all shadow-sm p-4 ${
              i === activeNode ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-[var(--border)] hover:border-indigo-300'
            }`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-sm font-bold text-[var(--text-dark)]">{n.name}</div>
                <div className="text-[10px] text-[var(--text-light)] flex items-center gap-1 mt-0.5">
                  <MapPin size={9} /> {n.zone} · FW {n.firmware}
                </div>
              </div>
              <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                n.online ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {n.online ? <><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Online</> : <><WifiOff size={10} /> Offline</>}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="flex items-center gap-1.5 text-xs">
                <Battery size={11} style={{ color: n.battery > 50 ? '#16A34A' : n.battery > 25 ? '#D97706' : '#DC2626' }} />
                <span className="text-[var(--text-light)]">Battery</span>
                <span className="font-bold ml-auto" style={{ color: n.battery > 50 ? '#16A34A' : '#DC2626' }}>{n.battery}%</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <Signal size={11} style={{ color: n.signal > 70 ? '#16A34A' : '#D97706' }} />
                <span className="text-[var(--text-light)]">Signal</span>
                <span className="font-bold ml-auto" style={{ color: n.signal > 70 ? '#16A34A' : '#D97706' }}>{n.signal}%</span>
              </div>
            </div>
            {/* Mini gauges row */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Moisture', value: n.sensors.soilMoisture, unit: '%', color: '#2563EB' },
                { label: 'Temp',     value: n.sensors.temperature,  unit: '°C',color: '#DC2626' },
                { label: 'Humidity', value: n.sensors.humidity,     unit: '%', color: '#7C3AED' },
              ].map(({ label, value, unit, color }) => (
                <div key={label} className="text-center p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-xs font-black" style={{ color }}>{value}{unit}</div>
                  <div className="text-[8px] text-[var(--text-light)]">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-[9px] text-[var(--text-light)] text-right">{n.lastSeen}</div>
          </motion.div>
        ))}
      </div>

      {/* Active node — full gauge dashboard */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">{node.name} — Live Sensor Dashboard</h3>
            <p className="text-xs text-[var(--text-light)] mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
              ID: {node.id} · Updated {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Battery size={14} style={{ color: node.battery > 50 ? '#16A34A' : '#DC2626' }} />
            <span className="text-xs font-bold" style={{ color: node.battery > 50 ? '#16A34A' : '#DC2626' }}>{node.battery}%</span>
          </div>
        </div>

        {/* Circular gauges */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4 justify-items-center">
          <CircularGauge label="Soil Moisture"  value={node.sensors.soilMoisture} unit="%" color="#2563EB" warning={75} danger={90} />
          <CircularGauge label="Temperature"    value={node.sensors.temperature}  unit="°C" color="#DC2626" warning={35} danger={40} />
          <CircularGauge label="Humidity"       value={node.sensors.humidity}     unit="%" color="#7C3AED" warning={85} danger={95} />
          <CircularGauge label="Soil pH" value={parseFloat(((node.sensors.soilPH / 14) * 100).toFixed(0))} unit="" color="#D97706"
            warning={80} size={80} />
          <CircularGauge label="Nitrogen"       value={Math.min(node.sensors.nitrogen, 100)}    unit="ppm" color="#16A34A" />
          <CircularGauge label="Phosphorus"     value={Math.min(node.sensors.phosphorus, 100)}  unit="ppm" color="#059669" />
          <CircularGauge label="Potassium"      value={Math.min(node.sensors.potassium, 100)}   unit="ppm" color="#0891B2" />
          <CircularGauge label="Light"          value={Math.round(node.sensors.lightIntensity / 700)} unit="klux" color="#F59E0B" warning={70} />
        </div>

        {/* Raw value grid */}
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Soil Moisture',   value: `${node.sensors.soilMoisture}%`,                    icon: Droplets,    color: '#2563EB', ok: node.sensors.soilMoisture > 40 && node.sensors.soilMoisture < 80 },
            { label: 'Temperature',     value: `${node.sensors.temperature}°C`,                    icon: Thermometer, color: '#DC2626', ok: node.sensors.temperature < 35 },
            { label: 'Humidity',        value: `${node.sensors.humidity}%`,                        icon: Droplets,    color: '#7C3AED', ok: node.sensors.humidity < 85 },
            { label: 'Soil pH',         value: node.sensors.soilPH.toFixed(1),                     icon: Activity,    color: '#D97706', ok: node.sensors.soilPH >= 5.5 && node.sensors.soilPH <= 7.5 },
            { label: 'Nitrogen (N)',    value: `${node.sensors.nitrogen} ppm`,                      icon: Leaf,        color: '#16A34A', ok: node.sensors.nitrogen >= 60 },
            { label: 'Phosphorus (P)',  value: `${node.sensors.phosphorus} ppm`,                    icon: Zap,         color: '#059669', ok: node.sensors.phosphorus >= 25 },
            { label: 'Potassium (K)',   value: `${node.sensors.potassium} ppm`,                     icon: Activity,    color: '#0891B2', ok: node.sensors.potassium >= 40 },
            { label: 'Light Intensity', value: `${(node.sensors.lightIntensity / 1000).toFixed(0)}k lux`, icon: Sun, color: '#F59E0B', ok: true },
          ].map(({ label, value, icon: Icon, color, ok }) => (
            <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
                <Icon size={14} style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-black text-[var(--text-dark)] leading-tight" style={{ fontFamily: 'Manrope' }}>{value}</div>
                <div className="text-[9px] text-[var(--text-light)]">{label}</div>
              </div>
              <span className={`w-2 h-2 rounded-full shrink-0 ${ok ? 'bg-green-400' : 'bg-amber-400'}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Soil Moisture — Today (%)</h4>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={moist} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gMoistIoT" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
              <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#2563EB" fill="url(#gMoistIoT)" strokeWidth={2.5}
                dot={{ fill: '#2563EB', r: 3, stroke: 'white', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Temperature — Today (°C)</h4>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={temps} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
              <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="temp" name="Temp °C" stroke="#DC2626" strokeWidth={2.5}
                dot={{ fill: '#DC2626', r: 3, stroke: 'white', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts */}
      {nodes.some(n => n.sensors.soilMoisture < 38 || !n.online || n.battery < 25) && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-amber-700 mb-2">Sensor Alerts</div>
              <ul className="space-y-1.5 text-xs text-amber-700">
                {nodes.filter(n => n.sensors.soilMoisture < 38).map(n => (
                  <li key={n.id} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1 shrink-0" />
                    <strong>{n.name}</strong>: Soil moisture {n.sensors.soilMoisture.toFixed(1)}% — below threshold. Irrigate immediately.
                  </li>
                ))}
                {nodes.filter(n => !n.online).map(n => (
                  <li key={n.id} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1 shrink-0" />
                    <strong>{n.name}</strong>: Node offline — check power supply and WiFi connectivity.
                  </li>
                ))}
                {nodes.filter(n => n.battery < 25).map(n => (
                  <li key={n.id} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1 shrink-0" />
                    <strong>{n.name}</strong>: Battery {n.battery}% — replace or recharge within 48 hours.
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
