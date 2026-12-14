import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, RefreshCw, Sprout, TrendingUp, Droplets,
  Zap, Calculator, CheckCircle,
  BarChart2, Leaf
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

// ── Crop recommendation logic ─────────────────────────────────────────────
const CROP_MATRIX = [
  { crop: 'Paddy',     minPH: 5.5, maxPH: 7.0, minN: 60, minRain: 100, tempRange: [20,35], profit: 45000, days: 120, emoji: '🌾' },
  { crop: 'Cotton',    minPH: 6.0, maxPH: 8.0, minN: 50, minRain: 50,  tempRange: [21,38], profit: 52000, days: 180, emoji: '🌿' },
  { crop: 'Maize',     minPH: 5.8, maxPH: 7.2, minN: 70, minRain: 60,  tempRange: [18,32], profit: 38000, days: 100, emoji: '🌽' },
  { crop: 'Groundnut', minPH: 6.0, maxPH: 7.5, minN: 40, minRain: 50,  tempRange: [22,35], profit: 48000, days: 130, emoji: '🥜' },
  { crop: 'Wheat',     minPH: 6.0, maxPH: 7.5, minN: 80, minRain: 40,  tempRange: [10,25], profit: 36000, days: 110, emoji: '🌾' },
  { crop: 'Sugarcane', minPH: 6.0, maxPH: 8.0, minN: 90, minRain: 80,  tempRange: [20,38], profit: 65000, days: 360, emoji: '🌱' },
  { crop: 'Tomato',    minPH: 6.0, maxPH: 7.0, minN: 80, minRain: 60,  tempRange: [18,30], profit: 55000, days: 90,  emoji: '🍅' },
  { crop: 'Onion',     minPH: 6.0, maxPH: 7.5, minN: 60, minRain: 40,  tempRange: [15,30], profit: 42000, days: 120, emoji: '🧅' },
];

function recommendCrops(ph: number, n: number, p: number, k: number, temp: number, rain: number, _hum: number) {
  return CROP_MATRIX.map(crop => {
    let score = 100;
    if (ph < crop.minPH || ph > crop.maxPH) score -= 30;
    if (n < crop.minN) score -= 20;
    if (rain < crop.minRain) score -= 15;
    if (temp < crop.tempRange[0] || temp > crop.tempRange[1]) score -= 25;
    score += (p - 40) * 0.1;
    score += (k - 50) * 0.1;
    score = Math.max(10, Math.min(99, Math.round(score)));
    return { ...crop, confidence: score };
  }).sort((a, b) => b.confidence - a.confidence).slice(0, 4);
}

function buildYieldTrend(area: number, crop: string) {
  const baseYield = { Paddy: 25, Cotton: 12, Maize: 30, Groundnut: 18, Wheat: 28, Sugarcane: 400, Tomato: 50, Onion: 35 }[crop] ?? 25;
  return Array.from({ length: 8 }, (_, i) => ({
    week: `W${i + 1}`,
    actual:    i < 5 ? Math.round(area * baseYield * (0.4 + i * 0.12) + Math.sin(i) * 2) : null,
    projected: Math.round(area * baseYield * (0.4 + i * 0.12)),
  }));
}

function buildIrrigationSchedule(irrigationType: string, area: number, moisture: number) {
  const freq = { Drip: 2, Sprinkler: 3, Flood: 7, Canal: 5, Borewell: 4, Rainfed: 0, Pond: 5 }[irrigationType] ?? 4;
  const vol  = area * (irrigationType === 'Drip' ? 120 : irrigationType === 'Sprinkler' ? 180 : 250);
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return days.map((day, i) => ({
    day, irrigate: freq > 0 && i % freq === 0,
    volume: freq > 0 && i % freq === 0 ? vol : 0,
    moisture: Math.round(moisture - i * 3 + (freq > 0 && i % freq === 0 ? 18 : 0)),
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

const TABS = [
  { id: 'recommend',   label: 'Crop Recommendation', icon: Sprout },
  { id: 'yield',       label: 'Yield Prediction',    icon: TrendingUp },
  { id: 'irrigation',  label: 'Irrigation',          icon: Droplets },
  { id: 'fertilizer',  label: 'Fertilizer',          icon: Zap },
] as const;
type TabId = typeof TABS[number]['id'];

export default function AIPredictionPage() {
  const { selectedFarm, mlResult, mlLoading, runPipeline, lastRunAt, farmWeather } = useApp();
  const { success } = useToast();

  const [activeTab, setActiveTab] = useState<TabId>('recommend');
  const [running, setRunning]     = useState(false);

  // Form inputs seeded from selected farm
  const [soilPH,    setSoilPH]    = useState((selectedFarm?.soilPH ?? 6.5).toString());
  const [nitrogen,  setNitrogen]  = useState('75');
  const [phosphorus,setPhosphorus]= useState('42');
  const [potassium, setPotassium] = useState('58');
  const [temp,      setTemp]      = useState(farmWeather.temperature.toString());
  const [rainfall,  setRainfall]  = useState(farmWeather.rainfall.toString());
  const [humidity,  setHumidity]  = useState(farmWeather.humidity.toString());
  const [showRecs,  setShowRecs]  = useState(false);

  const recs = recommendCrops(
    parseFloat(soilPH) || 6.5,
    parseFloat(nitrogen) || 75,
    parseFloat(phosphorus) || 42,
    parseFloat(potassium) || 58,
    parseFloat(temp) || 30,
    parseFloat(rainfall) || 5,
    parseFloat(humidity) || 65,
  );

  const yieldTrend      = buildYieldTrend(selectedFarm?.area ?? 5, selectedFarm?.crop ?? 'Paddy');
  const irrigationSched = buildIrrigationSchedule(
    selectedFarm?.irrigationType ?? 'Drip',
    selectedFarm?.area ?? 5,
    52,
  );

  const handleRunRec = async () => {
    setRunning(true);
    await new Promise(r => setTimeout(r, 1100));
    setShowRecs(true);
    setRunning(false);
    success('Analysis Complete', `Top crop recommendation: ${recs[0].crop} (${recs[0].confidence}% confidence)`);
  };

  const handleRunPipeline = () => {
    if (selectedFarm) runPipeline(selectedFarm);
  };

  // Fertilizer recommendation from farm data
  const fertRec = {
    N: Math.max(0, 120 - parseFloat(nitrogen || '75')),
    P: Math.max(0, 60  - parseFloat(phosphorus || '42')),
    K: Math.max(0, 80  - parseFloat(potassium || '58')),
    organic: ['Vermicompost 2–3 t/ha for organic carbon', 'Bone meal 200 kg/ha for phosphorus', 'Neem cake 500 kg/ha — dual pest deterrent'],
    timing: [
      { stage: 'Base Application (Transplanting)',  n: 40, p: 100, k: 50,  days: 0 },
      { stage: 'First Top Dress (21 DAS)',           n: 40, p: 0,   k: 30,  days: 21 },
      { stage: 'Second Top Dress (42 DAS)',          n: 20, p: 0,   k: 20,  days: 42 },
    ],
  };

  const daysToHarvest = selectedFarm?.expectedHarvestDate
    ? Math.max(0, Math.round((new Date(selectedFarm.expectedHarvestDate).getTime() - Date.now()) / 86400000))
    : null;

  const estYield = (selectedFarm?.area ?? 5) * ({ Paddy: 25, Cotton: 12, Maize: 30, Sugarcane: 400 }[selectedFarm?.crop ?? ''] ?? 25);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Brain}
        title="AI Prediction Center"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · ${selectedFarm.crop} · ${selectedFarm.growthStage} · 6 risk models active`
          : 'ML-powered crop recommendation · Yield prediction · Irrigation & fertilizer planning'}
        badge={mlLoading ? 'Running…' : mlResult ? 'ML Active' : 'Ready'}
        gradient="from-[#1a1a2e] via-[#16213e] to-[#0f172a]"
        action={
          <div className="flex items-center gap-2">
            {lastRunAt && (
              <span className="text-white/60 text-[10px] hidden sm:block">
                {lastRunAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <Button size="sm" variant="outline" onClick={handleRunPipeline} disabled={mlLoading}>
              <RefreshCw size={12} className={mlLoading ? 'animate-spin' : ''} />
              {mlLoading ? 'Running…' : 'Re-run'}
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        <div className="flex border-b border-[var(--border)] overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-5 py-3.5 text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${
                activeTab === id
                  ? 'border-[var(--green-primary)] text-[var(--green-primary)] bg-[var(--green-light)]'
                  : 'border-transparent text-[var(--text-light)] hover:text-[var(--text-dark)] hover:bg-[var(--bg)]'
              }`}>
              <Icon size={13} strokeWidth={activeTab === id ? 2.5 : 1.8} /> {label}
            </button>
          ))}
        </div>

        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>

              {/* ── CROP RECOMMENDATION ──────────────────── */}
              {activeTab === 'recommend' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Input form */}
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
                        <Calculator size={14} className="text-[var(--green-primary)]" /> Soil & Climate Inputs
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Soil pH', value: soilPH, set: setSoilPH, placeholder: '6.5', hint: '5.5–8.0' },
                          { label: 'Nitrogen (N) kg/ha', value: nitrogen, set: setNitrogen, placeholder: '75', hint: 'ppm' },
                          { label: 'Phosphorus (P) kg/ha', value: phosphorus, set: setPhosphorus, placeholder: '42', hint: 'ppm' },
                          { label: 'Potassium (K) kg/ha', value: potassium, set: setPotassium, placeholder: '58', hint: 'ppm' },
                          { label: 'Temperature (°C)', value: temp, set: setTemp, placeholder: '30', hint: 'avg' },
                          { label: 'Rainfall (mm/day)', value: rainfall, set: setRainfall, placeholder: '5', hint: 'avg' },
                          { label: 'Humidity (%)', value: humidity, set: setHumidity, placeholder: '65', hint: '' },
                        ].map(({ label, value, set, placeholder, hint }) => (
                          <div key={label} className="space-y-1">
                            <label className="block text-[10px] font-semibold text-[var(--text-mid)] uppercase tracking-wider">{label}</label>
                            <div className="relative">
                              <input type="number" value={value} onChange={e => set(e.target.value)} placeholder={placeholder}
                                className="w-full border border-[var(--border)] rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30 focus:border-[var(--green-secondary)] transition-all pr-8" />
                              {hint && <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-[var(--text-light)]">{hint}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                      <Button fullWidth className="mt-4" onClick={handleRunRec} disabled={running}>
                        {running ? (
                          <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                            className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full" /> Analysing…</>
                        ) : (
                          <><Brain size={13} /> Get Crop Recommendation</>
                        )}
                      </Button>
                    </div>

                    {/* Results */}
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
                        <Sprout size={14} className="text-[var(--green-primary)]" /> Recommended Crops
                      </h3>
                      <AnimatePresence>
                        {showRecs ? (
                          <div className="space-y-3">
                            {recs.map((rec, i) => (
                              <motion.div key={rec.crop}
                                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                                className={`p-4 rounded-xl border-2 ${i === 0 ? 'border-[var(--green-secondary)] bg-[var(--green-light)]' : 'border-[var(--border)] bg-white'}`}>
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xl">{rec.emoji}</span>
                                    <div>
                                      <div className={`text-sm font-bold ${i === 0 ? 'text-[var(--green-primary)]' : 'text-[var(--text-dark)]'}`}>
                                        {rec.crop} {i === 0 && <span className="text-[9px] bg-[var(--green-primary)] text-white px-1.5 py-0.5 rounded ml-1">Best Match</span>}
                                      </div>
                                      <div className="text-[10px] text-[var(--text-light)]">{rec.days} days · Medium water</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-lg font-black" style={{ fontFamily: 'Manrope', color: i === 0 ? 'var(--green-primary)' : 'var(--text-dark)' }}>
                                      {rec.confidence}%
                                    </div>
                                    <div className="text-[9px] text-[var(--text-light)]">Confidence</div>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between text-xs mt-2">
                                  <span className="text-[var(--text-light)]">Est. Profit/acre:</span>
                                  <span className="font-bold text-[var(--green-primary)]">₹{(rec.profit / selectedFarm?.area! || rec.profit / 5).toLocaleString()}</span>
                                </div>
                                <div className="mt-2 h-1.5 bg-white rounded-full overflow-hidden">
                                  <motion.div initial={{ width: 0 }} animate={{ width: `${rec.confidence}%` }} transition={{ duration: 0.8, delay: i * 0.08 }}
                                    className="h-full rounded-full bg-[var(--green-primary)]" />
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center py-12 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                            <div className="text-center">
                              <Sprout size={28} className="mx-auto mb-3 text-[var(--border-strong)]" strokeWidth={1.5} />
                              <p className="text-sm text-[var(--text-light)]">Enter soil data and click "Get Recommendation"</p>
                            </div>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              )}

              {/* ── YIELD PREDICTION ─────────────────────── */}
              {activeTab === 'yield' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Est. Yield',      value: `${estYield} qt`,    color: '#16A34A' },
                      { label: 'Harvest Date',    value: selectedFarm?.expectedHarvestDate ? new Date(selectedFarm.expectedHarvestDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'}) : 'Not set', color: '#D97706' },
                      { label: 'Days to Harvest', value: daysToHarvest !== null ? `${daysToHarvest}d` : '—',  color: '#DC2626' },
                      { label: 'Confidence',      value: mlResult ? `${mlResult.models[0]?.confidence ?? 85}%` : '85%', color: '#7C3AED' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm text-center">
                        <div className="text-xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                        <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Growth trend */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">
                      Growth Trend — Actual vs Projected (quintals)
                    </h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={yieldTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="week" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Line type="monotone" dataKey="projected" name="Projected" stroke="#7C3AED" strokeWidth={2} strokeDasharray="5 3"
                          dot={{ fill: '#7C3AED', r: 3, stroke: 'white', strokeWidth: 2 }} connectNulls />
                        <Line type="monotone" dataKey="actual" name="Actual" stroke="#16A34A" strokeWidth={2.5}
                          dot={{ fill: '#16A34A', r: 4, stroke: 'white', strokeWidth: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Factors */}
                  {mlResult && (
                    <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                      <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Yield Factors</h4>
                      <div className="space-y-2">
                        {[
                          { factor: 'Weather Conditions',    pct: 35, color: '#2563EB' },
                          { factor: 'Soil Health',           pct: 25, color: '#16A34A' },
                          { factor: 'Vegetation Vigour',     pct: 20, color: '#059669' },
                          { factor: 'Nutrient Levels',       pct: 15, color: '#D97706' },
                          { factor: 'Management Practices',  pct: 5,  color: '#7C3AED' },
                        ].map(({ factor, pct, color }) => (
                          <div key={factor}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-[var(--text-mid)]">{factor}</span>
                              <span className="font-bold" style={{ color }}>{pct}%</span>
                            </div>
                            <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
                                className="h-full rounded-full" style={{ background: color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── IRRIGATION ───────────────────────────── */}
              {activeTab === 'irrigation' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: 'Water Needed Today', value: `${Math.round((selectedFarm?.area ?? 5) * 140)}L`, color: '#2563EB' },
                      { label: 'Next Irrigation',    value: irrigationSched.find(d => d.irrigate)?.day ?? 'Today', color: '#0891B2' },
                      { label: 'Method',             value: selectedFarm?.irrigationType ?? 'Drip', color: '#16A34A' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm text-center">
                        <div className="text-xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                        <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Weekly schedule */}
                  <div className="bg-white rounded-xl border border-[var(--border)] shadow-sm overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--border)] bg-blue-50">
                      <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider">Weekly Irrigation Schedule</h4>
                    </div>
                    <div className="divide-y divide-[var(--border)]">
                      {irrigationSched.map((slot, i) => (
                        <div key={i} className={`flex items-center gap-4 px-4 py-3 ${slot.irrigate ? 'bg-blue-50/30' : ''}`}>
                          <div className={`w-2 h-2 rounded-full shrink-0 ${slot.irrigate ? 'bg-blue-500' : 'bg-gray-200'}`} />
                          <div className="flex-1 text-xs font-medium text-[var(--text-dark)]">{slot.day}</div>
                          {slot.irrigate ? (
                            <>
                              <span className="text-xs font-bold text-blue-600 px-2 py-0.5 rounded-lg bg-blue-100">Irrigate</span>
                              <span className="text-[10px] text-[var(--text-light)]">{slot.volume.toLocaleString()}L</span>
                            </>
                          ) : (
                            <span className="text-[10px] text-[var(--text-light)]">Rest day</span>
                          )}
                          <div className="w-20">
                            <div className="text-[9px] text-[var(--text-light)] mb-0.5">Soil {slot.moisture}%</div>
                            <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-blue-400" style={{ width: `${Math.min(slot.moisture, 100)}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Soil moisture chart */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Predicted Soil Moisture (%)</h4>
                    <ResponsiveContainer width="100%" height={150}>
                      <AreaChart data={irrigationSched} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gMoist" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#2563EB" fill="url(#gMoist)" strokeWidth={2.5}
                          dot={{ fill: '#2563EB', r: 3, stroke: 'white', strokeWidth: 2 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* ── FERTILIZER ───────────────────────────── */}
              {activeTab === 'fertilizer' && (
                <div className="space-y-5">
                  {/* NPK recommendations */}
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-dark)] mb-3 flex items-center gap-2">
                      <Zap size={14} className="text-amber-500" /> NPK Application Required
                    </h3>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {[
                        { label: 'Nitrogen (N)', value: fertRec.N, unit: 'kg/ha', color: '#16A34A', bg: 'bg-green-50 border-green-200' },
                        { label: 'Phosphorus (P)', value: fertRec.P, unit: 'kg/ha', color: '#2563EB', bg: 'bg-blue-50 border-blue-200' },
                        { label: 'Potassium (K)', value: fertRec.K, unit: 'kg/ha', color: '#D97706', bg: 'bg-amber-50 border-amber-200' },
                      ].map(({ label, value, unit, color, bg }) => (
                        <div key={label} className={`p-4 rounded-xl border text-center ${bg}`}>
                          <div className="text-3xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                          <div className="text-[10px] font-semibold" style={{ color }}>{unit}</div>
                          <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Application timing chart */}
                  <div className="bg-white rounded-xl border border-[var(--border)] p-4 shadow-sm">
                    <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Application Schedule (% of total)</h4>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={fertRec.timing} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
                        <XAxis dataKey="stage" tick={{ fill: '#9CA3AF', fontSize: 9 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Bar dataKey="n" name="N%" fill="#16A34A" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="p" name="P%" fill="#2563EB" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="k" name="K%" fill="#D97706" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Organic alternatives */}
                  <div className="bg-green-50 rounded-xl border border-green-200 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Leaf size={14} className="text-green-700" />
                      <span className="text-sm font-bold text-green-700">Organic Alternatives</span>
                    </div>
                    <div className="space-y-2">
                      {fertRec.organic.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-green-800">
                          <CheckCircle size={11} className="text-green-600 mt-0.5 shrink-0" />
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cost comparison */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Chemical',  value: '₹2,850', sub: 'per acre',  color: '#DC2626', good: false },
                      { label: 'Organic',   value: '₹3,420', sub: 'per acre',  color: '#16A34A', good: true  },
                      { label: 'Mixed',     value: '₹3,100', sub: 'Recommended', color: '#D97706', good: true },
                    ].map(({ label, value, sub, color, good }) => (
                      <div key={label} className={`p-3 rounded-xl border text-center ${good ? 'border-green-200 bg-green-50' : 'border-[var(--border)] bg-white'}`}>
                        <div className="text-lg font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                        <div className="text-[10px] font-semibold" style={{ color }}>{label}</div>
                        <div className="text-[9px] text-[var(--text-light)]">{sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Risk models section from ML pipeline */}
      {mlResult && (
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart2 size={15} className="text-[var(--green-primary)]" />
              <h3 className="text-sm font-bold text-[var(--text-dark)]">Live ML Risk Models</h3>
            </div>
            <span className="text-xs text-[var(--text-light)]">Confidence scores from current pipeline run</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {mlResult.models.map(m => {
              const color = m.probability >= 75 ? '#DC2626' : m.probability >= 55 ? '#D97706' : '#16A34A';
              return (
                <div key={m.riskType} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold capitalize text-[var(--text-mid)]">{m.riskType}</span>
                    <span className="text-[10px] text-[var(--text-light)]">{m.model.replace('Random', 'RF')}</span>
                  </div>
                  <div className="text-2xl font-black" style={{ fontFamily: 'Manrope', color }}>{m.probability}%</div>
                  <div className="text-[9px] text-[var(--text-light)] mt-0.5">Confidence: {m.confidence}%</div>
                  <div className="mt-1.5 h-1.5 bg-white rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${m.probability}%` }} transition={{ duration: 0.8 }}
                      className="h-full rounded-full" style={{ background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
