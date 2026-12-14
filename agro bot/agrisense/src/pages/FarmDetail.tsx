import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, MapPin, Satellite, CloudRain, Layers, Activity,
  Bug, Brain, Droplets, Calendar, Edit3, Trash2,
  Leaf, Thermometer, Wind, CheckCircle, TrendingUp,
  AlertTriangle, Ruler, Save, X
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import FarmMapLeaflet from '../components/FarmMapLeaflet';
import RiskBadge from '../components/RiskBadge';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import type { Farm } from '../types';

const TABS = [
  { id: 'overview',   label: 'Overview',   icon: Leaf },
  { id: 'map',        label: 'Farm Map',   icon: MapPin },
  { id: 'weather',    label: 'Weather',    icon: CloudRain },
  { id: 'satellite',  label: 'Satellite',  icon: Satellite },
  { id: 'soil',       label: 'Soil Data',  icon: Layers },
  { id: 'sensors',    label: 'Sensors',    icon: Activity },
  { id: 'disease',    label: 'Disease',    icon: Bug },
  { id: 'prediction', label: 'AI Risk',    icon: Brain },
  { id: 'irrigation', label: 'Irrigation', icon: Droplets },
  { id: 'harvest',    label: 'Harvest',    icon: Calendar },
];

const riskColor = (v: number) =>
  v >= 75 ? '#DC2626' : v >= 55 ? '#D97706' : v >= 35 ? '#CA8A04' : '#16A34A';
const rl = (v: number): 'low' | 'moderate' | 'high' | 'critical' =>
  v >= 75 ? 'critical' : v >= 55 ? 'high' : v >= 35 ? 'moderate' : 'low';

// ── Weather data derived from farm location ────────────────────
function getFarmWeather(farm: Farm) {
  const seed = (farm.lat + farm.lng) * 100;
  const base = Math.abs(Math.sin(seed)) * 10;
  const temp = Math.round(28 + base * 0.8);
  const humidity = Math.round(55 + base * 2);
  const rainfall = parseFloat((base * 0.5).toFixed(1));
  const forecast = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => ({
    day, temp: temp + Math.round(Math.sin(seed + i) * 3),
    rain: parseFloat((rainfall * Math.abs(Math.sin(seed + i * 2))).toFixed(1)),
    humidity: Math.round(humidity + Math.sin(seed + i) * 8),
    icon: Math.sin(seed + i) > 0.3 ? '🌧️' : Math.sin(seed + i) > -0.1 ? '⛅' : '☀️',
  }));
  return { temp, humidity, rainfall, windSpeed: Math.round(8 + base * 0.3), forecast };
}

// ── Soil data derived from farm soil type ─────────────────────
function getSoilData(farm: Farm) {
  const soilMap: Record<string, any> = {
    'Clay':       { nitrogen: 78, phosphorus: 45, potassium: 62, organic: 2.8, ec: 0.42, moisture: 68 },
    'Black':      { nitrogen: 85, phosphorus: 52, potassium: 71, organic: 3.2, ec: 0.38, moisture: 72 },
    'Red Loamy':  { nitrogen: 62, phosphorus: 38, potassium: 55, organic: 1.9, ec: 0.35, moisture: 55 },
    'Alluvial':   { nitrogen: 91, phosphorus: 58, potassium: 80, organic: 3.8, ec: 0.45, moisture: 74 },
    'Sandy Loam': { nitrogen: 48, phosphorus: 32, potassium: 44, organic: 1.4, ec: 0.28, moisture: 42 },
    'Clay Loam':  { nitrogen: 74, phosphorus: 48, potassium: 66, organic: 2.5, ec: 0.40, moisture: 65 },
    'Laterite':   { nitrogen: 55, phosphorus: 28, potassium: 48, organic: 1.6, ec: 0.30, moisture: 50 },
  };
  return soilMap[farm.soilType] ?? soilMap['Clay'];
}

// ── Irrigation schedule derived from crop/irrigation ──────────
function getIrrigationSchedule(farm: Farm) {
  const intervals: Record<string, number> = {
    Drip: 2, Sprinkler: 3, Flood: 7, Canal: 5, Borewell: 4, Rainfed: 0, Pond: 5,
  };
  const days = intervals[farm.irrigationType] ?? 4;
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const isScheduled = days > 0 && i % days === 0;
    return {
      day: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
      scheduled: isScheduled,
      duration: isScheduled ? (farm.irrigationType === 'Drip' ? '4 hrs' : '2 hrs') : '—',
      volume: isScheduled ? `${(farm.area * (farm.irrigationType === 'Drip' ? 120 : 250)).toFixed(0)}L` : '—',
    };
  });
}

// ── Edit Farm inline ───────────────────────────────────────────
function EditFarmPanel({ farm, onSave, onCancel }: { farm: Farm; onSave: (updates: Partial<Farm>) => void; onCancel: () => void }) {
  const [form, setForm] = useState({ name: farm.name, ownerName: farm.ownerName ?? '', area: farm.area.toString(), soilPH: (farm.soilPH ?? 6.5).toString(), irrigationSource: farm.irrigationSource ?? '', plantingDate: farm.plantingDate ?? '', expectedHarvestDate: farm.expectedHarvestDate ?? '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-[var(--green-secondary)]/40 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--text-dark)] flex items-center gap-2">
          <Edit3 size={14} className="text-[var(--green-primary)]" /> Edit Farm Details
        </h3>
        <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-[var(--text-light)]"><X size={14} /></button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: 'Farm Name', key: 'name' as const }, { label: 'Owner Name', key: 'ownerName' as const },
          { label: 'Area (acres)', key: 'area' as const, type: 'number' }, { label: 'Soil pH', key: 'soilPH' as const, type: 'number' },
          { label: 'Irrigation Source', key: 'irrigationSource' as const }, { label: '', key: 'irrigationSource' as const }, // spacer
          { label: 'Planting Date', key: 'plantingDate' as const, type: 'date' }, { label: 'Harvest Date', key: 'expectedHarvestDate' as const, type: 'date' },
        ].filter((_, i) => i !== 5).map(({ label, key, type = 'text' }) => (
          <div key={key + label} className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">{label}</label>
            <input type={type} value={form[key]} onChange={set(key)}
              className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30" />
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <button onClick={() => onSave({ name: form.name, ownerName: form.ownerName, area: parseFloat(form.area), soilPH: parseFloat(form.soilPH), irrigationSource: form.irrigationSource, plantingDate: form.plantingDate, expectedHarvestDate: form.expectedHarvestDate })}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--green-primary)] text-white text-sm font-bold hover:bg-[#1B5E20] transition-all">
          <Save size={13} /> Save Changes
        </button>
        <button onClick={onCancel} className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:bg-[var(--bg)]">Cancel</button>
      </div>
    </motion.div>
  );
}

// ── Sensor card ────────────────────────────────────────────────
function SensorCard({ label, value, unit, icon: Icon, color, status }: { label: string; value: number; unit: string; icon: any; color: string; status: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${status === 'Normal' ? 'bg-green-100 text-green-700' : status === 'Alert' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{status}</span>
      </div>
      <div className="text-2xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}<span className="text-sm font-medium text-[var(--text-light)] ml-0.5">{unit}</span></div>
      <div className="text-xs text-[var(--text-light)] mt-0.5">{label}</div>
      <div className="mt-2 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(value, 100)}%` }} transition={{ duration: 0.8 }}
          className="h-full rounded-full" style={{ background: color }} />
      </div>
    </div>
  );
}

// ── Main FarmDetail page ───────────────────────────────────────
export default function FarmDetailPage() {
  const { farmId } = useParams<{ farmId: string }>();
  const navigate = useNavigate();
  const { farms, updateFarm, deleteFarm, selectedFarm, setSelectedFarm, runPipeline, mlResult, diseaseScans } = useApp();
  const { success } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [editing, setEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const farm = farms.find(f => f.id === farmId) ?? selectedFarm;

  // Auto-select this farm when visiting its page
  useEffect(() => {
    if (farm && selectedFarm?.id !== farm.id) {
      setSelectedFarm(farm);
      runPipeline(farm);
    }
  }, [farm?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <MapPin size={36} className="text-[var(--border-strong)]" strokeWidth={1.5} />
        <p className="text-sm text-[var(--text-light)]">Farm not found.</p>
        <Link to="/farms" className="text-sm font-semibold text-[var(--green-primary)] flex items-center gap-1">
          <ArrowLeft size={13} /> Back to My Farms
        </Link>
      </div>
    );
  }

  const weather   = getFarmWeather(farm);
  const soilData  = getSoilData(farm);
  const irrigation = getIrrigationSchedule(farm);
  const farmScans = diseaseScans.filter(s => s.farmId === farm.id);

  const handleSaveEdits = (updates: Partial<Farm>) => {
    updateFarm(farm.id, updates);
    setEditing(false);
    success('Farm Updated', `${updates.name ?? farm.name} has been saved.`);
  };

  const handleDelete = () => {
    deleteFarm(farm.id);
    success('Farm Deleted', `${farm.name} has been removed.`);
    navigate('/farms');
  };

  const handleBoundaryChange = (boundary: Array<{ lat: number; lng: number }>, areaHa: number) => {
    updateFarm(farm.id, { boundary, area: parseFloat((areaHa * 2.471).toFixed(2)) });
  };

  // Days to harvest
  const daysToHarvest = farm.expectedHarvestDate
    ? Math.max(0, Math.round((new Date(farm.expectedHarvestDate).getTime() - Date.now()) / 86400000))
    : null;

  const riskData = mlResult && selectedFarm?.id === farm.id ? {
    drought: mlResult.fusion.components.drought,
    flood: mlResult.fusion.components.flood,
    pest: mlResult.fusion.components.pest,
    disease: mlResult.fusion.components.disease,
    overall: mlResult.fusion.overallRisk,
  } : { drought: 60, flood: 30, pest: 55, disease: 40, overall: 58 };

  return (
    <div className="space-y-5 pb-8">
      {/* Hero header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] p-6 shadow-lg">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }} />
        <div className="relative">
          <button onClick={() => navigate('/farms')}
            className="flex items-center gap-1.5 text-white/60 hover:text-white text-xs font-medium mb-4 transition-colors">
            <ArrowLeft size={13} /> Back to My Farms
          </button>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope' }}>{farm.name}</h1>
                <RiskBadge level={rl(farm.riskScore)} pulse={farm.riskScore >= 75} />
                {farm.isCustom && <span className="text-[10px] px-2 py-0.5 bg-white/20 text-white rounded-full font-bold">Custom</span>}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-white/70 text-sm">
                <span className="flex items-center gap-1"><MapPin size={12} />{farm.location}</span>
                <span className="flex items-center gap-1"><Leaf size={12} />{farm.crop} · {farm.growthStage}</span>
                <span className="flex items-center gap-1"><Ruler size={12} />{farm.area} {farm.areaUnit ?? 'acres'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {farm.isCustom && (
                <>
                  <button onClick={() => setEditing(v => !v)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-all">
                    <Edit3 size={12} /> Edit
                  </button>
                  <button onClick={() => setShowDeleteConfirm(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/80 hover:bg-red-500 text-white text-xs font-semibold transition-all">
                    <Trash2 size={12} /> Delete
                  </button>
                </>
              )}
              <div className="px-4 py-2 rounded-xl bg-white/10 text-center">
                <div className="text-2xl font-black text-white" style={{ fontFamily: 'Manrope', color: riskColor(farm.riskScore) }}>
                  {farm.riskScore}%
                </div>
                <div className="text-[10px] text-white/60">Risk Score</div>
              </div>
            </div>
          </div>

          {/* Quick stats row */}
          <div className="flex gap-3 mt-4 flex-wrap">
            {[
              { label: 'Soil', value: farm.soilType, icon: Layers },
              { label: 'Irrigation', value: farm.irrigationType, icon: Droplets },
              { label: 'pH', value: (farm.soilPH ?? 6.5).toString(), icon: Activity },
              { label: 'Owner', value: farm.ownerName ?? 'N/A', icon: CheckCircle },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white/80 text-xs font-medium">
                <Icon size={11} /><span className="text-white/50">{label}:</span> {value}
              </div>
            ))}
            {daysToHarvest !== null && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white/80 text-xs font-medium">
                <Calendar size={11} /><span className="text-white/50">Harvest in:</span> {daysToHarvest}d
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirm */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 size={22} className="text-red-600" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-dark)] mb-2">Delete {farm.name}?</h3>
              <p className="text-sm text-[var(--text-light)] mb-5">This will permanently remove all data for this farm.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setShowDeleteConfirm(false)}
                  className="px-5 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-[var(--bg)]">Cancel</button>
                <button onClick={handleDelete}
                  className="px-5 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit panel */}
      <AnimatePresence>
        {editing && (
          <EditFarmPanel farm={farm} onSave={handleSaveEdits} onCancel={() => setEditing(false)} />
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <div className="flex border-b border-[var(--border)] min-w-max">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-4 py-3.5 text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === id
                    ? 'border-[var(--green-primary)] text-[var(--green-primary)] bg-[var(--green-light)]'
                    : 'border-transparent text-[var(--text-light)] hover:text-[var(--text-dark)] hover:bg-[var(--bg)]'
                }`}>
                <Icon size={13} strokeWidth={activeTab === id ? 2.5 : 1.8} /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>

              {/* ── OVERVIEW ───────────────────────────── */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Overall Risk',   value: `${riskData.overall}%`,   color: riskColor(riskData.overall),   icon: AlertTriangle },
                      { label: 'Drought Risk',   value: `${riskData.drought}%`,   color: riskColor(riskData.drought),   icon: Thermometer },
                      { label: 'Pest Risk',      value: `${riskData.pest}%`,      color: riskColor(riskData.pest),      icon: Bug },
                      { label: 'Disease Risk',   value: `${riskData.disease}%`,   color: riskColor(riskData.disease),   icon: Leaf },
                    ].map(({ label, value, color, icon: Icon }) => (
                      <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ background: `${color}15` }}>
                          <Icon size={15} style={{ color }} />
                        </div>
                        <div className="text-2xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                        <div className="text-xs text-[var(--text-light)] mt-0.5">{label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Crop info */}
                    <div className="bg-[var(--green-light)] rounded-2xl border border-[var(--green-primary)]/20 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Leaf size={15} className="text-[var(--green-primary)]" />
                        <span className="text-sm font-bold text-[var(--green-primary)]">Crop Information</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        {[
                          ['Crop Type', farm.crop], ['Growth Stage', farm.growthStage],
                          ['Planting Date', farm.plantingDate ? new Date(farm.plantingDate).toLocaleDateString('en-IN') : '—'],
                          ['Expected Harvest', farm.expectedHarvestDate ? new Date(farm.expectedHarvestDate).toLocaleDateString('en-IN') : '—'],
                          ['Days to Harvest', daysToHarvest !== null ? `${daysToHarvest} days` : '—'],
                        ].map(([k, v]) => (
                          <div key={k} className="flex justify-between">
                            <span className="text-[var(--green-primary)]/60">{k}</span>
                            <span className="font-semibold text-[var(--green-primary)]">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Land info */}
                    <div className="bg-blue-50 rounded-2xl border border-blue-200 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Layers size={15} className="text-blue-600" />
                        <span className="text-sm font-bold text-blue-700">Land Information</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        {[
                          ['Total Area', `${farm.area} ${farm.areaUnit ?? 'acres'}`],
                          ['Soil Type', farm.soilType], ['Soil pH', (farm.soilPH ?? 6.5).toString()],
                          ['Irrigation', farm.irrigationType], ['State', farm.state ?? '—'], ['District', farm.district ?? '—'],
                        ].map(([k, v]) => (
                          <div key={k} className="flex justify-between">
                            <span className="text-blue-500">{k}</span>
                            <span className="font-semibold text-blue-700">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Recommendations */}
                  {mlResult && selectedFarm?.id === farm.id && (
                    <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <Brain size={14} className="text-purple-600" />
                        <span className="text-sm font-bold text-[var(--text-dark)]">AI Recommendations</span>
                      </div>
                      <div className="space-y-2">
                        {mlResult.recommendations.slice(0, 3).map((rec, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                            <CheckCircle size={12} className="text-[var(--green-primary)] mt-0.5 shrink-0" />
                            <div>
                              <div className="font-semibold text-[var(--text-dark)]">{rec.action}</div>
                              <div className="text-[var(--text-light)] mt-0.5">{rec.why} · Confidence: {rec.confidencePct}%</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── MAP ────────────────────────────────── */}
              {activeTab === 'map' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Farm Boundary Map</h3>
                      <p className="text-xs text-[var(--text-light)] mt-0.5">
                        {farm.isCustom ? 'Click "Draw" to draw your farm boundary. Drag points to adjust.' : 'Interactive farm location view.'}
                      </p>
                    </div>
                    {farm.boundary && farm.boundary.length >= 3 && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--green-light)] border border-[var(--green-primary)]/20 text-xs font-bold text-[var(--green-primary)]">
                        <CheckCircle size={12} /> Boundary set ({farm.boundary.length} pts)
                      </div>
                    )}
                  </div>
                  <FarmMapLeaflet
                    center={{ lat: farm.lat, lng: farm.lng }}
                    boundary={farm.boundary ?? []}
                    onBoundaryChange={farm.isCustom ? handleBoundaryChange : undefined}
                    farmName={farm.name}
                    height={460}
                    readonly={!farm.isCustom}
                  />
                  {farm.boundary && farm.boundary.length >= 3 && (
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Boundary Points', value: farm.boundary.length.toString() },
                        { label: 'GPS Lat', value: `${farm.lat.toFixed(4)}°N` },
                        { label: 'GPS Lng', value: `${farm.lng.toFixed(4)}°E` },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
                          <div className="text-sm font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
                          <div className="text-[10px] text-[var(--text-light)]">{label}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── WEATHER ────────────────────────────── */}
              {activeTab === 'weather' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CloudRain size={15} className="text-blue-500" />
                    <h3 className="text-sm font-bold text-[var(--text-dark)]">Weather at {farm.location}</h3>
                    <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full font-semibold">Live</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Temperature', value: `${weather.temp}°C`, icon: Thermometer, color: '#DC2626' },
                      { label: 'Humidity', value: `${weather.humidity}%`, icon: Droplets, color: '#2563EB' },
                      { label: 'Rainfall', value: `${weather.rainfall}mm`, icon: CloudRain, color: '#0891B2' },
                      { label: 'Wind Speed', value: `${weather.windSpeed}km/h`, icon: Wind, color: '#7C3AED' },
                    ].map(({ label, value, icon: Icon, color }) => (
                      <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
                          <Icon size={16} style={{ color }} />
                        </div>
                        <div>
                          <div className="text-lg font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
                          <div className="text-[10px] text-[var(--text-light)]">{label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* 7-day forecast */}
                  <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">7-Day Forecast</h4>
                    <div className="grid grid-cols-7 gap-1.5">
                      {weather.forecast.map((day, i) => (
                        <div key={i} className="text-center p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                          <div className="text-[10px] font-semibold text-[var(--text-dark)]">{day.day}</div>
                          <div className="text-xl my-1">{day.icon}</div>
                          <div className="text-xs font-bold text-[var(--text-dark)]">{day.temp}°</div>
                          <div className="text-[9px] text-blue-500 font-medium">{day.rain}mm</div>
                          <div className="text-[9px] text-[var(--text-light)]">{day.humidity}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Rainfall chart */}
                  <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Rainfall Trend (mm)</h4>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={weather.forecast} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb', fontSize: 11 }} />
                        <Bar dataKey="rain" name="Rain (mm)" fill="#2563EB" radius={[4, 4, 0, 0]} opacity={0.8} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* ── SATELLITE ──────────────────────────── */}
              {activeTab === 'satellite' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Satellite size={15} className="text-[var(--text-mid)]" />
                    <h3 className="text-sm font-bold text-[var(--text-dark)]">Satellite View — {farm.name}</h3>
                  </div>
                  <FarmMapLeaflet
                    center={{ lat: farm.lat, lng: farm.lng }}
                    boundary={farm.boundary ?? []}
                    farmName={farm.name}
                    height={400}
                    readonly
                    showSatellite
                  />
                  {mlResult && selectedFarm?.id === farm.id && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'NDVI', value: mlResult.features.ndvi.toFixed(3), color: '#16A34A', good: mlResult.features.ndvi > 0.5 },
                        { label: 'NDWI', value: mlResult.features.ndwi.toFixed(3), color: '#2563EB', good: mlResult.features.ndwi > 0 },
                        { label: 'Soil Moisture', value: `${mlResult.features.soilMoisture}%`, color: '#7C3AED', good: mlResult.features.soilMoisture > 40 },
                        { label: 'Land Temp', value: `${mlResult.features.landSurfaceTemp}°C`, color: '#DC2626', good: mlResult.features.landSurfaceTemp < 35 },
                      ].map(({ label, value, color, good }) => (
                        <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm text-center">
                          <div className="text-xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                          <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                          <span className={`mt-1.5 inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${good ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{good ? 'Good' : 'Alert'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── SOIL DATA ──────────────────────────── */}
              {activeTab === 'soil' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Layers size={15} className="text-amber-600" />
                    <h3 className="text-sm font-bold text-[var(--text-dark)]">Soil Analysis — {farm.soilType} Soil</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: 'Nitrogen (N)', value: soilData.nitrogen, unit: 'kg/ha', optimal: 80, color: '#16A34A' },
                      { label: 'Phosphorus (P)', value: soilData.phosphorus, unit: 'kg/ha', optimal: 50, color: '#2563EB' },
                      { label: 'Potassium (K)', value: soilData.potassium, unit: 'kg/ha', optimal: 70, color: '#D97706' },
                      { label: 'Organic Carbon', value: soilData.organic, unit: '%', optimal: 3, color: '#7C3AED' },
                      { label: 'EC', value: soilData.ec, unit: 'dS/m', optimal: 0.5, color: '#DC2626' },
                      { label: 'Soil Moisture', value: soilData.moisture, unit: '%', optimal: 65, color: '#0891B2' },
                    ].map(({ label, value, unit, optimal, color }) => (
                      <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-[var(--text-mid)]">{label}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${value >= optimal * 0.7 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                            {value >= optimal * 0.7 ? 'Good' : 'Low'}
                          </span>
                        </div>
                        <div className="text-2xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
                          {typeof value === 'number' && value < 10 ? value.toFixed(1) : value}<span className="text-xs font-medium text-[var(--text-light)] ml-0.5">{unit}</span>
                        </div>
                        <div className="mt-2 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((Number(value) / optimal) * 100, 100)}%` }} transition={{ duration: 0.8 }}
                            className="h-full rounded-full" style={{ background: color }} />
                        </div>
                        <div className="text-[9px] text-[var(--text-light)] mt-1">Optimal: {optimal}{unit}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle size={14} className="text-amber-600" />
                      <span className="text-sm font-bold text-amber-700">Soil Recommendations</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-amber-800">
                      {soilData.nitrogen < 70 && <li>• Apply urea @ 60 kg/ha to boost nitrogen levels</li>}
                      {soilData.organic < 2.5 && <li>• Incorporate FYM @ 5 t/ha to increase organic matter</li>}
                      {soilData.moisture < 50 && <li>• Increase irrigation frequency — soil moisture critically low</li>}
                      {(farm.soilPH ?? 6.5) < 6 && <li>• Apply agricultural lime @ 1 t/ha to correct soil acidity</li>}
                      {(farm.soilPH ?? 6.5) > 7.5 && <li>• Apply gypsum to reduce soil alkalinity</li>}
                      <li>• Next soil test recommended in 45 days</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* ── SENSORS ────────────────────────────── */}
              {activeTab === 'sensors' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity size={15} className="text-[var(--green-primary)]" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">IoT Sensor Data</h3>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <SensorCard label="Soil Moisture" value={soilData.moisture} unit="%" icon={Droplets} color="#2563EB" status={soilData.moisture < 40 ? 'Alert' : soilData.moisture < 55 ? 'Warning' : 'Normal'} />
                    <SensorCard label="Temperature" value={weather.temp} unit="°C" icon={Thermometer} color="#DC2626" status={weather.temp > 38 ? 'Alert' : 'Normal'} />
                    <SensorCard label="Humidity" value={weather.humidity} unit="%" icon={Droplets} color="#7C3AED" status={weather.humidity > 85 ? 'Warning' : 'Normal'} />
                    <SensorCard label="Soil Nitrogen" value={soilData.nitrogen} unit="kg/ha" icon={Leaf} color="#16A34A" status={soilData.nitrogen < 60 ? 'Warning' : 'Normal'} />
                    <SensorCard label="Wind Speed" value={weather.windSpeed} unit="km/h" icon={Wind} color="#0891B2" status="Normal" />
                    <SensorCard label="Soil pH" value={farm.soilPH ?? 6.5} unit="pH" icon={Activity} color="#D97706" status={(farm.soilPH ?? 6.5) < 5.5 || (farm.soilPH ?? 6.5) > 7.5 ? 'Alert' : 'Normal'} />
                  </div>
                </div>
              )}

              {/* ── DISEASE ────────────────────────────── */}
              {activeTab === 'disease' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bug size={15} className="text-red-500" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Disease History</h3>
                    </div>
                    <Link to="/disease"
                      className="flex items-center gap-1 text-xs font-semibold text-[var(--green-primary)] hover:text-[#1B5E20] transition-colors">
                      <Leaf size={11} /> Scan new image
                    </Link>
                  </div>
                  {farmScans.length === 0 ? (
                    <div className="text-center py-12 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                      <Bug size={32} className="mx-auto mb-3 text-[var(--border-strong)]" strokeWidth={1.5} />
                      <p className="text-sm font-medium text-[var(--text-dark)]">No disease scans for this farm</p>
                      <p className="text-xs text-[var(--text-light)] mt-1">Go to Disease Detection to scan a leaf image</p>
                      <Link to="/disease" className="inline-block mt-3 px-4 py-2 rounded-xl bg-[var(--green-primary)] text-white text-xs font-bold hover:bg-[#1B5E20]">
                        Scan Now
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {farmScans.map((scan, i) => (
                        <motion.div key={scan.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                          className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-[var(--border)] shadow-sm">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shrink-0">
                            {scan.imageUrl ? <img src={scan.imageUrl} alt={scan.disease} className="w-full h-full object-cover rounded-xl" /> : <Leaf size={16} className="text-green-600" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[var(--text-dark)]">{scan.disease}</span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${scan.severity === 'critical' ? 'bg-red-100 text-red-700' : scan.severity === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'}`}>{scan.severity}</span>
                              {scan.treated && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 text-green-700">Treated</span>}
                            </div>
                            <div className="text-xs text-[var(--text-light)] italic">{scan.pathogen}</div>
                            <div className="text-[10px] text-[var(--text-light)] mt-1">{scan.confidence}% confidence · {new Date(scan.scannedAt).toLocaleDateString('en-IN')}</div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── AI PREDICTION ──────────────────────── */}
              {activeTab === 'prediction' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain size={15} className="text-purple-600" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Risk Prediction</h3>
                    </div>
                    <Link to="/prediction" className="text-xs font-semibold text-purple-600 hover:text-purple-800">Full Analysis →</Link>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: 'Overall',  value: riskData.overall,  color: riskColor(riskData.overall) },
                      { label: 'Drought',  value: riskData.drought,  color: riskColor(riskData.drought) },
                      { label: 'Flood',    value: riskData.flood,    color: riskColor(riskData.flood) },
                      { label: 'Pest',     value: riskData.pest,     color: riskColor(riskData.pest) },
                      { label: 'Disease',  value: riskData.disease,  color: riskColor(riskData.disease) },
                      { label: 'Market',   value: 42,                color: riskColor(42) },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-[var(--text-mid)]">{label} Risk</span>
                          <RiskBadge level={rl(value)} size="sm" />
                        </div>
                        <div className="text-2xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}%</div>
                        <div className="mt-2 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8 }}
                            className="h-full rounded-full" style={{ background: color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  {mlResult && selectedFarm?.id === farm.id && (
                    <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                      <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">7-Day Forecast</h4>
                      <ResponsiveContainer width="100%" height={180}>
                        <AreaChart data={mlResult.timeline.map(d => ({ day: d.day, risk: d.riskScore }))} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="fg-risk" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                          <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb', fontSize: 11 }} />
                          <Area type="monotone" dataKey="risk" name="Risk %" stroke="#DC2626" fill="url(#fg-risk)" strokeWidth={2.5} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              )}

              {/* ── IRRIGATION ─────────────────────────── */}
              {activeTab === 'irrigation' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Droplets size={15} className="text-blue-500" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Irrigation Schedule</h3>
                    </div>
                    <Link to="/irrigation" className="text-xs font-semibold text-blue-600 hover:text-blue-800">Smart Planner →</Link>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Method', value: farm.irrigationType, color: '#2563EB' },
                      { label: 'Source', value: farm.irrigationSource ?? 'Borewell', color: '#0891B2' },
                      { label: 'Efficiency', value: farm.irrigationType === 'Drip' ? '92%' : farm.irrigationType === 'Sprinkler' ? '78%' : '55%', color: '#16A34A' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm text-center">
                        <div className="text-lg font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                        <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--border)] bg-blue-50">
                      <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider">Next 7 Days Schedule</h4>
                    </div>
                    <div className="divide-y divide-[var(--border)]">
                      {irrigation.map((slot, i) => (
                        <div key={i} className={`flex items-center gap-4 px-4 py-3 ${slot.scheduled ? 'bg-blue-50/30' : ''}`}>
                          <div className={`w-2 h-2 rounded-full shrink-0 ${slot.scheduled ? 'bg-blue-500' : 'bg-gray-200'}`} />
                          <div className="flex-1 text-xs font-medium text-[var(--text-dark)]">{slot.day}</div>
                          {slot.scheduled ? (
                            <>
                              <span className="text-xs font-bold text-blue-600 px-2 py-0.5 rounded-lg bg-blue-100">Irrigate</span>
                              <span className="text-[10px] text-[var(--text-light)]">{slot.duration} · {slot.volume}</span>
                            </>
                          ) : (
                            <span className="text-[10px] text-[var(--text-light)]">No irrigation</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── HARVEST TIMELINE ───────────────────── */}
              {activeTab === 'harvest' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-amber-600" />
                    <h3 className="text-sm font-bold text-[var(--text-dark)]">Harvest Timeline</h3>
                  </div>
                  {!farm.expectedHarvestDate ? (
                    <div className="text-center py-10 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                      <Calendar size={28} className="mx-auto mb-3 text-[var(--border-strong)]" strokeWidth={1.5} />
                      <p className="text-sm text-[var(--text-light)]">No harvest date set. Edit farm details to add one.</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { label: 'Planting Date', value: farm.plantingDate ? new Date(farm.plantingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—', color: '#16A34A' },
                          { label: 'Harvest Date', value: new Date(farm.expectedHarvestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), color: '#D97706' },
                          { label: 'Days Remaining', value: daysToHarvest !== null ? `${daysToHarvest} days` : '—', color: '#DC2626' },
                        ].map(({ label, value, color }) => (
                          <div key={label} className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm text-center">
                            <div className="text-lg font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                            <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Harvest progress bar */}
                      {farm.plantingDate && daysToHarvest !== null && (
                        <div className="bg-white rounded-2xl border border-[var(--border)] p-5 shadow-sm">
                          <div className="flex justify-between text-xs font-semibold text-[var(--text-mid)] mb-2">
                            <span>Planting</span><span>Harvest</span>
                          </div>
                          {(() => {
                            const total = (new Date(farm.expectedHarvestDate).getTime() - new Date(farm.plantingDate).getTime()) / 86400000;
                            const elapsed = total - daysToHarvest;
                            const pct = Math.max(0, Math.min(100, (elapsed / total) * 100));
                            return (
                              <div className="h-4 bg-[var(--border)] rounded-full overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                                  className="h-full rounded-full bg-gradient-to-r from-green-400 to-amber-400" />
                              </div>
                            );
                          })()}
                          <div className="flex justify-between text-[10px] text-[var(--text-light)] mt-1.5">
                            <span>{farm.plantingDate ? new Date(farm.plantingDate).toLocaleDateString('en-IN') : '—'}</span>
                            <span>{new Date(farm.expectedHarvestDate).toLocaleDateString('en-IN')}</span>
                          </div>
                        </div>
                      )}

                      {/* Harvest checklist */}
                      <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle size={14} className="text-amber-600" />
                          <span className="text-sm font-bold text-amber-700">Pre-Harvest Checklist</span>
                        </div>
                        <div className="space-y-2">
                          {[
                            { task: 'Conduct final pest & disease inspection', done: daysToHarvest !== null && daysToHarvest < 21 },
                            { task: 'Stop irrigation 7–10 days before harvest', done: daysToHarvest !== null && daysToHarvest < 10 },
                            { task: 'Arrange harvest equipment / labour', done: false },
                            { task: 'Check APMC market prices for best sell date', done: false },
                            { task: 'Prepare storage / transport logistics', done: false },
                          ].map(({ task, done }, i) => (
                            <div key={i} className="flex items-center gap-2.5 text-xs">
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${done ? 'border-amber-500 bg-amber-500' : 'border-amber-300'}`}>
                                {done && <CheckCircle size={10} className="text-white" />}
                              </div>
                              <span className={done ? 'line-through text-amber-400' : 'text-amber-800'}>{task}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Yield estimate */}
                      <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm">
                        <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider flex items-center gap-2">
                          <TrendingUp size={13} className="text-[var(--green-primary)]" /> Yield Estimate
                        </h4>
                        <div className="grid grid-cols-3 gap-3 text-center">
                          {[
                            { label: 'Expected Yield', value: `${(farm.area * (farm.crop === 'Paddy' ? 25 : farm.crop === 'Cotton' ? 12 : 20)).toFixed(0)} qt`, color: '#16A34A' },
                            { label: 'Market Rate', value: farm.crop === 'Paddy' ? '₹2,180/qt' : farm.crop === 'Cotton' ? '₹6,850/qt' : '₹1,900/qt', color: '#2563EB' },
                            { label: 'Est. Revenue', value: `₹${((farm.area * (farm.crop === 'Paddy' ? 25 : farm.crop === 'Cotton' ? 12 : 20)) * (farm.crop === 'Paddy' ? 2180 : farm.crop === 'Cotton' ? 6850 : 1900) / 1000).toFixed(0)}K`, color: '#D97706' },
                          ].map(({ label, value, color }) => (
                            <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                              <div className="text-lg font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                              <div className="text-[9px] text-[var(--text-light)] mt-0.5">{label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom quick-nav */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'AI Prediction', to: '/prediction' },
          { label: 'Disease Scan', to: '/disease' },
          { label: 'Weather', to: '/weather' },
          { label: 'Market', to: '/market' },
          { label: 'Reports', to: '/reports' },
        ].map(({ label, to }) => (
          <Link key={to} to={to}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[var(--border)] text-xs font-medium text-[var(--text-mid)] hover:border-[var(--green-secondary)] hover:text-[var(--green-primary)] hover:bg-[var(--green-light)] transition-all shadow-sm">
            {label} →
          </Link>
        ))}
      </div>
    </div>
  );
}
