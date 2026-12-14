import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, MapPin, Satellite, Brain, Leaf, CloudRain,
  TrendingUp, MessageSquare, Bell, AlertTriangle, ChevronRight,
  Cpu, Activity, Sprout, Droplets, Zap, Bug, Calendar,
  User, FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/farms',     icon: MapPin,           label: 'My Farms' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { path: '/prediction', icon: Brain,     label: 'AI Prediction' },
      { path: '/satellite',  icon: Satellite, label: 'Satellite Intel' },
      { path: '/ml-monitor', icon: Cpu,       label: 'ML Monitor' },
    ],
  },
  {
    label: 'Management',
    items: [
      { path: '/crop-management', icon: Sprout, label: 'Crop Management' },
      { path: '/irrigation',      icon: Droplets, label: 'Irrigation' },
      { path: '/fertilizer',      icon: Zap,      label: 'Fertilizer' },
      { path: '/pest-management', icon: Bug,      label: 'Pest Control' },
      { path: '/schedule',        icon: Calendar, label: 'Farm Schedule' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { path: '/disease',   icon: Leaf,        label: 'Disease Detect' },
      { path: '/weather',   icon: CloudRain,   label: 'Weather' },
      { path: '/market',    icon: TrendingUp,  label: 'Market Intel' },
    ],
  },
  {
    label: 'More',
    items: [
      { path: '/alerts',    icon: Bell,          label: 'Alerts' },
      { path: '/assistant', icon: MessageSquare, label: 'AgroBot' },
      { path: '/reports',   icon: FileText,      label: 'Reports' },
      { path: '/profile',   icon: User,          label: 'My Profile' },
    ],
  },
];

const riskColor = (s: number) =>
  s >= 75 ? '#EF4444' : s >= 55 ? '#F97316' : s >= 35 ? '#EAB308' : '#22C55E';

const riskLabel = (s: number) =>
  s >= 75 ? 'Critical' : s >= 55 ? 'High' : s >= 35 ? 'Moderate' : 'Low';

export default function Sidebar() {
  const { sidebarOpen, selectedFarm, unreadAlerts, mlResult } = useApp();
  const fusion = mlResult?.fusion;

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <motion.aside
          initial={{ x: -240, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -240, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed left-0 top-16 bottom-0 z-40 w-56 flex flex-col overflow-y-auto"
          style={{ background: 'linear-gradient(180deg, #1B3A1E 0%, #14301A 60%, #0F2614 100%)' }}
        >
          {/* Active farm card */}
          {selectedFarm && (
            <div className="mx-3 mt-4 mb-1 rounded-xl overflow-hidden border border-white/10">
              {/* Green accent top */}
              <div className="h-1 w-full bg-gradient-to-r from-[#4CAF50] to-[#2E7D32]" />
              <div className="p-3 bg-white/5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-bold text-green-400/70 uppercase tracking-widest">
                    Active Farm
                  </span>
                  {fusion && (
                    <span
                      className="text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{
                        color: riskColor(fusion.overallRisk),
                        background: `${riskColor(fusion.overallRisk)}20`,
                      }}
                    >
                      {fusion.overallRisk}%
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-white truncate">{selectedFarm.name}</div>
                <div className="text-[10px] text-green-200/50 truncate mt-0.5">
                  {selectedFarm.crop} · {selectedFarm.location.split(',')[0]}
                </div>

                {/* Mini risk bar */}
                {fusion && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[9px] text-white/40 mb-1">
                      <span>Risk Score</span>
                      <span style={{ color: riskColor(fusion.overallRisk) }}>{riskLabel(fusion.overallRisk)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${fusion.overallRisk}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: riskColor(fusion.overallRisk) }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation groups */}
          <nav className="flex-1 px-2 py-3 space-y-5">
            {navGroups.map(group => (
              <div key={group.label}>
                <div className="px-3 mb-1.5 text-[9px] font-bold text-white/25 uppercase tracking-widest">
                  {group.label}
                </div>
                <div className="space-y-0.5">
                  {group.items.map(({ path, icon: Icon, label }) => (
                    <NavLink
                      key={path}
                      to={path}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                          isActive
                            ? 'bg-[#2E7D32] text-white shadow-sm'
                            : 'text-white/50 hover:text-white hover:bg-white/8'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={15}
                            className={isActive ? 'text-green-300' : 'text-white/30 group-hover:text-white/70'}
                          />
                          <span className="flex-1">{label}</span>
                          {label === 'Alerts' && unreadAlerts > 0 && (
                            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                              {unreadAlerts}
                            </span>
                          )}
                          {isActive && (
                            <ChevronRight size={11} className="text-green-300/50" />
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          {/* Risk alert */}
          {fusion && fusion.overallRisk >= 55 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-3 mb-2 p-3 rounded-xl border"
              style={{
                background: `${riskColor(fusion.overallRisk)}15`,
                borderColor: `${riskColor(fusion.overallRisk)}40`,
              }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <AlertTriangle size={11} style={{ color: riskColor(fusion.overallRisk) }} />
                <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: riskColor(fusion.overallRisk) }}>
                  Risk Alert
                </span>
              </div>
              <div className="text-[10px] text-white/60 capitalize">
                {selectedFarm?.name} · {fusion.dominantRisk}
              </div>
            </motion.div>
          )}

          {/* System status */}
          <div className="mx-3 mb-4 p-2.5 rounded-xl border border-white/8 bg-white/4 flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#2E7D32]/60 flex items-center justify-center shrink-0">
              <Activity size={11} className="text-green-400" />
            </div>
            <div>
              <div className="text-[9px] text-white/40">ML Pipeline</div>
              <div className="text-[10px] font-bold text-green-400">Live · All Systems</div>
            </div>
            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
