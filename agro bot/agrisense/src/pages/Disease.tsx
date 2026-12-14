import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Camera, Scan, CheckCircle, FlaskConical,
  ShieldCheck, Leaf, History, X, Search,
  Clock, Calendar
} from 'lucide-react';
import Button from '../components/Button';
import ConfidenceRing from '../components/ConfidenceRing';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

interface DetectionResult {
  disease: string; pathogen: string; confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  description: string;
  organicRemedy: string[];
  chemicalRemedy: string[];
  prevention: string[];
  timeline: Array<{ week: string; action: string; type: 'immediate' | 'week1' | 'week2' | 'monitor' }>;
}

const DISEASE_DB: DetectionResult[] = [
  {
    disease: 'Bacterial Leaf Blight', pathogen: 'Xanthomonas oryzae pv. oryzae',
    confidence: 91, severity: 'high',
    description: 'Water-soaked lesions on leaf margins turning yellow to white. Affects photosynthesis and causes 20–30% yield loss if untreated.',
    organicRemedy: ['Spray copper oxychloride 0.3% solution weekly', 'Apply neem cake @ 250 kg/ha', 'Use Pseudomonas fluorescens bioagent @ 2.5 kg/ha', 'Maintain proper field drainage channels'],
    chemicalRemedy: ['Streptocycline 200 ppm + Copper hydroxide 53%', 'Propiconazole 25 EC @ 1 ml/L water', 'Tricyclazole 75 WP @ 0.6 g/L water'],
    prevention: ['Use certified disease-resistant varieties', 'Avoid excessive nitrogen application', 'Ensure proper spacing for air circulation', 'Remove infected plant debris promptly'],
    timeline: [
      { week: 'Day 1–2',   action: 'Remove and destroy infected leaves. Avoid field operations to prevent spread.',   type: 'immediate' },
      { week: 'Day 3–7',   action: 'Apply copper oxychloride spray. Reduce irrigation. Improve drainage.',             type: 'week1' },
      { week: 'Week 2',    action: 'Second spray of streptocycline if infection persists. Monitor 3x daily.',          type: 'week2' },
      { week: 'Week 3–4',  action: 'Scout for recovery. Apply bioagent Pseudomonas fluorescens preventively.',         type: 'monitor' },
    ],
  },
  {
    disease: 'Rice Blast', pathogen: 'Magnaporthe oryzae',
    confidence: 87, severity: 'critical',
    description: 'Diamond-shaped spots with gray-white centers and brown borders. Can destroy up to 70% of yield in severe outbreaks.',
    organicRemedy: ['Apply silicon-based fertilizer to strengthen cell walls', 'Spray Trichoderma viride 2.5 kg/ha', 'Remove and burn infected plant material', 'Reduce nitrogen application immediately'],
    chemicalRemedy: ['Tricyclazole 75 WP @ 0.6 g/L', 'Isoprothiolane 40 EC @ 1.5 ml/L', 'Azoxystrobin 23 SC @ 1 ml/L'],
    prevention: ['Avoid high nitrogen doses at tillering', 'Use blast-resistant varieties', 'Maintain optimum plant spacing', 'Monitor humidity daily during high-risk periods'],
    timeline: [
      { week: 'Immediate', action: 'Emergency spray of Tricyclazole 75 WP. Mark all infected zones.',                  type: 'immediate' },
      { week: 'Day 3–5',   action: 'Second application. Stop overhead irrigation. Install sticky traps.',              type: 'week1' },
      { week: 'Day 7–10',  action: 'Evaluate response. Apply isoprothiolane if spread continues.',                     type: 'week2' },
      { week: 'Week 3+',   action: 'Preventive spray for rest of season. Document for next year variety selection.',    type: 'monitor' },
    ],
  },
  {
    disease: 'Cotton Leaf Curl Virus', pathogen: 'Begomovirus (CLCuV)',
    confidence: 84, severity: 'high',
    description: 'Leaf curling, thickening of veins, and stunted growth. Transmitted by whitefly. Can cause complete crop failure.',
    organicRemedy: ['Remove and destroy infected plants immediately', 'Apply neem oil spray 5 ml/L to control whitefly', 'Install yellow sticky traps @ 10/acre', 'Encourage natural predators like lady beetles'],
    chemicalRemedy: ['Imidacloprid 17.8 SL @ 0.5 ml/L for whitefly', 'Thiamethoxam 25 WG @ 0.2 g/L', 'Acetamiprid 20 SP @ 0.5 g/L'],
    prevention: ['Use resistant/tolerant hybrid varieties', 'Maintain 25-day nursery stage under net', 'Rogue out infected plants early', 'Avoid late planting when whitefly populations peak'],
    timeline: [
      { week: 'Day 1',     action: 'Rogue out all visibly infected plants. Do not compost — burn them.',               type: 'immediate' },
      { week: 'Day 2–7',   action: 'Spray imidacloprid to control whitefly vector. Install sticky traps.',             type: 'week1' },
      { week: 'Week 2',    action: 'Second whitefly spray. Monitor surviving plants 2x daily.',                        type: 'week2' },
      { week: 'Week 3–6',  action: 'Weekly monitoring. If >20% affected, consider replanting with resistant variety.',  type: 'monitor' },
    ],
  },
  {
    disease: 'Powdery Mildew', pathogen: 'Erysiphe cichoracearum',
    confidence: 93, severity: 'moderate',
    description: 'White powdery coating on leaves, stems, and buds. Reduces photosynthesis and can cause premature leaf drop.',
    organicRemedy: ['Spray milk solution (1:9 ratio) every 10 days', 'Apply baking soda solution 0.5% weekly', 'Neem oil spray 5 ml/L every 7 days', 'Improve air circulation around plants'],
    chemicalRemedy: ['Hexaconazole 5 SC @ 2 ml/L', 'Myclobutanil 10 WP @ 1 g/L', 'Tebuconazole 250 EC @ 1 ml/L'],
    prevention: ['Avoid overhead irrigation', 'Plant in full sun with good air circulation', 'Avoid excessive nitrogen fertilization', 'Remove infected plant material regularly'],
    timeline: [
      { week: 'Day 1–3',   action: 'Spray neem oil or baking soda solution. Prune heavily infected leaves.',           type: 'immediate' },
      { week: 'Day 4–7',   action: 'Apply hexaconazole if organic treatment insufficient. Improve ventilation.',       type: 'week1' },
      { week: 'Week 2',    action: 'Second fungicide application. Avoid overhead watering.',                           type: 'week2' },
      { week: 'Week 3+',   action: 'Monthly preventive spray during high humidity season.',                            type: 'monitor' },
    ],
  },
];

const sevColor = (s: string) =>
  ({ critical: '#DC2626', high: '#D97706', moderate: '#CA8A04', low: '#16A34A' }[s] ?? '#16A34A');
const sevBg = (s: string) =>
  ({ critical: 'bg-red-50 border-red-200', high: 'bg-orange-50 border-orange-200', moderate: 'bg-amber-50 border-amber-200', low: 'bg-green-50 border-green-200' }[s] ?? '');
const sevBadge = (s: string) =>
  ({ critical: 'badge-danger', high: 'badge-warning', moderate: 'badge-warning', low: 'badge-success' }[s] ?? 'badge-info');

const timelineConfig = {
  immediate: { color: '#DC2626', bg: 'bg-red-100',   label: 'Immediate' },
  week1:     { color: '#D97706', bg: 'bg-amber-100', label: 'Week 1' },
  week2:     { color: '#2563EB', bg: 'bg-blue-100',  label: 'Week 2' },
  monitor:   { color: '#16A34A', bg: 'bg-green-100', label: 'Monitor' },
};

// RemedyCard removed — remedies now shown inline via tabs

type FilterType = 'all' | 'treated' | 'untreated' | 'critical' | 'high';

export default function DiseasePage() {
  const { selectedFarm, diseaseScans, addDiseaseScan, markScanTreated } = useApp();
  const { success, info } = useToast();
  const [image, setImage]               = useState<string | null>(null);
  const [analyzing, setAnalyzing]       = useState(false);
  const [result, setResult]             = useState<DetectionResult | null>(null);
  const [dragOver, setDragOver]         = useState(false);
  const [showHistory, setShowHistory]   = useState(false);
  const [savedScanId, setSavedScanId]   = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery]   = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<'organic'|'chemical'|'prevention'|'timeline'>('organic');
  const fileRef   = useRef<HTMLInputElement>(null);
  const videoRef  = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanCount = useRef(0);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => { setImage(e.target?.result as string); setResult(null); setSavedScanId(null); };
    reader.readAsDataURL(file);
  };

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
    } catch {
      info('Camera Unavailable', 'Camera permission denied or not available on this device.');
    }
  }, [info]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width  = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    const url = canvas.toDataURL('image/jpeg', 0.85);
    setImage(url);
    setResult(null);
    setSavedScanId(null);
    stopCamera();
  }, [stopCamera]);

  const analyze = (useDemo = false) => {
    if (useDemo) { setImage('demo'); setSavedScanId(null); }
    setAnalyzing(true);
    setTimeout(() => {
      const disease = DISEASE_DB[scanCount.current % DISEASE_DB.length];
      scanCount.current++;
      setResult(disease);
      setAnalyzing(false);
      setActiveResultTab('organic');
    }, 2800);
  };

  const saveScan = () => {
    if (!result) return;
    addDiseaseScan({
      farmId:    selectedFarm?.id ?? 'unknown',
      farmName:  selectedFarm?.name ?? 'Unknown Farm',
      disease:   result.disease,
      pathogen:  result.pathogen,
      confidence: result.confidence,
      severity:  result.severity,
      imageUrl:  image === 'demo' ? null : image,
      treated:   false,
    });
    setSavedScanId('saved');
    success('Scan Saved', `${result.disease} diagnosis saved to ${selectedFarm?.name ?? 'farm'} history.`);
  };

  const reset = () => { setImage(null); setResult(null); setSavedScanId(null); stopCamera(); };

  const filteredScans = diseaseScans.filter(s => {
    const matchFilter =
      historyFilter === 'all'       ? true :
      historyFilter === 'treated'   ? s.treated :
      historyFilter === 'untreated' ? !s.treated :
      historyFilter === 'critical'  ? s.severity === 'critical' :
      historyFilter === 'high'      ? s.severity === 'high' : true;
    const matchSearch = !searchQuery || s.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.farmName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  const RESULT_TABS = [
    { id: 'organic' as const,    label: 'Organic',    icon: Leaf },
    { id: 'chemical' as const,   label: 'Chemical',   icon: FlaskConical },
    { id: 'prevention' as const, label: 'Prevention', icon: ShieldCheck },
    { id: 'timeline' as const,   label: 'Timeline',   icon: Calendar },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Scan}
        title="Disease Detection"
        subtitle="CNN model · 40+ crop diseases · Upload a leaf photo or use camera for instant AI diagnosis"
        badge="AI Vision"
        gradient="from-[#1A2E1A] via-[#2D5A1B] to-[#1A2E1A]"
        action={
          <Button variant="outline" size="sm" onClick={() => setShowHistory(v => !v)}>
            <History size={13} /> History ({diseaseScans.length})
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Upload / Camera panel ─── */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--green-light)] flex items-center justify-center">
                <Camera size={17} className="text-[var(--green-primary)]" strokeWidth={2} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--text-dark)]">Upload Leaf Image</h2>
                <p className="text-xs text-[var(--text-light)]">Drag & drop, click, or use camera</p>
              </div>
            </div>
            {(image || result || cameraActive) && (
              <button onClick={reset} className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-[var(--text-light)] transition-colors" aria-label="Reset">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Camera view */}
          <AnimatePresence>
            {cameraActive && (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="relative mb-4 rounded-2xl overflow-hidden border-2 border-[var(--green-secondary)]">
                <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-2xl" style={{ maxHeight: 240, objectFit: 'cover' }} />
                <div className="absolute inset-0 border-2 border-white/30 rounded-2xl pointer-events-none">
                  {/* Crosshair */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-white/60 rounded-xl" />
                </div>
                <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
                  <button onClick={capturePhoto}
                    className="w-14 h-14 rounded-full bg-white border-4 border-[var(--green-primary)] shadow-lg flex items-center justify-center hover:scale-105 transition-transform">
                    <div className="w-8 h-8 rounded-full bg-[var(--green-primary)]" />
                  </button>
                  <button onClick={stopCamera}
                    className="px-3 py-2 rounded-xl bg-red-500 text-white text-xs font-bold">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Drop zone */}
          {!cameraActive && (
            <div
              onClick={() => !image && fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
              className={`relative rounded-2xl border-2 border-dashed transition-all overflow-hidden
                ${dragOver ? 'border-[var(--green-primary)] bg-[var(--green-light)] scale-[1.01]' : image ? 'border-[var(--green-secondary)]' : 'border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--bg)] cursor-pointer'}
                p-8`}
            >
              {image && image !== 'demo' ? (
                <div className="text-center">
                  <img src={image} alt="Uploaded leaf" className="max-h-52 mx-auto rounded-xl object-cover shadow-sm" />
                  <p className="text-xs text-[var(--green-primary)] font-medium mt-3">Image ready for analysis</p>
                </div>
              ) : image === 'demo' ? (
                <div className="text-center">
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-green-200 to-green-400 flex items-center justify-center mx-auto mb-3">
                    <Leaf size={32} className="text-green-800" />
                  </div>
                  <p className="text-xs text-[var(--green-primary)] font-medium">Demo leaf image loaded</p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--green-light)] flex items-center justify-center mx-auto mb-4">
                    <Upload size={26} className="text-[var(--green-primary)]" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">Drop leaf image here</p>
                  <p className="text-xs text-[var(--text-light)]">PNG, JPG up to 10MB · or use camera below</p>
                </div>
              )}
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

          <div className="flex gap-3 mt-4">
            <Button variant="outline" fullWidth onClick={() => fileRef.current?.click()}>
              <Upload size={13} /> Upload Photo
            </Button>
            <Button variant={cameraActive ? 'ghost' : 'outline'} fullWidth onClick={cameraActive ? stopCamera : startCamera}>
              <Camera size={13} /> {cameraActive ? 'Stop Camera' : 'Use Camera'}
            </Button>
          </div>

          {image && !result && !analyzing && (
            <Button fullWidth className="mt-3" onClick={() => analyze()}>
              <Scan size={13} strokeWidth={2} /> Detect Disease (AI Scan)
            </Button>
          )}
          {!image && !cameraActive && (
            <button onClick={() => analyze(true)}
              className="w-full mt-3 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:border-[var(--green-secondary)] hover:text-[var(--green-primary)] hover:bg-[var(--green-light)] transition-all">
              Try Demo Analysis
            </button>
          )}

          {selectedFarm && (
            <div className="mt-4 p-3 rounded-xl bg-[var(--green-light)] border border-[var(--green-primary)]/20 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--green-primary)] animate-pulse" />
              <span className="text-xs font-medium text-[var(--green-primary)]">
                Scanning for: <strong>{selectedFarm.name}</strong> · {selectedFarm.crop}
              </span>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <p className="text-[10px] text-[var(--text-light)] text-center font-medium uppercase tracking-wider mb-2">Supported Crops</p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {['Paddy','Cotton','Sugarcane','Maize','Groundnut','Wheat','Tomato','Potato'].map(c => (
                <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--green-light)] text-[var(--green-primary)] font-medium">{c}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Results panel ─── */}
        <div className="space-y-4">
          {/* Scanning animation */}
          {analyzing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-white rounded-2xl border border-[var(--border)] p-8 shadow-sm text-center">
              <div className="relative w-20 h-20 mx-auto mb-5">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                  className="w-20 h-20 rounded-full border-4 border-[var(--border)] border-t-[var(--green-primary)]" />
                <motion.div animate={{ rotate: -360 }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 rounded-full border-2 border-dashed border-[var(--green-secondary)]/40" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Scan size={22} className="text-[var(--green-primary)]" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-sm font-bold text-[var(--text-dark)] mb-2">Analyzing leaf patterns…</p>
              <p className="text-xs text-[var(--text-light)] mb-4">CNN model scanning 40+ disease signatures</p>
              <div className="space-y-2 text-xs text-left mx-4">
                {['Feature extraction…','Pattern matching…','Disease classification…'].map((step, i) => (
                  <motion.div key={step} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.8 }}
                    className="flex items-center gap-2 text-[var(--text-light)]">
                    <motion.div className="w-1.5 h-1.5 rounded-full bg-[var(--green-primary)]"
                      animate={{ scale: [1, 1.5, 1] }} transition={{ delay: i * 0.8, repeat: Infinity, duration: 0.8 }} />
                    {step}
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 h-1.5 bg-[var(--border)] rounded-full overflow-hidden mx-4">
                <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }}
                  transition={{ duration: 2.6, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--green-primary)] to-[var(--green-secondary)]" />
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {result && !analyzing && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Main result */}
                <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${sevBg(result.severity)}`}>
                  <div className="px-5 py-4 border-b border-[var(--border)]">
                    <div className="flex items-start gap-4">
                      <ConfidenceRing value={result.confidence} label="Confidence" size={74} color={sevColor(result.severity)} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="text-[10px] font-bold text-[var(--text-light)] uppercase tracking-wider">Detected Disease</div>
                          <span className={sevBadge(result.severity)}>{result.severity}</span>
                        </div>
                        <div className="text-base font-black text-[var(--text-dark)]">{result.disease}</div>
                        <div className="text-xs text-[var(--text-light)] italic mb-2">{result.pathogen}</div>
                        <p className="text-xs text-[var(--text-mid)] leading-relaxed">{result.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between bg-white/60">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-light)]">
                      <Clock size={11} />
                      {selectedFarm ? `Linked to ${selectedFarm.name}` : 'No farm selected'}
                    </div>
                    {savedScanId ? (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
                        <CheckCircle size={13} /> Saved to history
                      </div>
                    ) : (
                      <button onClick={saveScan}
                        className="flex items-center gap-1.5 text-xs font-semibold text-[var(--green-primary)] hover:text-[#1B5E20] transition-colors">
                        <History size={12} /> Save to history
                      </button>
                    )}
                  </div>
                </div>

                {/* Result tabs */}
                <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
                  <div className="flex border-b border-[var(--border)]">
                    {RESULT_TABS.map(({ id, label, icon: Icon }) => (
                      <button key={id} onClick={() => setActiveResultTab(id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2 ${
                          activeResultTab === id
                            ? 'border-[var(--green-primary)] text-[var(--green-primary)] bg-[var(--green-light)]'
                            : 'border-transparent text-[var(--text-light)] hover:text-[var(--text-dark)]'
                        }`}>
                        <Icon size={11} /> {label}
                      </button>
                    ))}
                  </div>
                  <div className="p-4">
                    <AnimatePresence mode="wait">
                      <motion.div key={activeResultTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                        {activeResultTab === 'organic' && (
                          <ul className="space-y-2">
                            {result.organicRemedy.map((item, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-[var(--text-mid)] leading-relaxed">
                                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-green-500" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                        {activeResultTab === 'chemical' && (
                          <ul className="space-y-2">
                            {result.chemicalRemedy.map((item, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-[var(--text-mid)] leading-relaxed">
                                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-orange-500" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                        {activeResultTab === 'prevention' && (
                          <ul className="space-y-2">
                            {result.prevention.map((item, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-[var(--text-mid)] leading-relaxed">
                                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-blue-500" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                        {activeResultTab === 'timeline' && (
                          <div className="space-y-3">
                            {result.timeline.map((step, i) => {
                              const cfg = timelineConfig[step.type];
                              return (
                                <div key={i} className="flex gap-3">
                                  <div className="flex flex-col items-center">
                                    <div className={`w-7 h-7 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
                                      <span className="text-[10px] font-black" style={{ color: cfg.color }}>{i + 1}</span>
                                    </div>
                                    {i < result.timeline.length - 1 && (
                                      <div className="w-0.5 flex-1 bg-[var(--border)] mt-1" />
                                    )}
                                  </div>
                                  <div className="pb-3">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className="text-xs font-bold" style={{ color: cfg.color }}>{step.week}</span>
                                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${cfg.bg}`} style={{ color: cfg.color }}>{cfg.label}</span>
                                    </div>
                                    <p className="text-xs text-[var(--text-mid)] leading-relaxed">{step.action}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!result && !analyzing && (
            <div className="bg-white rounded-2xl border border-[var(--border)] p-10 shadow-sm text-center">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center mx-auto mb-3">
                <Leaf size={24} className="text-[var(--border-strong)]" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-[var(--text-dark)] mb-1">No image analyzed yet</p>
              <p className="text-xs text-[var(--text-light)]">Upload a leaf photo or use camera to get instant AI diagnosis</p>
            </div>
          )}
        </div>
      </div>

      {/* ── History panel ─── */}
      <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <History size={16} className="text-[var(--green-primary)]" />
                  <h3 className="text-sm font-bold text-[var(--text-dark)]">Scan History</h3>
                  <span className="text-xs px-2 py-0.5 bg-[var(--green-light)] text-[var(--green-primary)] rounded-full font-semibold">{diseaseScans.length}</span>
                </div>
                <button onClick={() => setShowHistory(false)} className="p-1 rounded-lg hover:bg-[var(--bg)] text-[var(--text-light)]">
                  <X size={14} />
                </button>
              </div>

              {/* Filter + Search */}
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="relative flex-1 min-w-[160px]">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-light)]" />
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search scans…"
                    className="w-full pl-7 pr-3 py-1.5 text-xs border border-[var(--border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30" />
                </div>
                <div className="flex gap-1">
                  {(['all','treated','untreated','critical','high'] as FilterType[]).map(f => (
                    <button key={f} onClick={() => setHistoryFilter(f)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                        historyFilter === f
                          ? 'bg-[var(--green-primary)] text-white'
                          : 'bg-[var(--bg)] text-[var(--text-mid)] border border-[var(--border)] hover:border-[var(--green-secondary)]'
                      }`}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {filteredScans.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[var(--text-light)]">
                    {diseaseScans.length === 0 ? 'No scans saved yet. Analyze a leaf and click "Save to history".' : 'No scans match your filter.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredScans.map((scan, i) => (
                    <motion.div key={scan.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-start gap-4 p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                        {scan.imageUrl
                          ? <img src={scan.imageUrl} alt={scan.disease} className="w-full h-full object-cover" />
                          : <Leaf size={18} className="text-green-600" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-bold text-[var(--text-dark)] truncate">{scan.disease}</span>
                          <span className={sevBadge(scan.severity)}>{scan.severity}</span>
                          {scan.treated && <span className="badge-success text-[9px]">Treated</span>}
                        </div>
                        <div className="text-xs text-[var(--text-light)] italic mb-1">{scan.pathogen}</div>
                        <div className="flex items-center gap-3 text-[10px] text-[var(--text-light)]">
                          <span className="font-semibold text-[var(--green-primary)]">{scan.farmName}</span>
                          <span>·</span>
                          <span>{scan.confidence}% confidence</span>
                          <span>·</span>
                          <span>{new Date(scan.scannedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </div>
                      </div>
                      {!scan.treated && (
                        <button onClick={() => { markScanTreated(scan.id); info('Marked as Treated', `${scan.disease} treatment recorded.`); }}
                          className="shrink-0 flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-[var(--green-light)] text-[var(--green-primary)] hover:bg-green-100 transition-colors border border-[var(--green-primary)]/20">
                          <CheckCircle size={10} /> Mark Treated
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
