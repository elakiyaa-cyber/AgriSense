import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Minus, Calendar,
  ArrowUpRight, ArrowDownRight, BarChart2, Lightbulb
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PageHeader from '../components/PageHeader';
import { demoMarket } from '../utils/demoData';
import { useApp } from '../context/AppContext';

const priceHistory = [
  { date: 'Sep 19', paddy: 2050, cotton: 6900, maize: 1850 },
  { date: 'Sep 20', paddy: 2080, cotton: 6820, maize: 1870 },
  { date: 'Sep 21', paddy: 2110, cotton: 6780, maize: 1890 },
  { date: 'Sep 22', paddy: 2135, cotton: 6820, maize: 1900 },
  { date: 'Sep 23', paddy: 2150, cotton: 6870, maize: 1910 },
  { date: 'Sep 24', paddy: 2165, cotton: 6910, maize: 1895 },
  { date: 'Sep 25', paddy: 2180, cotton: 6850, maize: 1920 },
];

const recs = [
  { icon: TrendingUp,   title: 'Delay Paddy Sale 3–5 Days',  conf: 82, impact: 'high',
    why: 'Festival demand surge expected Thursday. Prices rising 8%. Storage cost < potential gain.',
    actionColor: '#16A34A', actionBg: 'bg-green-50 border-green-200' },
  { icon: TrendingDown, title: 'Sell Cotton Now',            conf: 71, impact: 'medium',
    why: 'International futures show bearish trend. Liquidate before further price dip.',
    actionColor: '#DC2626', actionBg: 'bg-red-50 border-red-200' },
  { icon: ArrowUpRight, title: 'Groundnut Windfall',         conf: 78, impact: 'high',
    why: 'Export demand driving 12% increase. Peak price expected Friday.',
    actionColor: '#D97706', actionBg: 'bg-amber-50 border-amber-200' },
];

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--border)] rounded-xl p-3 shadow-lg text-xs">
      <div className="font-semibold text-[var(--text-light)] mb-2">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4" style={{ color: p.color }}>
          <span>{p.name}</span><span className="font-bold">₹{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function MarketPage() {
  const { selectedFarm } = useApp();

  // Sort: selected farm's crop first
  const sortedMarket = [...demoMarket].sort((a, b) => {
    if (selectedFarm?.crop === a.crop) return -1;
    if (selectedFarm?.crop === b.crop) return 1;
    return 0;
  });
  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={BarChart2}
        title="Market Intelligence"
        subtitle={selectedFarm
          ? `${selectedFarm.crop} prices · APMC price feed · AI price forecast · Best sell-day prediction`
          : 'APMC price feed · AI price forecast · Best sell-day prediction'}
        badge="Live Prices"
        gradient="from-[#1a2e1a] via-[#14532d] to-[#1a2e1a]"
      />

      {/* Price cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {sortedMarket.map((item, i) => {
          const TrendIcon = item.trend === 'up' ? TrendingUp : item.trend === 'down' ? TrendingDown : Minus;
          const trendColor  = item.trend === 'up' ? '#16A34A' : item.trend === 'down' ? '#DC2626' : '#CA8A04';
          const trendBadge  = item.trend === 'up' ? 'bg-green-100 text-green-700' : item.trend === 'down' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';
          const topBar      = item.trend === 'up' ? '#16A34A' : item.trend === 'down' ? '#DC2626' : '#CA8A04';

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -5, boxShadow: '0 12px 28px rgba(0,0,0,0.1)' }}
              className={`bg-white rounded-2xl border overflow-hidden shadow-sm cursor-default ${
                selectedFarm?.crop === item.crop
                  ? 'border-[var(--green-secondary)] ring-2 ring-[var(--green-secondary)]/20'
                  : 'border-[var(--border)]'
              }`}
            >
              <div className="h-1" style={{ background: topBar }} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-bold text-[var(--text-dark)]">{item.crop}</div>
                      {selectedFarm?.crop === item.crop && (
                        <span className="badge-success text-[9px]">Your Crop</span>
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--text-light)]">₹/quintal · APMC</div>
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${trendBadge}`}>
                    <TrendIcon size={11} strokeWidth={2.5} />
                    {item.changePercent > 0 ? '+' : ''}{item.changePercent}%
                  </div>
                </div>

                <div className="text-3xl font-black text-[var(--text-dark)] mb-1" style={{ fontFamily: 'Manrope' }}>
                  ₹{item.currentPrice.toLocaleString()}
                </div>
                <div className="flex items-center gap-1 text-xs font-medium mb-4" style={{ color: trendColor }}>
                  {item.trend === 'up' ? <ArrowUpRight size={13} strokeWidth={2.5} /> : item.trend === 'down' ? <ArrowDownRight size={13} strokeWidth={2.5} /> : <Minus size={13} />}
                  {item.change !== 0 ? `₹${Math.abs(item.change)} today` : 'No change'}
                </div>

                <div className="border-t border-[var(--border)] pt-3 space-y-1.5">
                  <div className="text-xs text-[var(--text-mid)] leading-relaxed">{item.forecast}</div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--green-primary)]">
                    <Calendar size={10} strokeWidth={2.5} />
                    Best Sell: {item.bestSellDay}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Price trend chart */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Price Trends — 7 Days</h3>
            <p className="text-xs text-[var(--text-light)]">₹ per quintal · Top 3 crops</p>
          </div>
          <div className="flex gap-3">
            {[['Paddy','#16A34A'],['Cotton','#2563EB'],['Maize','#CA8A04']].map(([n,c]) => (
              <div key={n} className="flex items-center gap-1 text-[10px] text-[var(--text-light)]">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                {n}
              </div>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={215}>
          <LineChart data={priceHistory} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0ef" />
            <XAxis dataKey="date" tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill:'#9CA3AF', fontSize:10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTip />} />
            <Line type="monotone" dataKey="paddy"  name="Paddy"  stroke="#16A34A" strokeWidth={2.5} dot={{ r:4, fill:'#16A34A', strokeWidth:2, stroke:'white' }} />
            <Line type="monotone" dataKey="cotton" name="Cotton" stroke="#2563EB" strokeWidth={2.5} dot={{ r:4, fill:'#2563EB', strokeWidth:2, stroke:'white' }} />
            <Line type="monotone" dataKey="maize"  name="Maize"  stroke="#CA8A04" strokeWidth={2.5} dot={{ r:4, fill:'#CA8A04', strokeWidth:2, stroke:'white' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Smart recommendations — Lucide icons, no emojis */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
            <Lightbulb size={15} className="text-amber-600" strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-dark)]">Smart Selling Recommendations</h3>
            <p className="text-xs text-[var(--text-light)]">AI-powered market timing analysis</p>
          </div>
        </div>
        <div className="space-y-3">
          {recs.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all hover:shadow-sm ${rec.actionBg}`}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${rec.actionColor}18` }}>
                <rec.icon size={17} style={{ color: rec.actionColor }} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-[var(--text-dark)] mb-1">{rec.title}</div>
                <p className="text-xs text-[var(--text-mid)] leading-relaxed mb-2.5">{rec.why}</p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-light)]">
                    Confidence:
                    <div className="w-20 h-1.5 bg-white/60 rounded-full overflow-hidden border border-[var(--border)]">
                      <div className="h-full rounded-full" style={{ width: `${rec.conf}%`, background: rec.actionColor }} />
                    </div>
                    <span className="font-bold" style={{ color: rec.actionColor }}>{rec.conf}%</span>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${rec.impact === 'high' ? 'bg-[var(--green-light)] text-[var(--green-primary)]' : 'bg-amber-100 text-amber-700'}`}>
                    {rec.impact.toUpperCase()} IMPACT
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
