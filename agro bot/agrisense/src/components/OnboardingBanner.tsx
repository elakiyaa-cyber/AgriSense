import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Brain, CloudRain, TrendingUp, ChevronRight, Sprout } from 'lucide-react';

const STEPS = [
  { icon: MapPin,    title: 'Add Your Farm',      desc: 'Register your land with GPS and soil details', to: '/farms',      color: '#2E7D32' },
  { icon: Brain,     title: 'Run AI Analysis',     desc: 'Get 6-model risk predictions in 1.2 seconds', to: '/prediction', color: '#7C3AED' },
  { icon: CloudRain, title: 'Check Weather',       desc: 'Real-time alerts tailored to your location',  to: '/weather',    color: '#2563EB' },
  { icon: TrendingUp,'title': 'Track Market',     desc: 'Best time to sell your crop with AI timing',  to: '/market',     color: '#D97706' },
];

export default function OnboardingBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden border border-[var(--green-primary)]/20 shadow-sm"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] px-6 py-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Sprout size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white" style={{ fontFamily: 'Manrope' }}>
              Welcome to AgriSense
            </h2>
            <p className="text-white/70 text-sm">Your AI-powered farm intelligence platform</p>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="bg-white p-5">
        <p className="text-xs font-bold text-[var(--text-light)] uppercase tracking-wider mb-4">Get started in 4 steps</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {STEPS.map((step, i) => (
            <Link key={i} to={step.to}
              className="group flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--green-secondary)] hover:shadow-sm transition-all bg-[var(--bg)] hover:bg-white">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                style={{ background: `${step.color}15` }}>
                <step.icon size={17} style={{ color: step.color }} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold text-[var(--text-light)]">STEP {i + 1}</span>
                </div>
                <div className="text-sm font-bold text-[var(--text-dark)] group-hover:text-[var(--green-primary)] transition-colors">
                  {step.title}
                </div>
                <p className="text-xs text-[var(--text-light)] mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
              <ChevronRight size={14} className="text-[var(--text-light)] group-hover:text-[var(--green-primary)] shrink-0 mt-1 transition-colors" />
            </Link>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Link to="/onboarding"
            className="btn-primary btn-shine relative inline-flex items-center gap-2 text-sm">
            <Sprout size={14} /> Start Setup Wizard
          </Link>
          <Link to="/farms"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:border-[var(--green-secondary)] hover:text-[var(--green-primary)] transition-all">
            <MapPin size={13} /> Add Farm Manually
          </Link>
          <Link to="/dashboard"
            className="text-sm font-medium text-[var(--text-mid)] hover:text-[var(--green-primary)] transition-colors flex items-center gap-1">
            Explore Demo <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
