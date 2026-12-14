import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  MapPin, Plus, Leaf, Droplets, Layers, CheckCircle,
  Sprout, Gauge, X, Trash2, ChevronRight,
  ChevronLeft, Map, Info, User, Edit3, Eye, Save
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import type { Farm } from '../types';

// ── Constants ─────────────────────────────────────────────────────────────
const CROPS       = ['Paddy','Cotton','Sugarcane','Maize','Groundnut','Wheat','Tomato','Onion','Banana','Coconut'];
const SOIL_TYPES  = ['Clay','Black','Red Loamy','Alluvial','Sandy Loam','Clay Loam','Laterite'];
const IRRIGATIONS = ['Drip','Sprinkler','Flood','Canal','Borewell','Rainfed','Pond'];
const STAGES      = ['Seedling','Vegetative','Tillering','Flowering','Grain Filling','Maturity'];
const STATES      = ['Tamil Nadu','Maharashtra','Punjab','Gujarat','Karnataka','Andhra Pradesh','Telangana','Rajasthan','Uttar Pradesh','Madhya Pradesh'];
const AREA_UNITS  = ['acres','hectares'];
const INDIA_COORDS = [
  { label: 'Salem, Tamil Nadu',        lat: 11.6643, lng: 78.1460 },
  { label: 'Coimbatore, Tamil Nadu',   lat: 11.0168, lng: 76.9558 },
  { label: 'Madurai, Tamil Nadu',      lat: 9.9252,  lng: 78.1198 },
  { label: 'Thanjavur, Tamil Nadu',    lat: 10.7870, lng: 79.1378 },
  { label: 'Nashik, Maharashtra',      lat: 20.0059, lng: 73.7898 },
  { label: 'Ludhiana, Punjab',         lat: 30.9010, lng: 75.8573 },
  { label: 'Guntur, Andhra Pradesh',   lat: 16.3067, lng: 80.4365 },
  { label: 'Warangal, Telangana',      lat: 17.9784, lng: 79.5941 },
  { label: 'Kota, Rajasthan',          lat: 25.2138, lng: 75.8648 },
];

const riskColor = (v: number) =>
  v >= 75 ? '#DC2626' : v >= 55 ? '#D97706' : v >= 35 ? '#CA8A04' : '#16A34A';
const rl = (v: number): 'low'|'moderate'|'high'|'critical' =>
  v >= 75 ? 'critical' : v >= 55 ? 'high' : v >= 35 ? 'moderate' : 'low';

// ── Form field components ─────────────────────────────────────────────────
function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 flex items-center gap-1"><Info size={10} />{error}</p>}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = 'text', error }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; error?: boolean;
}) {
  return (
    <input type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-dark)] bg-white focus:outline-none focus:ring-2 transition-all ${
        error ? 'border-red-400 focus:ring-red-200' : 'border-[var(--border)] focus:ring-[var(--green-secondary)]/30 focus:border-[var(--green-secondary)]'
      }`}
    />
  );
}

function SelectInput({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-dark)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30 focus:border-[var(--green-secondary)] transition-all">
      <option value="">Select...</option>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

// ── Add Farm form state ───────────────────────────────────────────────────
interface FormData {
  name: string; ownerName: string; state: string; district: string; village: string;
  area: string; areaUnit: string; soilType: string; soilPH: string; irrigationType: string; irrigationSource: string;
  crop: string; growthStage: string; plantingDate: string; expectedHarvestDate: string;
  lat: string; lng: string; locationPreset: string;
}

const EMPTY_FORM: FormData = {
  name: '', ownerName: '', state: 'Tamil Nadu', district: '', village: '',
  area: '', areaUnit: 'acres', soilType: 'Clay', soilPH: '6.5', irrigationType: 'Drip', irrigationSource: '',
  crop: 'Paddy', growthStage: 'Vegetative', plantingDate: '', expectedHarvestDate: '',
  lat: '', lng: '', locationPreset: '',
};

const STEPS = [
  { title: 'Basic Info',   icon: User, desc: 'Farm name & location' },
  { title: 'Land Details', icon: Layers, desc: 'Soil & irrigation' },
  { title: 'Crop Info',    icon: Sprout, desc: 'Crop & schedule' },
  { title: 'GPS Location', icon: Map,   desc: 'Map coordinates' },
];

function validate(form: FormData, step: number): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 0) {
    if (!form.name.trim()) errors.name = 'Farm name is required';
    if (!form.state) errors.state = 'State is required';
  }
  if (step === 1) {
    if (!form.area || isNaN(Number(form.area)) || Number(form.area) <= 0) errors.area = 'Valid area is required';
  }
  if (step === 2) {
    if (!form.crop) errors.crop = 'Crop type is required';
  }
  return errors;
}

// ── Add Farm Modal ────────────────────────────────────────────────────────
function AddFarmModal({ onClose, onSave }: { onClose: () => void; onSave: (farm: Farm) => void }) {
  const { addFarm } = useApp();
  const [step, setStep]   = useState(0);
  const [form, setForm]   = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone]   = useState(false);

  const set = (key: keyof FormData) => (v: string) => {
    setForm(p => ({ ...p, [key]: v }));
    setErrors(p => { const n = { ...p }; delete n[key]; return n; });
  };

  const handlePreset = (preset: string) => {
    const coord = INDIA_COORDS.find(c => c.label === preset);
    if (coord) setForm(p => ({ ...p, locationPreset: preset, lat: coord.lat.toString(), lng: coord.lng.toString() }));
  };

  const handleNext = () => {
    const errs = validate(form, step);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setStep(s => s + 1);
  };

  const handleSave = async () => {
    const errs = validate(form, step);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    const coord = INDIA_COORDS.find(c => c.label === form.locationPreset);
    const lat = parseFloat(form.lat) || coord?.lat || 11.6643;
    const lng = parseFloat(form.lng) || coord?.lng || 78.1460;
    const newFarm = addFarm({
      name: form.name.trim(), ownerName: form.ownerName.trim() || undefined,
      crop: form.crop,
      location: [form.district, form.state].filter(Boolean).join(', ') || form.state,
      state: form.state, district: form.district || undefined, village: form.village || undefined,
      area: parseFloat(form.area), areaUnit: form.areaUnit as 'acres'|'hectares',
      soilType: form.soilType, soilPH: parseFloat(form.soilPH) || 6.5,
      irrigationType: form.irrigationType, irrigationSource: form.irrigationSource || undefined,
      lat, lng, growthStage: form.growthStage,
      plantingDate: form.plantingDate || undefined, expectedHarvestDate: form.expectedHarvestDate || undefined,
    });
    setSaving(false);
    setDone(true);
    setTimeout(() => { onSave(newFarm); onClose(); }, 1400);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Sprout size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Register New Farm</h2>
                <p className="text-white/70 text-xs">Step {step + 1} of {STEPS.length}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="flex gap-2">
            {STEPS.map((_, i) => (
              <div key={i} className={`flex-1 rounded-full h-1.5 transition-all ${i <= step ? 'bg-white' : 'bg-white/25'}`} />
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {STEPS.map((s, i) => (
              <div key={i} className={`text-[10px] font-semibold transition-all ${i === step ? 'text-white' : 'text-white/40'}`}>{s.title}</div>
            ))}
          </div>
        </div>

        {/* Form content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {done ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center py-8 gap-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle size={36} className="text-green-600" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-[var(--text-dark)]">Farm Registered!</h3>
                <p className="text-sm text-[var(--text-light)] mt-1">
                  <strong>{form.name}</strong> added with AI monitoring enabled.
                </p>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                {step === 0 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Farm Name" required error={errors.name}>
                        <TextInput value={form.name} onChange={set('name')} placeholder="e.g. North Field Salem" error={!!errors.name} />
                      </Field>
                      <Field label="Owner Name">
                        <TextInput value={form.ownerName} onChange={set('ownerName')} placeholder="Your full name" />
                      </Field>
                      <Field label="State" required error={errors.state}>
                        <SelectInput value={form.state} onChange={set('state')} options={STATES} />
                      </Field>
                      <Field label="District">
                        <TextInput value={form.district} onChange={set('district')} placeholder="e.g. Salem" />
                      </Field>
                      <Field label="Village / Taluk">
                        <TextInput value={form.village} onChange={set('village')} placeholder="e.g. Omalur" />
                      </Field>
                    </div>
                  </div>
                )}
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Total Area" required error={errors.area}>
                        <div className="flex gap-2">
                          <TextInput value={form.area} onChange={set('area')} placeholder="e.g. 5.5" type="number" error={!!errors.area} />
                          <select value={form.areaUnit} onChange={e => set('areaUnit')(e.target.value)}
                            className="border border-[var(--border)] rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
                            {AREA_UNITS.map(u => <option key={u}>{u}</option>)}
                          </select>
                        </div>
                      </Field>
                      <Field label="Soil Type"><SelectInput value={form.soilType} onChange={set('soilType')} options={SOIL_TYPES} /></Field>
                      <Field label="Soil pH"><TextInput value={form.soilPH} onChange={set('soilPH')} placeholder="6.0–7.5" type="number" /></Field>
                      <Field label="Irrigation Type"><SelectInput value={form.irrigationType} onChange={set('irrigationType')} options={IRRIGATIONS} /></Field>
                      <Field label="Irrigation Source"><TextInput value={form.irrigationSource} onChange={set('irrigationSource')} placeholder="e.g. Borewell, River" /></Field>
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Crop Type" required error={errors.crop}><SelectInput value={form.crop} onChange={set('crop')} options={CROPS} /></Field>
                      <Field label="Growth Stage"><SelectInput value={form.growthStage} onChange={set('growthStage')} options={STAGES} /></Field>
                      <Field label="Planting Date"><TextInput value={form.plantingDate} onChange={set('plantingDate')} type="date" /></Field>
                      <Field label="Expected Harvest"><TextInput value={form.expectedHarvestDate} onChange={set('expectedHarvestDate')} type="date" /></Field>
                    </div>
                    <div className="rounded-xl bg-[var(--green-light)] border border-[var(--green-primary)]/20 p-4">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Leaf size={13} className="text-[var(--green-primary)]" />
                        <span className="text-xs font-bold text-[var(--green-primary)]">AI Monitoring Preview</span>
                      </div>
                      <p className="text-xs text-[var(--green-primary)]/80 leading-relaxed">
                        AgriSense will run 6 AI risk models for your {form.crop || 'crop'}, generate a 7-day forecast, and send alerts for drought, pest, disease, and market changes.
                      </p>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="space-y-4">
                    <Field label="Select Nearest Location">
                      <select value={form.locationPreset} onChange={e => handlePreset(e.target.value)}
                        className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-dark)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30">
                        <option value="">Choose preset location…</option>
                        {INDIA_COORDS.map(c => <option key={c.label} value={c.label}>{c.label}</option>)}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Latitude"><TextInput value={form.lat} onChange={set('lat')} placeholder="e.g. 11.6643" type="number" /></Field>
                      <Field label="Longitude"><TextInput value={form.lng} onChange={set('lng')} placeholder="e.g. 78.1460" type="number" /></Field>
                    </div>
                    {(form.lat && form.lng) && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin size={13} className="text-[var(--green-primary)]" />
                          <span className="text-xs font-bold text-[var(--green-primary)]">Location Preview</span>
                        </div>
                        <div className="relative h-36 bg-gradient-to-br from-green-100 to-emerald-200 rounded-xl flex items-center justify-center border border-green-200 overflow-hidden">
                          <div className="text-center z-10">
                            <div className="w-9 h-9 rounded-full bg-[var(--green-primary)] flex items-center justify-center mx-auto mb-2 shadow-lg">
                              <MapPin size={16} className="text-white" />
                            </div>
                            <div className="text-xs font-bold text-[var(--green-primary)]">{form.name || 'Farm'}</div>
                            <div className="text-[10px] text-green-700">{parseFloat(form.lat).toFixed(4)}°N, {parseFloat(form.lng).toFixed(4)}°E</div>
                            {form.locationPreset && <div className="text-[9px] text-green-600 mt-0.5">{form.locationPreset}</div>}
                          </div>
                          <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: 'linear-gradient(rgba(34,197,94,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.5) 1px, transparent 1px)',
                            backgroundSize: '20px 20px',
                          }} />
                        </div>
                      </motion.div>
                    )}
                    {/* Summary */}
                    <div className="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-4">
                      <h4 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Summary</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {[
                          ['Name', form.name || '—'], ['Owner', form.ownerName || '—'],
                          ['Location', [form.district, form.state].filter(Boolean).join(', ') || '—'],
                          ['Area', form.area ? `${form.area} ${form.areaUnit}` : '—'],
                          ['Crop', form.crop || '—'], ['Soil', form.soilType || '—'],
                        ].map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2">
                            <span className="text-[var(--text-light)]">{k}:</span>
                            <span className="font-semibold text-[var(--text-dark)] truncate max-w-[120px]">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Footer */}
        {!done && (
          <div className="border-t border-[var(--border)] p-4 flex items-center justify-between bg-[var(--bg)]">
            <Button variant="ghost" onClick={step === 0 ? onClose : () => setStep(s => s - 1)} size="sm">
              {step === 0 ? <><X size={13} /> Cancel</> : <><ChevronLeft size={13} /> Back</>}
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-light)]">{step + 1}/{STEPS.length}</span>
              {step < STEPS.length - 1 ? (
                <Button onClick={handleNext} size="sm">Next <ChevronRight size={13} /></Button>
              ) : (
                <Button onClick={handleSave} disabled={saving} size="sm">
                  {saving ? (
                    <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full" /> Saving…</>
                  ) : (
                    <><CheckCircle size={13} /> Register Farm</>
                  )}
                </Button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// ── Edit Farm Modal ───────────────────────────────────────────────────────
function EditFarmModal({ farm, onClose, onSave }: { farm: Farm; onClose: () => void; onSave: (updates: Partial<Farm>) => void }) {
  const [form, setForm] = useState({
    name: farm.name, ownerName: farm.ownerName ?? '',
    area: farm.area.toString(), areaUnit: farm.areaUnit ?? 'acres',
    soilType: farm.soilType, soilPH: (farm.soilPH ?? 6.5).toString(),
    irrigationType: farm.irrigationType, irrigationSource: farm.irrigationSource ?? '',
    crop: farm.crop, growthStage: farm.growthStage,
    plantingDate: farm.plantingDate ?? '', expectedHarvestDate: farm.expectedHarvestDate ?? '',
    state: farm.state ?? 'Tamil Nadu', district: farm.district ?? '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    onSave({
      name: form.name.trim(), ownerName: form.ownerName || undefined,
      area: parseFloat(form.area), areaUnit: form.areaUnit as 'acres'|'hectares',
      soilType: form.soilType, soilPH: parseFloat(form.soilPH),
      irrigationType: form.irrigationType, irrigationSource: form.irrigationSource || undefined,
      crop: form.crop, growthStage: form.growthStage,
      plantingDate: form.plantingDate || undefined, expectedHarvestDate: form.expectedHarvestDate || undefined,
      state: form.state, district: form.district || undefined,
      location: [form.district, form.state].filter(Boolean).join(', '),
    });
    setSaving(false);
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#1565C0] via-[#1976D2] to-[#1565C0] p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Edit3 size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black text-white">Edit Farm</h2>
              <p className="text-white/60 text-xs">{farm.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Farm Name" required>
              <TextInput value={form.name} onChange={set('name')} placeholder="Farm name" error={!form.name.trim()} />
            </Field>
            <Field label="Owner Name">
              <TextInput value={form.ownerName} onChange={set('ownerName')} placeholder="Owner name" />
            </Field>
            <Field label="State">
              <SelectInput value={form.state} onChange={set('state')} options={STATES} />
            </Field>
            <Field label="District">
              <TextInput value={form.district} onChange={set('district')} placeholder="District" />
            </Field>
            <Field label="Total Area">
              <div className="flex gap-2">
                <TextInput value={form.area} onChange={set('area')} type="number" placeholder="Area" />
                <select value={form.areaUnit} onChange={e => set('areaUnit')(e.target.value)}
                  className="border border-[var(--border)] rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
                  {AREA_UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </Field>
            <Field label="Soil Type">
              <SelectInput value={form.soilType} onChange={set('soilType')} options={SOIL_TYPES} />
            </Field>
            <Field label="Soil pH">
              <TextInput value={form.soilPH} onChange={set('soilPH')} type="number" placeholder="6.5" />
            </Field>
            <Field label="Irrigation Type">
              <SelectInput value={form.irrigationType} onChange={set('irrigationType')} options={IRRIGATIONS} />
            </Field>
            <Field label="Irrigation Source">
              <TextInput value={form.irrigationSource} onChange={set('irrigationSource')} placeholder="e.g. Borewell" />
            </Field>
            <Field label="Crop Type">
              <SelectInput value={form.crop} onChange={set('crop')} options={CROPS} />
            </Field>
            <Field label="Growth Stage">
              <SelectInput value={form.growthStage} onChange={set('growthStage')} options={STAGES} />
            </Field>
            <Field label="Planting Date">
              <TextInput value={form.plantingDate} onChange={set('plantingDate')} type="date" />
            </Field>
            <Field label="Expected Harvest">
              <TextInput value={form.expectedHarvestDate} onChange={set('expectedHarvestDate')} type="date" />
            </Field>
          </div>
        </div>

        <div className="border-t border-[var(--border)] p-4 flex items-center justify-between bg-[var(--bg)]">
          <Button variant="ghost" onClick={onClose} size="sm"><X size={13} /> Cancel</Button>
          <Button onClick={handleSave} disabled={saving || !form.name.trim()} size="sm">
            {saving ? (
              <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full" /> Saving…</>
            ) : (
              <><Save size={13} /> Save Changes</>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Farm card ─────────────────────────────────────────────────────────────
function FarmCard({ farm, isSelected, onClick, onDelete, onEdit, onView }: {
  farm: Farm; isSelected: boolean; onClick: () => void;
  onDelete?: () => void; onEdit?: () => void; onView?: () => void;
}) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }}
      onClick={onClick}
      className={`bg-white rounded-2xl border cursor-pointer transition-all overflow-hidden relative ${
        isSelected
          ? 'border-[var(--green-secondary)] shadow-md ring-2 ring-[var(--green-secondary)]/20'
          : 'border-[var(--border)] hover:border-[var(--green-secondary)]/50 hover:shadow-md'
      }`}>
      <div className="h-1" style={{ background: riskColor(farm.riskScore) }} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-bold text-[var(--text-dark)] truncate">{farm.name}</span>
              {isSelected && <span className="badge-success text-[9px] shrink-0">Active</span>}
              {farm.isCustom && <span className="text-[9px] px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full font-semibold shrink-0">Custom</span>}
            </div>
            <div className="text-xs text-[var(--text-light)] flex items-center gap-1">
              <MapPin size={10} strokeWidth={2} className="shrink-0" /> {farm.location}
            </div>
          </div>
          <div className="flex items-center gap-1.5 ml-2 shrink-0">
            <RiskBadge level={rl(farm.riskScore)} pulse={farm.riskScore >= 75} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: Leaf,     label: 'Crop',  value: farm.crop },
            { icon: Layers,   label: 'Soil',  value: farm.soilType },
            { icon: Droplets, label: 'Water', value: farm.irrigationType },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="text-center py-2 px-1 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <Icon size={12} className="text-[var(--green-primary)] mx-auto mb-0.5" strokeWidth={2} />
              <div className="text-[9px] text-[var(--text-light)] mb-0.5">{label}</div>
              <div className="text-[10px] font-bold text-[var(--text-dark)] truncate">{value}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-[var(--text-light)]">{farm.area} {farm.areaUnit ?? 'acres'} · {farm.growthStage}</span>
          <div className="flex items-center gap-1">
            <Gauge size={10} className="text-[var(--text-light)]" strokeWidth={2} />
            <span className="font-bold" style={{ color: riskColor(farm.riskScore) }}>{farm.riskScore}%</span>
          </div>
        </div>

        <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden mb-3">
          <motion.div initial={{ width: 0 }} animate={{ width: `${farm.riskScore}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full" style={{ background: riskColor(farm.riskScore) }} />
        </div>

        {/* Action row */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border)]">
          <button onClick={e => { e.stopPropagation(); onView?.(); }}
            className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-[var(--green-light)] text-[var(--green-primary)] hover:bg-green-100 transition-colors flex-1 justify-center">
            <Eye size={10} /> View Details
          </button>
          {farm.isCustom && (
            <>
              <button onClick={e => { e.stopPropagation(); onEdit?.(); }}
                className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                <Edit3 size={10} /> Edit
              </button>
              <button onClick={e => { e.stopPropagation(); setShowDelete(true); }}
                className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-[var(--text-light)] hover:text-red-500 transition-colors">
                <Trash2 size={10} />
              </button>
            </>
          )}
        </div>

        {farm.ownerName && (
          <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[var(--text-light)]">
            <User size={10} /> {farm.ownerName}
            {farm.district && <><span>·</span><MapPin size={9} />{farm.district}</>}
          </div>
        )}
      </div>

      {/* Delete confirm overlay */}
      <AnimatePresence>
        {showDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.stopPropagation()}
            className="absolute inset-0 bg-white/95 rounded-2xl flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 size={18} className="text-red-600" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[var(--text-dark)]">Delete {farm.name}?</p>
              <p className="text-xs text-[var(--text-light)] mt-0.5">This cannot be undone.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowDelete(false)}
                className="px-4 py-1.5 rounded-xl border border-[var(--border)] text-xs font-medium text-[var(--text-mid)] hover:bg-[var(--bg)]">
                Cancel
              </button>
              <button onClick={() => { onDelete?.(); setShowDelete(false); }}
                className="px-4 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold hover:bg-red-600">
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function Farms() {
  const { farms, setSelectedFarm, selectedFarm, deleteFarm, updateFarm, runPipeline } = useApp();
  const { success } = useToast();
  const navigate = useNavigate();
  const [showModal, setShowModal]   = useState(false);
  const [editFarm, setEditFarm]     = useState<Farm | null>(null);

  const handleSelectFarm = (farm: Farm) => {
    setSelectedFarm(farm);
    runPipeline(farm);
  };

  const handleFarmSaved = (farm: Farm) => {
    setSelectedFarm(farm);
    runPipeline(farm);
    success('Farm Registered!', `${farm.name} is now being monitored by AI.`);
  };

  const handleDeleteFarm = (farm: Farm) => {
    deleteFarm(farm.id);
    success('Farm Deleted', `${farm.name} has been removed.`);
  };

  const handleEditSave = (id: string, updates: Partial<Farm>) => {
    updateFarm(id, updates);
    success('Farm Updated', `Changes to ${updates.name ?? 'farm'} saved.`);
  };

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={MapPin}
        title="My Farms"
        subtitle={`${farms.length} farms registered · Click a farm to activate AI monitoring`}
        badge="Farm Registry"
        action={
          <Button onClick={() => setShowModal(true)} size="md">
            <Plus size={14} strokeWidth={2.5} /> Add New Farm
          </Button>
        }
      />

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Farms',  value: farms.length,                                                          icon: MapPin,  color: 'text-[var(--green-primary)]', bg: 'bg-[var(--green-light)]' },
          { label: 'Total Area',   value: `${farms.reduce((s, f) => s + f.area, 0).toFixed(1)} ac`,              icon: Layers,  color: 'text-blue-600',               bg: 'bg-blue-50' },
          { label: 'High Risk',    value: farms.filter(f => f.riskScore >= 55).length,                           icon: Gauge,   color: 'text-red-600',                bg: 'bg-red-50' },
          { label: 'Crops',        value: [...new Set(farms.map(f => f.crop))].length,                           icon: Sprout,  color: 'text-amber-600',              bg: 'bg-amber-50' },
        ].map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-[var(--border)] p-4 flex items-center gap-3 shadow-sm">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
              <Icon size={16} className={color} strokeWidth={2} />
            </div>
            <div>
              <div className="text-lg font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
              <div className="text-[10px] text-[var(--text-light)]">{label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Farm grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {farms.map((farm, i) => (
          <motion.div key={farm.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <FarmCard
              farm={farm}
              isSelected={selectedFarm?.id === farm.id}
              onClick={() => handleSelectFarm(farm)}
              onView={() => navigate(`/farms/${farm.id}`)}
              onEdit={farm.isCustom ? () => setEditFarm(farm) : undefined}
              onDelete={farm.isCustom ? () => handleDeleteFarm(farm) : undefined}
            />
          </motion.div>
        ))}

        {/* Add farm card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: farms.length * 0.06 }}>
          <button onClick={() => setShowModal(true)}
            className="w-full h-full min-h-[200px] rounded-2xl border-2 border-dashed border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)]/30 transition-all flex flex-col items-center justify-center gap-3 group p-6">
            <div className="w-12 h-12 rounded-2xl bg-[var(--border)] group-hover:bg-[var(--green-primary)] flex items-center justify-center transition-all">
              <Plus size={22} className="text-[var(--text-light)] group-hover:text-white transition-colors" />
            </div>
            <div className="text-center">
              <div className="text-sm font-bold text-[var(--text-dark)] group-hover:text-[var(--green-primary)] transition-colors">Add New Farm</div>
              <div className="text-xs text-[var(--text-light)] mt-0.5">Register & start AI monitoring</div>
            </div>
          </button>
        </motion.div>
      </div>

      {/* Add Farm Modal */}
      <AnimatePresence>
        {showModal && (
          <AddFarmModal onClose={() => setShowModal(false)} onSave={handleFarmSaved} />
        )}
      </AnimatePresence>

      {/* Edit Farm Modal */}
      <AnimatePresence>
        {editFarm && (
          <EditFarmModal
            farm={editFarm}
            onClose={() => setEditFarm(null)}
            onSave={(updates) => { handleEditSave(editFarm.id, updates); setEditFarm(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
