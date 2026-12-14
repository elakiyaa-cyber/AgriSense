import { useState } from 'react';
import { motion } from 'framer-motion';
import { Map, Layers, Activity, Droplets, Thermometer, Leaf, Brain, Wind, CheckCircle } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts';
import PageHeader from '../components/PageHeader';
import FarmMapLeaflet from '../components/FarmMapLeaflet';
import { useApp } from '../context/AppContext';

const ZONE_COLORS = ['#16A34A', '#2563EB', '#D97706', '#DC2626'];

export default function DigitalTwinPage() {
  const { selectedFarm, farmWeather, riskData, mlResult } = useApp();
  const [activeZone, setActiveZone] = useState(0);

  const seed = selectedFarm
    ? Math.abs(Math.sin((selectedFarm.lat + selectedFarm.lng) * 100))
    : 0.5;

  const zones = [
    { name: 'North Block',  moisture: Math.round(48 + seed * 15), health: Math.round(78 + seed * 15), area: parseFloat(((selectedFarm?.area ?? 5) * 0.3).toFixed(1)) },
    { name: 'South Block',  moisture: Math.round(38 + seed * 20), health: Math.round(62 + seed * 20), area: parseFloat(((selectedFarm?.area ?? 5) * 0.25).toFixed(1)) },
    { name: 'East Block',   moisture: Math.round(55 + seed * 10), health: Math.round(85 + seed * 10), area: parseFloat(((selectedFarm?.area ?? 5) * 0.25).toFixed(1)) },
    { name: 'West Block',   moisture: Math.round(42 + seed * 18), health: Math.round(70 + seed * 18), area: parseFloat(((selectedFarm?.area ?? 5) * 0.2).toFixed(1)) },
  ];

  const radialData = [
    { name: 'Drought',  value: riskData.drought,  fill: '#D97706' },
    { name: 'Flood',    value: riskData.flood,    fill: '#2563EB' },
    { name: 'Pest',     value: riskData.pest,     fill: '#CA8A04' },
    { name: 'Disease',  value: riskData.disease,  fill: '#7C3AED' },
  ];

  const farmCenter = selectedFarm
    ? { lat: selectedFarm.lat, lng: selectedFarm.lng }
    : { lat: 11.6643, lng: 78.1460 };

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Map}
        title="Farm Digital Twin"
        subtitle={selectedFarm
          ? `${selectedFarm.name} · ${selectedFarm.crop} · Real-time digital replica`
          : 'Interactive farm model · Real-time sensor integration · Complete digital replica'}
        badge="Digital Replica"
        gradient="from-[#0c4a6e] via-[#0369a1] to-[#0c4a6e]"
      />

      {/* Top row: map + risk gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border)]">
              <h3 className="text-sm font-bold text-[var(--text-dark)]">
                {selectedFarm ? `${selectedFarm.name} — Live Map` : 'Select a farm'}
              </h3>
              <p className="text-xs text-[var(--text-light)] mt-0.5">Zone boundaries · Click zones to inspect</p>
            </div>
            <FarmMapLeaflet
              center={farmCenter}
              boundary={selectedFarm?.boundary ?? []}
              farmName={selectedFarm?.name ?? 'Farm'}
              height={360}
              readonly
              showSatellite={false}
            />
          </div>
        </div>

        <div className="space-y-4">
          {/* Risk radial */}
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
            <h3 className="text-sm font-bold text-[var(--text-dark)] mb-3">Risk Gauge</h3>
            <ResponsiveContainer width="100%" height={160}>
              <RadialBarChart
                cx="50%" cy="80%" innerRadius="30%" outerRadius="100%"
                barSize={12} data={radialData} startAngle={180} endAngle={0}>
                <RadialBar dataKey="value" cornerRadius={4} background={{ fill: '#f0f0ef' }} />
                <Tooltip formatter={(v: any) => [`${v}%`]} contentStyle={{ borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 11 }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {radialData.map(({ name, value, fill }) => (
                <div key={name} className="flex items-center gap-1.5 text-[10px]">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: fill }} />
                  <span className="text-[var(--text-light)]">{name}</span>
                  <span className="font-bold ml-auto" style={{ color: fill }}>{value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live conditions */}
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-4">
            <h3 className="text-xs font-bold text-[var(--text-dark)] mb-3 uppercase tracking-wider">Live Conditions</h3>
            <div className="space-y-2">
              {[
                { label: 'Temperature',  value: `${farmWeather.temperature}°C`,   icon: Thermometer, color: '#DC2626' },
                { label: 'Humidity',     value: `${farmWeather.humidity}%`,        icon: Droplets,    color: '#2563EB' },
                { label: 'Wind Speed',   value: `${farmWeather.windSpeed}km/h`,   icon: Wind,        color: '#7C3AED' },
                { label: 'Rainfall',     value: `${farmWeather.rainfall}mm`,       icon: Activity,    color: '#0891B2' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <Icon size={13} style={{ color }} />
                  <span className="flex-1 text-xs text-[var(--text-light)]">{label}</span>
                  <span className="text-xs font-bold text-[var(--text-dark)]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Zone analysis */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Layers size={15} className="text-[var(--green-primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Field Zone Analysis</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {zones.map((zone, i) => (
            <motion.button key={zone.name} whileHover={{ y: -2 }}
              onClick={() => setActiveZone(i)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                activeZone === i
                  ? 'border-[var(--green-secondary)] bg-[var(--green-light)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}>
              <div className="w-3 h-3 rounded-full mb-2" style={{ background: ZONE_COLORS[i] }} />
              <div className="text-xs font-bold text-[var(--text-dark)]">{zone.name}</div>
              <div className="text-[10px] text-[var(--text-light)]">{zone.area} ac</div>
              <div className="mt-2 text-xs font-black" style={{ fontFamily: 'Manrope', color: ZONE_COLORS[i] }}>
                {zone.health}% health
              </div>
            </motion.button>
          ))}
        </div>

        {/* Active zone detail */}
        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full" style={{ background: ZONE_COLORS[activeZone] }} />
            <span className="text-sm font-bold text-[var(--text-dark)]">{zones[activeZone].name}</span>
            <span className="text-xs text-[var(--text-light)] ml-1">— {zones[activeZone].area} acres</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Crop Health',    value: `${zones[activeZone].health}%`,    color: ZONE_COLORS[activeZone] },
              { label: 'Soil Moisture',  value: `${zones[activeZone].moisture}%`,  color: '#2563EB' },
              { label: 'Irrigation',     value: selectedFarm?.irrigationType ?? 'Drip', color: '#0891B2' },
              { label: 'Growth Stage',   value: selectedFarm?.growthStage ?? '—',  color: '#16A34A' },
            ].map(({ label, value, color }) => (
              <div key={label} className="p-3 rounded-xl bg-white border border-[var(--border)] text-center">
                <div className="text-lg font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
                <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI insights */}
      {mlResult && (
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={15} className="text-purple-600" />
            <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Digital Twin Insights</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mlResult.recommendations.slice(0, 4).map((rec, i) => (
              <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <CheckCircle size={12} className="text-[var(--green-primary)] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[var(--text-dark)]">{rec.action}</div>
                  <div className="text-[10px] text-[var(--text-light)] mt-0.5">{rec.timeWindow} · {rec.confidencePct}% confidence</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Crop data panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Crop Status', icon: Leaf, color: '#16A34A', bg: 'bg-green-50 border-green-200',
            items: [
              ['Crop', selectedFarm?.crop ?? '—'], ['Stage', selectedFarm?.growthStage ?? '—'],
              ['Area', `${selectedFarm?.area ?? 0} ${selectedFarm?.areaUnit ?? 'acres'}`],
              ['Soil pH', (selectedFarm?.soilPH ?? 6.5).toString()],
            ],
          },
          {
            title: 'Soil Health', icon: Layers, color: '#D97706', bg: 'bg-amber-50 border-amber-200',
            items: [
              ['Soil Type', selectedFarm?.soilType ?? '—'],
              ['Moisture',  `${Math.round(48 + seed * 15)}%`],
              ['Nitrogen',  `${Math.round(65 + seed * 20)} kg/ha`],
              ['Organic C', `${(1.8 + seed * 1.5).toFixed(1)}%`],
            ],
          },
          {
            title: 'Water Management', icon: Droplets, color: '#2563EB', bg: 'bg-blue-50 border-blue-200',
            items: [
              ['Method',    selectedFarm?.irrigationType ?? '—'],
              ['Source',    selectedFarm?.irrigationSource ?? 'Borewell'],
              ['Efficiency', selectedFarm?.irrigationType === 'Drip' ? '92%' : '75%'],
              ['Last Irrigated', 'Today'],
            ],
          },
        ].map(({ title, icon: Icon, color, bg, items }) => (
          <div key={title} className={`rounded-2xl border p-4 ${bg}`}>
            <div className="flex items-center gap-2 mb-3">
              <Icon size={14} style={{ color }} />
              <span className="text-sm font-bold" style={{ color }}>{title}</span>
            </div>
            <div className="space-y-2">
              {items.map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs">
                  <span className="text-[var(--text-light)]">{k}</span>
                  <span className="font-semibold text-[var(--text-dark)]">{v}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
