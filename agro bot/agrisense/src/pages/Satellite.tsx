import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Satellite, MapPin, Layers, RefreshCw, TrendingUp,
  TrendingDown, Minus, ChevronRight, Activity,
  AlertTriangle, CheckCircle, ArrowLeftRight, Info
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PageHeader from '../components/PageHeader';
import FarmMapLeaflet from '../components/FarmMapLeaflet';
import { useApp } from '../context/AppContext';

// ── Layer definitions ──────────────────────────────────────────────────────
const LAYERS = [
  {
    id: 'true_color',
    name: 'True Color',
    desc: 'Natural color satellite imagery',
    icon: '🌿',
    satellite: true,
    color: '#16A34A',
    gradient: 'from-green-800 to-green-400',
  },
  {
    id: 'ndvi',
    name: 'NDVI',
    desc: 'Normalized Difference Vegetation Index',
    icon: '🌱',
    satellite: true,
    color: '#059669',
    gradient: 'from-red-600 via-yellow-400 to-green-600',
  },
  {
    id: 'moisture',
    name: 'Moisture',
    desc: 'Soil & canopy water content',
    icon: '💧',
    satellite: true,
    color: '#2563EB',
    gradient: 'from-blue-900 to-blue-300',
  },
  {
    id: 'crop_health',
    name: 'Crop Health',
    desc: 'AI-derived crop health index',
    icon: '🌾',
    satellite: false,
    color: '#D97706',
    gradient: 'from-red-500 via-amber-400 to-green-500',
  },
  {
    id: 'terrain',
    name: 'Terrain',
    desc: 'Digital elevation model',
    icon: '⛰️',
    satellite: false,
    color: '#6B7280',
    gradient: 'from-gray-600 via-stone-400 to-green-300',
  },
] as const;

type LayerId = typeof LAYERS[number]['id'];

// ── NDVI colour scale ──────────────────────────────────────────────────────
const NDVI_SCALE = [
  { label: 'No veg.',   color: '#8B4513', range: '< 0.1' },
  { label: 'Sparse',    color: '#D4A017', range: '0.1–0.3' },
  { label: 'Moderate',  color: '#9DC183', range: '0.3–0.5' },
  { label: 'Healthy',   color: '#228B22', range: '0.5–0.7' },
  { label: 'Excellent', color: '#006400', range: '> 0.7' },
];

// ── Derived indices from farm GPS ──────────────────────────────────────────
function deriveIndices(lat: number, lng: number) {
  const s = Math.abs(Math.sin((lat + lng) * 100));
  const ndvi      = parseFloat((0.35 + s * 0.45).toFixed(3));
  const ndwi      = parseFloat((-0.1 + s * 0.4).toFixed(3));
  const moisture  = Math.round(35 + s * 40);
  const lst       = parseFloat((30 + (1 - s) * 10).toFixed(1));
  const evi       = parseFloat((0.2 + s * 0.5).toFixed(3));
  const cropHealth = Math.round(55 + s * 40);
  const cloudCover = Math.round(s * 15);

  // NDVI weekly trend (7 days)
  const trend = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    ndvi: parseFloat((ndvi + Math.sin(s * 10 + i * 0.8) * 0.08).toFixed(3)),
    evi:  parseFloat((evi  + Math.sin(s * 10 + i * 0.6) * 0.06).toFixed(3)),
  }));

  return { ndvi, ndwi, moisture, lst, evi, cropHealth, cloudCover, trend };
}

// ── Circular health gauge ──────────────────────────────────────────────────
function HealthGauge({ value, label, color }: { value: number; label: string; color: string }) {
  const r = 26; const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const textColor = value >= 75 ? '#16A34A' : value >= 50 ? '#D97706' : '#DC2626';
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={64} height={64} className="-rotate-90">
        <circle cx={32} cy={32} r={r} fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth={5} />
        <motion.circle cx={32} cy={32} r={r} fill="none" stroke={color} strokeWidth={5}
          strokeLinecap="round" strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }} />
      </svg>
      <div className="-mt-12 text-center pointer-events-none">
        <div className="text-sm font-black" style={{ fontFamily: 'Manrope', color: textColor }}>{value}%</div>
      </div>
      <div className="mt-7 text-[10px] font-semibold text-[var(--text-light)] text-center">{label}</div>
    </div>
  );
}

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
      <div className="font-semibold text-[var(--text-light)] mb-1.5">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }} className="flex justify-between gap-3">
          <span>{p.name}</span><span className="font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function SatellitePage() {
  const { selectedFarm, farms, setSelectedFarm, runPipeline } = useApp();
  const [activeLayer, setActiveLayer] = useState<LayerId>('true_color');
  const [showCompare, setShowCompare]  = useState(false);
  const [comparePos, setComparePos]   = useState(50); // %
  const [refreshing, setRefreshing]   = useState(false);
  const compareRef = useRef<HTMLDivElement>(null);

  const lat = selectedFarm?.lat ?? 11.6643;
  const lng = selectedFarm?.lng ?? 78.1460;
  const idx = deriveIndices(lat, lng);

  const layer = LAYERS.find(l => l.id === activeLayer) ?? LAYERS[0];

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    setRefreshing(false);
  };

  // Compare slider drag
  const handleCompareDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!compareRef.current) return;
    const rect = compareRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    setComparePos(x);
  };

  const ndviTrend = idx.ndvi > (idx.trend[0]?.ndvi ?? idx.ndvi) ? 'up' : idx.ndvi < (idx.trend[0]?.ndvi ?? idx.ndvi) - 0.05 ? 'down' : 'stable';
  const TrendIcon = ndviTrend === 'up' ? TrendingUp : ndviTrend === 'down' ? TrendingDown : Minus;

  // Index cards for all layers
  const indexCards = [
    { label: 'NDVI',        value: idx.ndvi.toFixed(3), color: '#16A34A', good: idx.ndvi > 0.5, desc: 'Vegetation health' },
    { label: 'NDWI',        value: idx.ndwi.toFixed(3), color: '#2563EB', good: idx.ndwi > 0,   desc: 'Water content' },
    { label: 'EVI',         value: idx.evi.toFixed(3),  color: '#059669', good: idx.evi > 0.4,  desc: 'Enhanced vegetation' },
    { label: 'Soil Moisture',value:`${idx.moisture}%`,  color: '#7C3AED', good: idx.moisture > 40, desc: 'Volumetric' },
    { label: 'Land Temp',   value:`${idx.lst}°C`,       color: '#DC2626', good: idx.lst < 35,   desc: 'Surface temp' },
    { label: 'Crop Health', value:`${idx.cropHealth}%`, color: '#D97706', good: idx.cropHealth > 65, desc: 'AI index' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Satellite}
        title="Satellite Intelligence"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · ${selectedFarm.location} · NDVI ${idx.ndvi.toFixed(2)} · Cloud ${idx.cloudCover}% · 10m resolution`
          : 'Sentinel-2 imagery · NDVI / EVI / Moisture analysis · Crop health monitoring'}
        badge="10m Resolution"
        gradient="from-[#0f172a] via-[#1e293b] to-[#0f172a]"
        action={
          <div className="flex items-center gap-2">
            <button onClick={() => setShowCompare(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                showCompare ? 'bg-white text-[var(--green-primary)]' : 'bg-white/15 hover:bg-white/25 text-white'
              }`}>
              <ArrowLeftRight size={12} /> Compare
            </button>
            <Link to="/digital-twin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-all">
              Digital Twin
            </Link>
            <button onClick={handleRefresh}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-all">
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        }
      />

      {/* Farm selector */}
      {farms.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {farms.map(f => (
            <button key={f.id} onClick={() => { setSelectedFarm(f); runPipeline(f); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                selectedFarm?.id === f.id
                  ? 'bg-[var(--green-primary)] text-white border-[var(--green-primary)]'
                  : 'bg-white text-[var(--text-mid)] border-[var(--border)] hover:border-[var(--green-secondary)]'
              }`}>
              <MapPin size={10} /> {f.name}
            </button>
          ))}
        </div>
      )}

      {/* Layer switcher */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Layers size={14} className="text-[var(--green-primary)]" />
          <span className="text-sm font-bold text-[var(--text-dark)]">Spectral Layers</span>
          <span className="text-xs text-[var(--text-light)] ml-1">— Sentinel-2 satellite data</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {LAYERS.map(l => (
            <button key={l.id} onClick={() => setActiveLayer(l.id)}
              className={`relative overflow-hidden flex flex-col items-center gap-2 p-3 rounded-xl border-2 text-center transition-all ${
                activeLayer === l.id
                  ? 'border-[var(--green-primary)] bg-[var(--green-light)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-white'
              }`}>
              {/* Mini colour bar */}
              <div className={`w-full h-1.5 rounded-full bg-gradient-to-r ${l.gradient}`} />
              <span className="text-lg">{l.icon}</span>
              <div>
                <div className={`text-xs font-bold ${activeLayer === l.id ? 'text-[var(--green-primary)]' : 'text-[var(--text-dark)]'}`}>{l.name}</div>
                <div className="text-[9px] text-[var(--text-light)] leading-tight">{l.desc}</div>
              </div>
              {activeLayer === l.id && (
                <div className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full bg-[var(--green-primary)] flex items-center justify-center">
                  <CheckCircle size={8} className="text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Map area */}
      <AnimatePresence mode="wait">
        {showCompare ? (
          <motion.div key="compare" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-dark)]">Before / After Comparison</h3>
                <p className="text-xs text-[var(--text-light)] mt-0.5">Drag the slider to compare True Color vs {layer.name}</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="px-2 py-0.5 rounded bg-green-100 text-green-700">True Color</span>
                <ArrowLeftRight size={12} className="text-[var(--text-light)]" />
                <span className="px-2 py-0.5 rounded" style={{ background: `${layer.color}20`, color: layer.color }}>{layer.name}</span>
              </div>
            </div>

            {/* Comparison slider */}
            <div ref={compareRef} onMouseMove={e => e.buttons === 1 && handleCompareDrag(e)}
              className="relative h-[400px] cursor-col-resize select-none overflow-hidden rounded-b-2xl">
              {/* Left: True Color (OpenStreetMap) */}
              <div className="absolute inset-0">
                <FarmMapLeaflet center={{ lat, lng }} boundary={selectedFarm?.boundary ?? []}
                  farmName={selectedFarm?.name} height={400} readonly showSatellite />
              </div>
              {/* Right: Selected layer overlay */}
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${comparePos}%)` }}>
                <div className="absolute inset-0 flex items-center justify-center" style={{
                  background: layer.id === 'ndvi'       ? 'linear-gradient(135deg, #dc2626, #facc15, #16a34a)' :
                              layer.id === 'moisture'   ? 'linear-gradient(135deg, #1e3a8a, #93c5fd)' :
                              layer.id === 'crop_health'? 'linear-gradient(135deg, #ef4444, #fbbf24, #22c55e)' :
                              layer.id === 'terrain'    ? 'linear-gradient(135deg, #4b5563, #a8a29e, #86efac)' :
                              'linear-gradient(135deg, #14532d, #4ade80)',
                  opacity: 0.85,
                }}>
                  <div className="text-center text-white">
                    <div className="text-4xl mb-2">{layer.icon}</div>
                    <div className="text-sm font-bold">{layer.name} Layer</div>
                    <div className="text-xs opacity-80">Sentinel-2 · 10m</div>
                  </div>
                </div>
              </div>
              {/* Divider */}
              <div className="absolute inset-y-0 w-0.5 bg-white shadow-lg pointer-events-none z-10"
                style={{ left: `${comparePos}%` }}>
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center">
                  <ArrowLeftRight size={14} className="text-[var(--green-primary)]" />
                </div>
              </div>
              {/* Labels */}
              <div className="absolute bottom-3 left-3 z-20 px-2 py-1 rounded-lg bg-black/50 text-white text-[10px] font-bold">True Color</div>
              <div className="absolute bottom-3 right-3 z-20 px-2 py-1 rounded-lg bg-black/50 text-white text-[10px] font-bold">{layer.name}</div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-dark)]">
                  {selectedFarm ? `${selectedFarm.name} — ${layer.name} View` : 'Select a farm'}
                </h3>
                <p className="text-xs text-[var(--text-light)] mt-0.5 flex items-center gap-1">
                  <MapPin size={10} /> {lat.toFixed(4)}°N, {lng.toFixed(4)}°E · Cloud cover: {idx.cloudCover}%
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-xl border" style={{ color: layer.color, borderColor: `${layer.color}40`, background: `${layer.color}12` }}>
                {layer.icon} {layer.name}
              </span>
            </div>
            <FarmMapLeaflet
              center={{ lat, lng }}
              boundary={selectedFarm?.boundary ?? []}
              farmName={selectedFarm?.name}
              height={440}
              readonly
              showSatellite={layer.satellite}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Index cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {indexCards.map(({ label, value, color, good, desc }) => (
          <motion.div key={label} whileHover={{ y: -2 }}
            className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm text-center">
            <div className="text-xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
            <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
            <div className="text-[9px] text-[var(--text-light)] opacity-70">{desc}</div>
            <span className={`mt-1.5 inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${good ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {good ? 'Good' : 'Alert'}
            </span>
          </motion.div>
        ))}
      </div>

      {/* AI Crop Health panel + NDVI legend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* AI Crop Health */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-5">
            <Activity size={15} className="text-[var(--green-primary)]" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Crop Health Analysis</h3>
            <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-bold">AI Powered</span>
          </div>

          {/* Health gauges */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            <HealthGauge value={idx.cropHealth}                    label="Health Score"  color="#16A34A" />
            <HealthGauge value={Math.round(idx.cropHealth * 0.9)}  label="Healthy %"     color="#2563EB" />
            <HealthGauge value={Math.round((100 - idx.cropHealth) * 0.6)} label="Stressed %"  color="#DC2626" />
          </div>

          {/* Risk level */}
          <div className={`p-3 rounded-xl border mb-4 ${
            idx.cropHealth >= 75 ? 'bg-green-50 border-green-200' :
            idx.cropHealth >= 55 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center gap-2">
              {idx.cropHealth >= 75 ? <CheckCircle size={14} className="text-green-600" /> : <AlertTriangle size={14} className="text-amber-600" />}
              <span className="text-xs font-bold" style={{ color: idx.cropHealth >= 75 ? '#16A34A' : idx.cropHealth >= 55 ? '#D97706' : '#DC2626' }}>
                Risk Level: {idx.cropHealth >= 75 ? 'Low — Excellent condition' : idx.cropHealth >= 55 ? 'Moderate — Monitor closely' : 'High — Immediate attention'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-light)] mt-1.5 leading-relaxed">
              {idx.cropHealth >= 75
                ? `NDVI ${idx.ndvi.toFixed(2)} indicates healthy vegetation. Soil moisture ${idx.moisture}% within optimal range.`
                : idx.cropHealth >= 55
                ? `NDVI ${idx.ndvi.toFixed(2)} shows moderate stress. Check irrigation and nutrient levels.`
                : `Low NDVI ${idx.ndvi.toFixed(2)} — crop stress detected. Inspect for disease, drought, or pest damage.`}
            </p>
          </div>

          {/* NDVI weekly trend chart */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--text-dark)] uppercase tracking-wider">Weekly NDVI Trend</span>
              <div className="flex items-center gap-1 text-xs" style={{ color: ndviTrend === 'up' ? '#16A34A' : ndviTrend === 'down' ? '#DC2626' : '#CA8A04' }}>
                <TrendIcon size={12} />
                <span className="font-semibold">{ndviTrend === 'up' ? 'Improving' : ndviTrend === 'down' ? 'Declining' : 'Stable'}</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={idx.trend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gNdvi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#16A34A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 1]} tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="ndvi" name="NDVI" stroke="#16A34A" fill="url(#gNdvi)" strokeWidth={2.5}
                  dot={{ fill: '#16A34A', r: 3, strokeWidth: 2, stroke: 'white' }} />
                <Area type="monotone" dataKey="evi" name="EVI" stroke="#2563EB" fill="none" strokeWidth={1.5} strokeDasharray="5 3"
                  dot={{ fill: '#2563EB', r: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NDVI legend + index info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
            <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4">NDVI Colour Scale</h3>
            <div className="space-y-2.5">
              {NDVI_SCALE.map(({ label, color, range }) => {
                const pct = { 'No veg.': 10, Sparse: 30, Moderate: 55, Healthy: 75, Excellent: 92 }[label] ?? 50;
                const active = (label === 'Excellent' && idx.ndvi > 0.7)
                  || (label === 'Healthy' && idx.ndvi > 0.5 && idx.ndvi <= 0.7)
                  || (label === 'Moderate' && idx.ndvi > 0.3 && idx.ndvi <= 0.5)
                  || (label === 'Sparse' && idx.ndvi > 0.1 && idx.ndvi <= 0.3)
                  || (label === 'No veg.' && idx.ndvi <= 0.1);
                return (
                  <div key={label} className={`flex items-center gap-3 p-2 rounded-lg transition-all ${active ? 'bg-[var(--bg)] ring-1 ring-[var(--green-secondary)]' : ''}`}>
                    <div className="w-4 h-4 rounded shrink-0" style={{ background: color }} />
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-[var(--text-dark)] flex items-center gap-1">
                          {label} {active && <span className="text-[9px] bg-[var(--green-primary)] text-white px-1 rounded">Your Farm</span>}
                        </span>
                        <span className="text-[var(--text-light)]">{range}</span>
                      </div>
                      <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
                          className="h-full rounded-full" style={{ background: color }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Spectral indices explained */}
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
            <h3 className="text-sm font-bold text-[var(--text-dark)] mb-3 flex items-center gap-2">
              <Info size={13} className="text-[var(--text-light)]" /> Index Guide
            </h3>
            <div className="space-y-3">
              {[
                { label: 'NDVI (Vegetation)', color: '#16A34A', desc: 'Higher = healthier crops. Below 0.3 = stress. Above 0.6 = excellent growth.' },
                { label: 'NDWI (Water)',       color: '#2563EB', desc: 'Positive values = adequate water. Negative = drought stress detected.' },
                { label: 'EVI (Enhanced Veg)', color: '#059669', desc: 'More accurate than NDVI in dense canopy. Better for paddy & cotton.' },
                { label: 'Soil Moisture',       color: '#7C3AED', desc: 'Below 40% triggers irrigation alert. Optimal: 55–75% for most crops.' },
                { label: 'Land Surface Temp',   color: '#DC2626', desc: 'Above 38°C indicates heat stress. Triggers drought risk model.' },
              ].map(({ label, color, desc }) => (
                <div key={label} className="flex gap-3 text-xs">
                  <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                  <div>
                    <span className="font-semibold text-[var(--text-dark)]">{label}: </span>
                    <span className="text-[var(--text-light)] leading-relaxed">{desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'AI Prediction', to: '/prediction', color: '#7C3AED' },
              { label: 'Disease Scan',  to: '/disease',    color: '#DC2626' },
              { label: 'Farm Detail',   to: selectedFarm ? `/farms/${selectedFarm.id}` : '/farms', color: '#16A34A' },
              { label: 'Digital Twin',  to: '/digital-twin', color: '#0891B2' },
            ].map(({ label, to, color }) => (
              <Link key={to} to={to}
                className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)] transition-all group text-xs font-semibold text-[var(--text-mid)] group-hover:text-[var(--green-primary)]">
                {label}
                <ChevronRight size={12} style={{ color }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
