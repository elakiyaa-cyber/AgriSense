import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Leaf, User, Phone, Mail, MapPin, Sprout, Droplets, Layers,
  CheckCircle, ChevronRight, ChevronLeft, Globe, Map
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

const STEPS = [
  { id: 'account',  title: 'Create Account',    icon: User,    desc: 'Your personal details' },
  { id: 'farm',     title: 'Add Your First Farm', icon: Sprout, desc: 'Farm information' },
  { id: 'crop',     title: 'Select Crop',        icon: Leaf,    desc: 'Crop & schedule' },
  { id: 'location', title: 'Farm Location',      icon: Map,     desc: 'GPS coordinates' },
  { id: 'done',     title: 'You\'re all set!',   icon: CheckCircle, desc: 'Setup complete' },
];

const STATES = ['Tamil Nadu','Maharashtra','Punjab','Gujarat','Karnataka','Andhra Pradesh','Telangana','Rajasthan','Uttar Pradesh','Madhya Pradesh'];
const CROPS  = ['Paddy','Cotton','Sugarcane','Maize','Groundnut','Wheat','Tomato','Onion','Banana','Coconut'];
const SOIL_TYPES   = ['Clay','Black','Red Loamy','Alluvial','Sandy Loam','Clay Loam','Laterite'];
const IRRIGATIONS  = ['Drip','Sprinkler','Flood','Canal','Borewell','Rainfed','Pond'];
const LANGUAGES    = ['English','Tamil','Hindi','Telugu','Kannada','Malayalam'];
const INDIA_COORDS = [
  { label: 'Salem, Tamil Nadu', lat: 11.6643, lng: 78.1460 },
  { label: 'Coimbatore, Tamil Nadu', lat: 11.0168, lng: 76.9558 },
  { label: 'Nashik, Maharashtra', lat: 20.0059, lng: 73.7898 },
  { label: 'Ludhiana, Punjab', lat: 30.9010, lng: 75.8573 },
  { label: 'Guntur, Andhra Pradesh', lat: 16.3067, lng: 80.4365 },
  { label: 'Warangal, Telangana', lat: 17.9784, lng: 79.5941 },
];

function FieldWrap({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#4a5568] uppercase tracking-wider">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = 'text', error, icon: Icon }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
  type?: string; error?: boolean; icon?: any;
}) {
  return (
    <div className="relative">
      {Icon && <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />}
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={`w-full border rounded-xl py-2.5 text-sm bg-white transition-all focus:outline-none focus:ring-2 ${
          Icon ? 'pl-9 pr-3.5' : 'px-3.5'
        } ${error ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-green-200 focus:border-green-400'}`}
      />
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select
      value={value} onChange={e => onChange(e.target.value)}
      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 transition-all"
    >
      <option value="">Select…</option>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { updateProfile, addFarm, setSelectedFarm, runPipeline } = useApp();
  const { success } = useToast();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Account
  const [name, setName]     = useState('');
  const [phone, setPhone]   = useState('');
  const [email, setEmail]   = useState('');
  const [state, setState]   = useState('Tamil Nadu');
  const [district, setDistrict] = useState('');
  const [language, setLanguage] = useState('English');

  // Farm
  const [farmName, setFarmName] = useState('');
  const [area, setArea]         = useState('');
  const [soilType, setSoilType] = useState('Clay');
  const [irrigation, setIrrigation] = useState('Drip');

  // Crop
  const [crop, setCrop] = useState('Paddy');
  const [plantingDate, setPlantingDate]   = useState('');
  const [harvestDate, setHarvestDate]     = useState('');

  // Location
  const [locPreset, setLocPreset] = useState('');
  const [lat, setLat] = useState('11.6643');
  const [lng, setLng] = useState('78.1460');

  const validate = () => {
    const errs: Record<string, string> = {};
    if (step === 0) {
      if (!name.trim()) errs.name = 'Name is required';
      if (!phone.trim()) errs.phone = 'Phone is required';
    }
    if (step === 1) {
      if (!farmName.trim()) errs.farmName = 'Farm name is required';
      if (!area || isNaN(Number(area)) || Number(area) <= 0) errs.area = 'Valid area required';
    }
    if (step === 2) {
      if (!crop) errs.crop = 'Select a crop';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    setStep(s => s + 1);
  };

  const handleFinish = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));

    // Save profile
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      state,
      district: district.trim(),
      language,
      notifications: { push: true, sms: true, whatsapp: false },
      joinedAt: new Date().toISOString(),
    });

    // Create first farm
    const coord = INDIA_COORDS.find(c => c.label === locPreset);
    const newFarm = addFarm({
      name: farmName.trim(),
      ownerName: name.trim(),
      crop,
      location: [district, state].filter(Boolean).join(', '),
      state,
      district: district || undefined,
      area: parseFloat(area),
      areaUnit: 'acres',
      soilType,
      soilPH: 6.5,
      irrigationType: irrigation,
      lat: parseFloat(lat) || coord?.lat || 11.6643,
      lng: parseFloat(lng) || coord?.lng || 78.1460,
      growthStage: 'Vegetative',
      plantingDate: plantingDate || undefined,
      expectedHarvestDate: harvestDate || undefined,
    });

    setSelectedFarm(newFarm);
    runPipeline(newFarm);
    setSaving(false);
    setStep(4);
    setTimeout(() => {
      success('Welcome to AgriSense!', `${farmName} is now being monitored by AI.`);
      navigate('/dashboard');
    }, 2200);
  };

  const handlePreset = (preset: string) => {
    const coord = INDIA_COORDS.find(c => c.label === preset);
    if (coord) { setLocPreset(preset); setLat(coord.lat.toString()); setLng(coord.lng.toString()); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7f0] to-[#e8f5e9] flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#2E7D32] flex items-center justify-center shadow-md">
          <Leaf size={18} className="text-white" />
        </div>
        <span className="text-xl font-black text-[#1B5E20]" style={{ fontFamily: 'Manrope' }}>AgriSense</span>
      </div>

      {/* Card */}
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-green-300 text-xs font-semibold uppercase tracking-widest mb-1">
                Step {step + 1} of {STEPS.length}
              </p>
              <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Manrope' }}>
                {STEPS[step].title}
              </h2>
              <p className="text-white/60 text-xs mt-0.5">{STEPS[step].desc}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
              {(() => { const Icon = STEPS[step].icon; return <Icon size={22} className="text-white" />; })()}
            </div>
          </div>
          {/* Progress bar */}
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'bg-white' : 'bg-white/20'}`} />
            ))}
          </div>
        </div>

        {/* Form body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
            >
              {/* Step 0: Account */}
              {step === 0 && (
                <div className="space-y-4">
                  <FieldWrap label="Full Name" required error={errors.name}>
                    <Input value={name} onChange={setName} placeholder="Your full name" icon={User} error={!!errors.name} />
                  </FieldWrap>
                  <FieldWrap label="Phone Number" required error={errors.phone}>
                    <Input value={phone} onChange={setPhone} placeholder="+91 98765 43210" type="tel" icon={Phone} error={!!errors.phone} />
                  </FieldWrap>
                  <FieldWrap label="Email (optional)">
                    <Input value={email} onChange={setEmail} placeholder="your@email.com" type="email" icon={Mail} />
                  </FieldWrap>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldWrap label="State">
                      <Select value={state} onChange={setState} options={STATES} />
                    </FieldWrap>
                    <FieldWrap label="District">
                      <Input value={district} onChange={setDistrict} placeholder="e.g. Salem" icon={MapPin} />
                    </FieldWrap>
                  </div>
                  <FieldWrap label="Preferred Language">
                    <div className="relative">
                      <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <select
                        value={language} onChange={e => setLanguage(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-200"
                      >
                        {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                      </select>
                    </div>
                  </FieldWrap>
                </div>
              )}

              {/* Step 1: Farm */}
              {step === 1 && (
                <div className="space-y-4">
                  <FieldWrap label="Farm Name" required error={errors.farmName}>
                    <Input value={farmName} onChange={setFarmName} placeholder="e.g. North Field Salem" icon={Sprout} error={!!errors.farmName} />
                  </FieldWrap>
                  <FieldWrap label="Total Area (acres)" required error={errors.area}>
                    <Input value={area} onChange={setArea} placeholder="e.g. 5.5" type="number" icon={Layers} error={!!errors.area} />
                  </FieldWrap>
                  <FieldWrap label="Soil Type">
                    <Select value={soilType} onChange={setSoilType} options={SOIL_TYPES} />
                  </FieldWrap>
                  <FieldWrap label="Irrigation Method">
                    <div className="relative">
                      <Droplets size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <select
                        value={irrigation} onChange={e => setIrrigation(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-200"
                      >
                        {IRRIGATIONS.map(i => <option key={i}>{i}</option>)}
                      </select>
                    </div>
                  </FieldWrap>
                </div>
              )}

              {/* Step 2: Crop */}
              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">Choose your primary crop. AgriSense will tailor all predictions and alerts for it.</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CROPS.map(c => (
                      <button
                        key={c}
                        onClick={() => setCrop(c)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left text-sm font-semibold transition-all ${
                          crop === c
                            ? 'border-[#2E7D32] bg-green-50 text-[#1B5E20]'
                            : 'border-gray-100 text-gray-600 hover:border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-base">{
                          { Paddy: '🌾', Cotton: '🌿', Sugarcane: '🌱', Maize: '🌽', Groundnut: '🥜',
                            Wheat: '🌾', Tomato: '🍅', Onion: '🧅', Banana: '🍌', Coconut: '🥥' }[c] ?? '🌿'
                        }</span>
                        {c}
                        {crop === c && <CheckCircle size={13} className="ml-auto text-[#2E7D32]" />}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldWrap label="Planting Date">
                      <Input value={plantingDate} onChange={setPlantingDate} type="date" />
                    </FieldWrap>
                    <FieldWrap label="Expected Harvest">
                      <Input value={harvestDate} onChange={setHarvestDate} type="date" />
                    </FieldWrap>
                  </div>
                </div>
              )}

              {/* Step 3: Location */}
              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">Set your farm location for accurate weather, satellite, and risk predictions.</p>
                  <FieldWrap label="Select Nearest Town">
                    <select
                      value={locPreset} onChange={e => handlePreset(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-200"
                    >
                      <option value="">Choose a location…</option>
                      {INDIA_COORDS.map(c => <option key={c.label} value={c.label}>{c.label}</option>)}
                    </select>
                  </FieldWrap>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldWrap label="Latitude">
                      <Input value={lat} onChange={setLat} placeholder="11.6643" type="number" />
                    </FieldWrap>
                    <FieldWrap label="Longitude">
                      <Input value={lng} onChange={setLng} placeholder="78.1460" type="number" />
                    </FieldWrap>
                  </div>
                  {lat && lng && (
                    <div className="rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin size={14} className="text-[#2E7D32]" />
                        <span className="text-xs font-bold text-[#1B5E20]">Location Set</span>
                      </div>
                      <div className="relative h-24 rounded-xl bg-gradient-to-br from-green-100 to-emerald-200 border border-green-200 flex items-center justify-center overflow-hidden">
                        <div className="text-center z-10">
                          <div className="w-8 h-8 rounded-full bg-[#2E7D32] flex items-center justify-center mx-auto mb-1 shadow-md">
                            <MapPin size={14} className="text-white" />
                          </div>
                          <div className="text-xs font-bold text-[#1B5E20]">{farmName || 'Farm'}</div>
                          <div className="text-[10px] text-green-700">{parseFloat(lat).toFixed(4)}°N, {parseFloat(lng).toFixed(4)}°E</div>
                        </div>
                        <div className="absolute inset-0 opacity-15" style={{
                          backgroundImage: 'linear-gradient(rgba(34,197,94,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.5) 1px, transparent 1px)',
                          backgroundSize: '16px 16px',
                        }} />
                      </div>
                    </div>
                  )}
                  {/* Summary */}
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1.5">
                    <div className="font-bold text-gray-700 mb-2 uppercase tracking-wider text-[10px]">Setup Summary</div>
                    {[['Name', name], ['Farm', farmName], ['Crop', crop], ['Area', `${area} acres`], ['Soil', soilType]].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-gray-400">{k}</span>
                        <span className="font-semibold text-gray-700">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Done */}
              {step === 4 && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-8 space-y-4"
                >
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                    <CheckCircle size={40} className="text-[#2E7D32]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900" style={{ fontFamily: 'Manrope' }}>
                      Welcome, {name}! 🎉
                    </h3>
                    <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">
                      <strong>{farmName}</strong> is set up and AgriSense AI is now running risk models for your {crop} crop.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-sm text-[#2E7D32] font-semibold">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-[#2E7D32]/30 border-t-[#2E7D32] rounded-full"
                    />
                    Taking you to your dashboard…
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        {step < 4 && (
          <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-gray-50">
            {step === 0 ? (
              <button
                onClick={() => navigate('/')}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
              >
                <ChevronLeft size={14} /> Back to home
              </button>
            ) : (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors px-3 py-2 rounded-xl hover:bg-gray-100"
              >
                <ChevronLeft size={14} /> Back
              </button>
            )}

            {step < 3 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-bold hover:bg-[#1B5E20] transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Continue <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-bold hover:bg-[#1B5E20] disabled:opacity-60 transition-all shadow-md"
              >
                {saving ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Setting up…
                  </>
                ) : (
                  <><CheckCircle size={14} /> Finish Setup</>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Skip link */}
      {step < 4 && (
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          Skip for now →
        </button>
      )}
    </div>
  );
}
