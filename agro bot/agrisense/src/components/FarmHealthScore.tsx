import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, TrendingUp, Leaf, CloudRain, Bug } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';

interface HealthDimension {
  label: string; score: number; icon: any; color: string;
  status: string; detail: string; route: string;
}

function calcHealth(farm: any, weather: any, riskData: any, mlResult: any) {
  // Soil health (0-100)
  const phScore  = farm?.soilPH ? Math.max(0, 100 - Math.abs((farm.soilPH - 6.5) / 0.1) * 8) : 65;
  const soilH    = Math.min(100, Math.round((phScore + 70) / 2));

  // Weather health
  const tempOk   = weather.temperature >= 20 && weather.temperature <= 36 ? 90 : 55;
  const humOk    = weather.humidity >= 45 && weather.humidity <= 80 ? 85 : 50;
  const weatherH = Math.round((tempOk + humOk) / 2);

  // Crop health from NDVI
  const ndvi      = mlResult?.features?.ndvi ?? 0.55;
  const cropH     = Math.min(100, Math.round(ndvi * 130));

  // Disease risk
  const diseaseH  = Math.max(0, 100 - (riskData.disease ?? 48));

  const overall   = Math.round((soilH * 0.25 + weatherH * 0.25 + cropH * 0.3 + diseaseH * 0.2));

  return { soilH, weatherH, cropH, diseaseH, overall };
}

export default function FarmHealthScore({ compact = false }: { compact?: boolean }) {
  const { selectedFarm, farmWeather, riskData, mlResult } = useApp();
  const farm = selectedFarm;
  const { soilH, weatherH, cropH, diseaseH, overall } = calcHealth(farm, farmWeather, riskData, mlResult);

  const statusLabel = overall >= 80 ? 'Excellent' : overall >= 65 ? 'Good' : overall >= 50 ? 'Fair' : 'Poor';
  const statusColor = overall >= 80 ? '#16A34A' : overall >= 65 ? '#2563EB' : overall >= 50 ? '#D97706' : '#DC2626';
  const statusBg    = overall >= 80 ? 'bg-green-50 border-green-200' : overall >= 65 ? 'bg-blue-50 border-blue-200' : overall >= 50 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200';

  const dims: HealthDimension[] = [
    { label: 'Soil Health',     score: soilH,    icon: Leaf,      color: '#D97706', status: soilH    >= 70 ? 'Good' : 'Low',    detail: `pH ${farm?.soilPH ?? 6.5} · ${farm?.soilType ?? 'Clay'}`,         route: '/prediction' },
    { label: 'Weather',         score: weatherH, icon: CloudRain, color: '#2563EB', status: weatherH >= 70 ? 'Good' : 'Stress', detail: `${farmWeather.temperature}°C · ${farmWeather.humidity}% humidity`,  route: '/weather' },
    { label: 'Crop Vigour',     score: cropH,    icon: TrendingUp,color: '#16A34A', status: cropH    >= 70 ? 'Good' : 'Stress', detail: `NDVI ${(mlResult?.features?.ndvi ?? 0.55).toFixed(2)} · ${farm?.growthStage ?? '—'}`, route: '/satellite' },
    { label: 'Disease Risk',    score: diseaseH, icon: Bug,       color: '#7C3AED', status: diseaseH >= 65 ? 'Low' : 'Alert',   detail: `Risk score ${riskData.disease ?? 48}%`,                            route: '/disease' },
  ];

  // SVG ring
  const r = compact ? 38 : 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (overall / 100) * circ;

  if (compact) {
    return (
      <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-[var(--border)] shadow-sm">
        <div className="relative shrink-0" style={{ width: 80, height: 80 }}>
          <svg width={80} height={80} className="-rotate-90">
            <circle cx={40} cy={40} r={r} fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth={7} />
            <motion.circle cx={40} cy={40} r={r} fill="none" stroke={statusColor} strokeWidth={7}
              strokeLinecap="round" strokeDasharray={circ}
              initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.4, ease: 'easeOut' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-black" style={{ fontFamily: 'Manrope', color: statusColor }}>{overall}</span>
            <span className="text-[8px] text-[var(--text-light)]">/100</span>
          </div>
        </div>
        <div>
          <div className="text-xs font-bold text-[var(--text-dark)] mb-0.5">Farm Health Score</div>
          <span className="text-sm font-black" style={{ color: statusColor }}>{statusLabel}</span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-2">
            {dims.map(d => (
              <div key={d.label} className="flex items-center gap-1 text-[9px] text-[var(--text-light)]">
                <d.icon size={9} style={{ color: d.color }} />
                {d.label}: <span className="font-bold" style={{ color: d.color }}>{d.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-xl bg-[var(--green-light)] flex items-center justify-center">
          <TrendingUp size={15} className="text-[var(--green-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Farm Health Score</h3>
          <p className="text-[10px] text-[var(--text-light)]">{farm?.name ?? 'No farm selected'} · Updated live</p>
        </div>
      </div>

      {/* Big ring + score */}
      <div className="flex items-center gap-6 mb-5">
        <div className="relative shrink-0" style={{ width: 120, height: 120 }}>
          <svg width={120} height={120} className="-rotate-90">
            <circle cx={60} cy={60} r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={9} />
            <motion.circle cx={60} cy={60} r={r} fill="none" stroke={statusColor} strokeWidth={9}
              strokeLinecap="round" strokeDasharray={circ}
              initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.6, ease: 'easeOut' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black" style={{ fontFamily: 'Manrope', color: statusColor }}>{overall}</span>
            <span className="text-[10px] text-[var(--text-light)] font-medium">/100</span>
          </div>
        </div>
        <div className="flex-1">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-bold mb-2 ${statusBg}`}
            style={{ color: statusColor }}>
            {overall >= 65 ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
            {statusLabel} Condition
          </div>
          <p className="text-xs text-[var(--text-light)] leading-relaxed">
            {overall >= 80 ? `${farm?.name ?? 'Farm'} is in excellent health. All indicators within optimal range.` :
             overall >= 65 ? 'Good overall condition. Monitor soil moisture and pest activity.' :
             overall >= 50 ? 'Some stress indicators detected. Take corrective action soon.' :
             'Critical conditions detected. Immediate attention required across multiple factors.'}
          </p>
        </div>
      </div>

      {/* Dimension breakdown */}
      <div className="space-y-3">
        {dims.map((d, i) => (
          <Link key={d.label} to={d.route}
            className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)] transition-all group">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${d.color}15` }}>
              <d.icon size={13} style={{ color: d.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-[var(--text-dark)]">{d.label}</span>
                <span className="text-xs font-black" style={{ color: d.color }}>{d.score}/100</span>
              </div>
              <div className="h-1.5 bg-white rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${d.score}%` }}
                  transition={{ duration: 0.9, delay: i * 0.1 }}
                  className="h-full rounded-full" style={{ background: d.color }} />
              </div>
              <div className="text-[9px] text-[var(--text-light)] mt-0.5 truncate">{d.detail}</div>
            </div>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
              d.score >= 70 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}>{d.status}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
