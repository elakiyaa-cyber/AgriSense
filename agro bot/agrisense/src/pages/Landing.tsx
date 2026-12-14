import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, Leaf, Brain, CloudRain, TrendingUp,
  Shield, Satellite, BarChart2, Droplets, Globe, Star, CheckCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';

// ── Animated counter ─────────────────────────────────────────
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, 25);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Data ─────────────────────────────────────────────────────
const FEATURES = [
  { icon: Brain,     title: 'AI Risk Prediction',    desc: 'XGBoost & Random Forest models predict drought, flood, pest, and disease risks with 87% accuracy.' },
  { icon: Satellite, title: 'Satellite Intelligence', desc: 'Real-time NDVI, NDWI, and moisture mapping via Google Earth Engine integration.' },
  { icon: CloudRain, title: 'Weather Intelligence',   desc: '7-day hyper-local forecasts with rainfall probability and extreme weather early warnings.' },
  { icon: Leaf,      title: 'Disease Detection',      desc: 'CNN-based leaf image analysis detects 40+ crop diseases instantly from a smartphone photo.' },
  { icon: TrendingUp,title: 'Market Intelligence',    desc: 'AI price prediction for 6 major crops with optimal sell-day recommendations.' },
  { icon: Shield,    title: 'Smart Alerts',           desc: 'Multi-channel alerts via SMS, WhatsApp, and push notifications in Tamil, Hindi & English.' },
];

const STATS = [
  { target: 12400, suffix: '+', label: 'Farms Monitored' },
  { target: 87,    suffix: '%', label: 'Prediction Accuracy' },
  { target: 250,   suffix: 'K+', label: 'Crop Scans' },
  { target: 38,    suffix: '',  label: 'Districts Covered' },
];

const TESTIMONIALS = [
  { name: 'Ravi Kumar',   location: 'Salem, Tamil Nadu',   role: 'Paddy Farmer',   rating: 5, review: 'The drought alert saved my entire paddy crop. Got the warning 3 days in advance and irrigated in time. Yield improved by 30%.' },
  { name: 'Meena Devi',   location: 'Coimbatore, TN',      role: 'Cotton Farmer',  rating: 5, review: 'Disease detection is incredible. Uploaded a photo and instantly got the diagnosis with organic remedy. No crop loss this season.' },
  { name: 'Arjun Reddy',  location: 'Erode, Tamil Nadu',   role: 'Maize Farmer',   rating: 5, review: 'Market intelligence helped me sell 3 days after harvest when prices peaked. Earned ₹18,000 more than my neighbours.' },
];

const CROPS = ['Paddy', 'Cotton', 'Sugarcane', 'Maize', 'Groundnut', 'Wheat'];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const heroScale = useTransform(scrollY, [0, 600], [1, 1.06]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);

  return (
    <div className="bg-[var(--bg)] overflow-x-hidden">
      <Navbar />

      {/* ── HERO ───────────────────────────────────────────── */}
      <section ref={heroRef} className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        {/* Background photo with Ken Burns */}
        <motion.div
          style={{ scale: heroScale }}
          className="absolute inset-0 ken-burns"
        >
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `
                url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1800&q=80&auto=format&fit=crop'),
                linear-gradient(135deg, #1B5E20 0%, #2E7D32 50%, #1A3A1A 100%)
              `,
              backgroundSize: 'cover',
            }}
          />
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(105deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.2) 100%)'
          }} />
        </motion.div>

        {/* SDG badge */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="absolute inset-0 flex items-center"
        >
          <div className="container-app w-full">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="max-w-2xl"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-white/90 text-xs font-semibold mb-6">
                <Globe size={11} /> UN SDG 2 · Zero Hunger
              </div>

              {/* Headline */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] mb-5" style={{ fontFamily: 'Manrope', letterSpacing: '-0.03em' }}>
                Smart Farming<br />
                <span className="text-[#4CAF50]">Begins Here.</span>
              </h1>

              <p className="text-lg text-white/75 leading-relaxed max-w-xl mb-8">
                Monitor soil health, detect crop diseases, receive weather intelligence, and improve yields with AI-powered farming — built for Indian farmers.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/onboarding"
                  className="btn-primary btn-shine relative inline-flex items-center gap-2 text-base px-7 py-3.5 rounded-xl"
                >
                  Get Started <ArrowRight size={18} />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white text-base font-semibold hover:bg-white/18 transition-all"
                >
                  View Demo <ChevronRight size={16} />
                </Link>
              </div>

              {/* Crop tags */}
              <div className="flex flex-wrap gap-2 mt-8">
                {CROPS.map(crop => (
                  <span key={crop} className="px-3 py-1 rounded-full bg-white/10 backdrop-blur text-white/70 text-xs font-medium border border-white/10">
                    {crop}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 text-xs flex flex-col items-center gap-1"
        >
          <span>Scroll</span>
          <ChevronRight size={14} className="rotate-90" />
        </motion.div>
      </section>

      {/* ── STATS ──────────────────────────────────────────── */}
      <section className="section-sm bg-[var(--green-primary)]">
        <div className="container-app">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-4xl font-black text-white mb-1" style={{ fontFamily: 'Manrope' }}>
                  <Counter target={stat.target} suffix={stat.suffix} />
                </div>
                <div className="text-sm text-white/70 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────── */}
      <section id="features" className="section bg-[var(--bg)]">
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--green-light)] text-[var(--green-primary)] text-xs font-semibold mb-4">
              <BarChart2 size={11} /> Platform Capabilities
            </div>
            <h2 className="text-4xl font-black text-[var(--text-dark)] mb-4">
              Everything a modern farmer needs
            </h2>
            <p className="text-[var(--text-light)] max-w-xl mx-auto leading-relaxed">
              One platform for complete agricultural risk management, powered by satellite data, AI models, and real-time weather.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -6 }}
                className="card p-6 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--green-light)] flex items-center justify-center mb-4 group-hover:bg-[var(--green-primary)] transition-colors">
                  <f.icon size={18} className="text-[var(--green-primary)] group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-base font-bold text-[var(--text-dark)] mb-2">{f.title}</h3>
                <p className="text-sm text-[var(--text-light)] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DASHBOARD PREVIEW ──────────────────────────────── */}
      <section className="section bg-[var(--green-light)]">
        <div className="container-app">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--green-primary)]/10 text-[var(--green-primary)] text-xs font-semibold mb-4">
                <Droplets size={11} /> AI-Powered Platform
              </div>
              <h2 className="text-4xl font-black text-[var(--text-dark)] mb-4">A real analytics platform for your farm</h2>
              <p className="text-[var(--text-light)] leading-relaxed mb-6">
                From soil sensors to satellite imagery — AgriSense ingests 25+ data points through a 10-stage ML pipeline to give you actionable insights in real time.
              </p>
              <ul className="space-y-3">
                {[
                  '6 independent AI risk models run simultaneously',
                  'Explainable AI: understand every prediction',
                  'Smart recommendations with "Why?" reasoning',
                  '7-day risk timeline generated automatically',
                ].map((point, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-mid)]">
                    <CheckCircle size={15} className="text-[var(--green-primary)] mt-0.5 shrink-0" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link to="/dashboard" className="btn-primary btn-shine relative inline-flex items-center gap-2 mt-8">
                Open Dashboard <ArrowRight size={15} />
              </Link>
            </motion.div>

            {/* Mini dashboard preview card */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="card p-5 shadow-xl border-[var(--green-secondary)]/20"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm font-bold text-[var(--text-dark)]">Salem Farm · Paddy</div>
                  <div className="text-xs text-[var(--text-light)]">Flowering Stage · Live AI</div>
                </div>
                <span className="badge-danger">Critical Risk</span>
              </div>

              {/* Risk scores */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: 'Drought', val: 81, color: '#DC2626' },
                  { label: 'Pest',    val: 62, color: '#D97706' },
                  { label: 'Overall', val: 67, color: '#D97706' },
                ].map(item => (
                  <div key={item.label} className="text-center p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <div className="text-xl font-black mb-0.5" style={{ color: item.color, fontFamily: 'Manrope' }}>{item.val}%</div>
                    <div className="text-[10px] text-[var(--text-light)]">{item.label}</div>
                  </div>
                ))}
              </div>

              {/* AI recommendation */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed mb-3">
                <span className="font-semibold">⚠ AI: </span>
                Irrigate western section within 24h. Soil moisture 42% — critical for flowering stage.
              </div>

              {/* Sensor readings */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[
                  { label: 'Soil Moisture', val: '42% ↓', bad: true },
                  { label: 'Temperature',   val: '36°C ↑', bad: true },
                  { label: 'Humidity',      val: '72%',    bad: false },
                  { label: 'pH Level',      val: '6.8',    bad: false },
                ].map(item => (
                  <div key={item.label} className="p-2 rounded-10 bg-[var(--bg)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--text-light)]">{item.label}</div>
                    <div className={`text-xs font-bold mt-0.5 ${item.bad ? 'text-red-600' : 'text-[var(--text-dark)]'}`}>{item.val}</div>
                  </div>
                ))}
              </div>

              {/* 7-day mini timeline */}
              <div>
                <div className="text-[10px] font-semibold text-[var(--text-light)] mb-2 uppercase tracking-wider">7-Day Forecast</div>
                <div className="flex gap-1">
                  {[
                    { d: 'T',   score: 28,  color: '#16A34A' },
                    { d: 'T+1', score: 52,  color: '#CA8A04' },
                    { d: 'T+2', score: 81,  color: '#DC2626' },
                    { d: 'T+3', score: 76,  color: '#DC2626' },
                    { d: 'T+4', score: 61,  color: '#D97706' },
                    { d: 'T+5', score: 30,  color: '#16A34A' },
                    { d: 'T+6', score: 22,  color: '#16A34A' },
                  ].map((day, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-[var(--border)] rounded-sm overflow-hidden" style={{ height: 32 }}>
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: `${day.score}%` }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + i * 0.07, duration: 0.5 }}
                          className="w-full rounded-sm"
                          style={{ background: day.color, marginTop: 'auto' }}
                        />
                      </div>
                      <span className="text-[8px] text-[var(--text-light)]">{day.d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ───────────────────────────────────── */}
      <section className="section bg-[var(--bg)]">
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-4xl font-black text-[var(--text-dark)] mb-3">Trusted by farmers across India</h2>
            <p className="text-[var(--text-light)]">Real results from real farms</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={13} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[var(--text-mid)] leading-relaxed mb-4">"{t.review}"</p>
                <div className="flex items-center gap-3 pt-3 border-t border-[var(--border)]">
                  <div className="w-9 h-9 rounded-full bg-[var(--green-light)] flex items-center justify-center text-[var(--green-primary)] font-bold text-sm">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-dark)]">{t.name}</div>
                    <div className="text-xs text-[var(--text-light)]">{t.role} · {t.location}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BAND ───────────────────────────────────────── */}
      <section className="section-sm bg-[var(--green-primary)]">
        <div className="container-app text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-black text-white mb-3">Start protecting your farm today</h2>
            <p className="text-white/70 mb-6 text-sm">Join 12,400+ farmers already using AgriSense</p>
            <Link to="/dashboard" className="btn-primary btn-shine relative inline-flex items-center gap-2 bg-white !text-[var(--green-primary)] hover:!bg-white/90 text-base px-8 py-3.5">
              Launch Dashboard <ArrowRight size={17} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────── */}
      <footer className="bg-[#1B2B1E] text-white/60 py-12">
        <div className="container-app">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-[var(--green-secondary)] flex items-center justify-center">
                  <Leaf size={13} className="text-white" />
                </div>
                <span className="font-bold text-white text-sm" style={{ fontFamily: 'Manrope' }}>AgriSense</span>
              </div>
              <p className="text-xs leading-relaxed">AI-powered agricultural risk intelligence for Indian farmers. SDG2.</p>
            </div>
            {[
              { title: 'Platform', links: ['Dashboard', 'AI Prediction', 'Satellite Intel', 'Disease Detection'] },
              { title: 'Intelligence', links: ['Weather', 'Market Intel', 'ML Monitor', 'AgroBot'] },
              { title: 'Company', links: ['About', 'Team', 'Contact', 'GitHub'] },
            ].map((col, i) => (
              <div key={i}>
                <div className="text-white text-xs font-semibold mb-3 uppercase tracking-wider">{col.title}</div>
                <ul className="space-y-2">
                  {col.links.map(link => (
                    <li key={link}><a href="#" className="text-xs hover:text-white transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="divider border-white/10 mb-6" style={{ background: 'rgba(255,255,255,0.08)' }} />
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <span>© 2026 AgriSense Risk Intelligence Platform.</span>
            <span>PRB-SDG2-04 · UN Sustainable Development Goal 2: Zero Hunger</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
