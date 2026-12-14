import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Farm, RiskData, WeatherData, Alert, DiseaseScan, FarmerProfile } from '../types';
import type { MLPredictionResult } from '../types/ml';
import { demoFarms, demoWeather, demoAlerts } from '../utils/demoData';
import { runMLPipeline, getSimulatedSatelliteData, getSimulatedWeather } from '../services/mlPipeline';

// ── Derive farm-specific weather from GPS + crop ───────────────────────────
export function deriveFarmWeather(farm: Farm): WeatherData {
  const seed = Math.abs(Math.sin((farm.lat + farm.lng) * 100) * 10);
  const temp = Math.round(28 + seed * 0.8);
  const humidity = Math.round(55 + seed * 2);
  const rainfall = parseFloat((seed * 0.5).toFixed(1));
  const windSpeed = Math.round(8 + seed * 0.3);
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const icons = ['☀️','⛅','🌧️','⛈️','🌦️'];
  const forecast = days.map((day, i) => ({
    day,
    temp: temp + Math.round(Math.sin(seed + i) * 3),
    rain: parseFloat((rainfall * Math.abs(Math.sin(seed + i * 2))).toFixed(1)),
    humidity: Math.round(humidity + Math.sin(seed + i) * 8),
    icon: icons[Math.floor(Math.abs(Math.sin(seed + i * 1.5)) * icons.length)],
  }));
  return {
    temperature: temp,
    humidity,
    rainfall,
    windSpeed,
    description: humidity > 80 ? 'Heavy Cloud Cover' : humidity > 65 ? 'Partly Cloudy' : 'Clear Skies',
    forecast,
  };
}

interface AppContextType {
  // UI state
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;

  // Farm state
  farms: Farm[];
  selectedFarm: Farm | null;
  setSelectedFarm: (f: Farm | null) => void;
  addFarm: (farm: Omit<Farm, 'id' | 'riskScore' | 'createdAt' | 'isCustom'>) => Farm;
  updateFarm: (id: string, updates: Partial<Farm>) => void;
  deleteFarm: (id: string) => void;

  // Legacy risk data
  riskData: RiskData;

  // Weather — both global demo and farm-specific
  weather: WeatherData;
  farmWeather: WeatherData;

  // Alerts
  alerts: Alert[];
  unreadAlerts: number;
  markAlertRead: (id: string) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'read' | 'timestamp'>) => void;

  // Disease history
  diseaseScans: DiseaseScan[];
  addDiseaseScan: (scan: Omit<DiseaseScan, 'id' | 'scannedAt'>) => void;
  markScanTreated: (id: string) => void;

  // Farmer profile
  profile: FarmerProfile;
  updateProfile: (updates: Partial<FarmerProfile>) => void;

  // ML Pipeline state
  mlResult: MLPredictionResult | null;
  mlLoading: boolean;
  mlError: string | null;
  runPipeline: (farm?: Farm) => Promise<void>;
  lastRunAt: Date | null;
  pipelineRunCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_PROFILE: FarmerProfile = {
  name: 'Farmer',
  phone: '',
  email: '',
  state: 'Tamil Nadu',
  district: 'Salem',
  language: 'English',
  notifications: { push: true, sms: true, whatsapp: false },
  joinedAt: new Date().toISOString(),
};

// ── localStorage helpers ───────────────────────────────────────────────────
function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function saveLS(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function AppProvider({ children }: { children: ReactNode }) {
  // UI
  const [demoMode, setDemoMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Farms — demo farms always present, custom ones persisted in localStorage
  const [customFarms, setCustomFarms] = useState<Farm[]>(() =>
    loadLS<Farm[]>('agrisense_farms', [])
  );
  const farms: Farm[] = [...demoFarms, ...customFarms];

  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(demoFarms[0]);

  // Weather & alerts
  const [weather] = useState<WeatherData>(demoWeather);
  const [alerts, setAlerts] = useState<Alert[]>(() =>
    loadLS<Alert[]>('agrisense_alerts', demoAlerts)
  );

  // Farm-specific weather derived from selected farm's GPS
  const farmWeather: WeatherData = selectedFarm ? deriveFarmWeather(selectedFarm) : demoWeather;

  // Disease scans
  const [diseaseScans, setDiseaseScans] = useState<DiseaseScan[]>(() =>
    loadLS<DiseaseScan[]>('agrisense_scans', [])
  );

  // Profile
  const [profile, setProfile] = useState<FarmerProfile>(() =>
    loadLS<FarmerProfile>('agrisense_profile', DEFAULT_PROFILE)
  );

  // ML pipeline state
  const [mlResult, setMlResult] = useState<MLPredictionResult | null>(null);
  const [mlLoading, setMlLoading] = useState(false);
  const [mlError, setMlError] = useState<string | null>(null);
  const [lastRunAt, setLastRunAt] = useState<Date | null>(null);
  const [pipelineRunCount, setPipelineRunCount] = useState(0);

  // Persist custom farms
  useEffect(() => { saveLS('agrisense_farms', customFarms); }, [customFarms]);
  useEffect(() => { saveLS('agrisense_alerts', alerts); }, [alerts]);
  useEffect(() => { saveLS('agrisense_scans', diseaseScans); }, [diseaseScans]);
  useEffect(() => { saveLS('agrisense_profile', profile); }, [profile]);

  // Derive legacy RiskData from ML result (or demo defaults)
  const riskData: RiskData = mlResult
    ? {
        drought: mlResult.fusion.components.drought,
        flood:   mlResult.fusion.components.flood,
        pest:    mlResult.fusion.components.pest,
        disease: mlResult.fusion.components.disease,
        weather: mlResult.fusion.components.weather,
        market:  mlResult.fusion.components.market,
        overall: mlResult.fusion.overallRisk,
      }
    : { drought: 81, flood: 35, pest: 62, disease: 48, weather: 55, market: 40, overall: 67 };

  const unreadAlerts = alerts.filter(a => !a.read).length;

  // ── Farm actions ─────────────────────────────────────────────────────────
  const addFarm = useCallback((data: Omit<Farm, 'id' | 'riskScore' | 'createdAt' | 'isCustom'>): Farm => {
    const newFarm: Farm = {
      ...data,
      id: `custom_${Date.now()}`,
      riskScore: Math.floor(Math.random() * 40) + 20, // initial moderate score
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    setCustomFarms(prev => [...prev, newFarm]);
    return newFarm;
  }, []);

  const updateFarm = useCallback((id: string, updates: Partial<Farm>) => {
    setCustomFarms(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    // Also update selectedFarm if it's the one being edited
    setSelectedFarm(prev => prev?.id === id ? { ...prev, ...updates } : prev);
  }, []);

  const deleteFarm = useCallback((id: string) => {
    setCustomFarms(prev => prev.filter(f => f.id !== id));
    setSelectedFarm(prev => prev?.id === id ? demoFarms[0] : prev);
  }, []);

  // ── Alert actions ─────────────────────────────────────────────────────────
  const markAlertRead = useCallback((id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  }, []);

  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'read' | 'timestamp'>) => {
    const newAlert: Alert = {
      ...alert,
      id: `alert_${Date.now()}`,
      read: false,
      timestamp: 'Just now',
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  // ── Disease scan actions ───────────────────────────────────────────────────
  const addDiseaseScan = useCallback((scan: Omit<DiseaseScan, 'id' | 'scannedAt'>) => {
    const newScan: DiseaseScan = {
      ...scan,
      id: `scan_${Date.now()}`,
      scannedAt: new Date().toISOString(),
    };
    setDiseaseScans(prev => [newScan, ...prev]);
  }, []);

  const markScanTreated = useCallback((id: string) => {
    setDiseaseScans(prev => prev.map(s => s.id === id ? { ...s, treated: true } : s));
  }, []);

  // ── Profile actions ────────────────────────────────────────────────────────
  const updateProfile = useCallback((updates: Partial<FarmerProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  }, []);

  // ── ML Pipeline ───────────────────────────────────────────────────────────
  const runPipeline = useCallback(async (farm?: Farm) => {
    const targetFarm = farm ?? selectedFarm ?? demoFarms[0];
    setMlLoading(true);
    setMlError(null);
    try {
      await new Promise(res => setTimeout(res, demoMode ? 1200 : 0));
      const weatherInputs = getSimulatedWeather(targetFarm);
      const satelliteInputs = getSimulatedSatelliteData(targetFarm);
      const result = await runMLPipeline(targetFarm, weatherInputs, satelliteInputs);
      setMlResult(result);
      setLastRunAt(new Date());
      setPipelineRunCount(c => c + 1);

      // Auto-generate alert if high risk
      const risk = result.fusion.overallRisk;
      if (risk >= 75) {
        addAlert({
          type: 'critical',
          title: `Critical Risk: ${result.fusion.dominantRisk} at ${targetFarm.name}`,
          message: `Overall risk ${risk}%. Immediate action required. ${result.recommendations[0]?.action ?? ''}`,
          farm: targetFarm.name,
          actionLabel: 'View AI Prediction',
          actionRoute: '/prediction',
        });
      }
    } catch (err) {
      setMlError(err instanceof Error ? err.message : 'Pipeline error');
    } finally {
      setMlLoading(false);
    }
  }, [selectedFarm, demoMode, addAlert]);

  useEffect(() => {
    if (selectedFarm) runPipeline(selectedFarm);
  }, [selectedFarm]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!demoMode) return;
    const interval = setInterval(() => {
      if (selectedFarm) runPipeline(selectedFarm);
    }, 45000);
    return () => clearInterval(interval);
  }, [demoMode, selectedFarm, runPipeline]);

  return (
    <AppContext.Provider value={{
      demoMode, setDemoMode,
      sidebarOpen, setSidebarOpen,
      farms, selectedFarm, setSelectedFarm,
      addFarm, updateFarm, deleteFarm,
      riskData, weather, farmWeather,
      alerts, unreadAlerts, markAlertRead, addAlert,
      diseaseScans, addDiseaseScan, markScanTreated,
      profile, updateProfile,
      mlResult, mlLoading, mlError, runPipeline,
      lastRunAt, pipelineRunCount,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
