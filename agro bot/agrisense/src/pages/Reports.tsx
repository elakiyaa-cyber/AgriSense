import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Download, BarChart2, Leaf, CloudRain,
  Bug, CheckCircle, Printer,
  RefreshCw, MapPin
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

type ReportSection = 'summary' | 'weather' | 'disease' | 'ai' | 'water';

const SECTIONS: { key: ReportSection; label: string; icon: any; color: string }[] = [
  { key: 'summary', label: 'Farm Summary',      icon: MapPin,    color: '#2E7D32' },
  { key: 'weather', label: 'Weather History',   icon: CloudRain, color: '#2563EB' },
  { key: 'disease', label: 'Disease Records',   icon: Bug,       color: '#DC2626' },
  { key: 'ai',      label: 'AI Insights',       icon: BarChart2, color: '#7C3AED' },
  { key: 'water',   label: 'Water Usage',       icon: Leaf,      color: '#0891B2' },
];

function SectionToggle({ section, enabled, onToggle }: { section: typeof SECTIONS[0]; enabled: boolean; onToggle: () => void }) {
  const Icon = section.icon;
  return (
    <button onClick={onToggle}
      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
        enabled
          ? 'border-[var(--green-secondary)] bg-[var(--green-light)]'
          : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-white'
      }`}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${section.color}18` }}>
        <Icon size={15} style={{ color: section.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-bold ${enabled ? 'text-[var(--green-primary)]' : 'text-[var(--text-dark)]'}`}>
          {section.label}
        </div>
      </div>
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
        enabled ? 'border-[var(--green-primary)] bg-[var(--green-primary)]' : 'border-[var(--border)]'
      }`}>
        {enabled && <CheckCircle size={10} className="text-white" />}
      </div>
    </button>
  );
}

export default function ReportsPage() {
  const { farms, selectedFarm, mlResult, diseaseScans, weather, riskData } = useApp();
  const { success, info } = useToast();
  const [enabled, setEnabled] = useState<Set<ReportSection>>(new Set(['summary', 'weather', 'disease', 'ai']));
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [dateRange, setDateRange] = useState('7');

  const toggle = (key: ReportSection) =>
    setEnabled(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });

  const generate = async () => {
    setGenerating(true);
    await new Promise(r => setTimeout(r, 1500));
    setGenerating(false);
    setGenerated(true);
    success('Report Generated', `Farm report for ${farmForReport?.name ?? 'farm'} is ready.`);
  };

  const farmForReport = selectedFarm ?? farms[0];
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={FileText}
        title="Farm Reports"
        subtitle="Generate professional farm performance reports with AI insights"
        badge="Export Ready"
        gradient="from-[#1a1a3a] via-[#2d2d5a] to-[#1a1a3a]"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report builder */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
            <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4">Report Builder</h3>

            {/* Farm selector */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider mb-1.5">Farm</label>
              <div className="p-3 rounded-xl bg-[var(--green-light)] border border-[var(--green-primary)]/20">
                <div className="text-sm font-bold text-[var(--green-primary)]">{farmForReport?.name ?? 'No farm selected'}</div>
                <div className="text-xs text-[var(--green-primary)]/70">{farmForReport?.crop} · {farmForReport?.location}</div>
              </div>
            </div>

            {/* Date range */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider mb-1.5">Date Range</label>
              <select value={dateRange} onChange={e => setDateRange(e.target.value)}
                className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-dark)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
            </div>

            {/* Section toggles */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider mb-2">Include Sections</label>
              <div className="space-y-2">
                {SECTIONS.map(s => (
                  <SectionToggle key={s.key} section={s} enabled={enabled.has(s.key)} onToggle={() => toggle(s.key)} />
                ))}
              </div>
            </div>

            <Button fullWidth onClick={generate} disabled={generating || enabled.size === 0}>
              {generating ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full" />Generating…</>
              ) : (
                <><RefreshCw size={13} /> Generate Report</>
              )}
            </Button>
          </div>

          {generated && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5 space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-dark)] mb-3">Export</h3>
              <Button fullWidth variant="outline"
                onClick={() => window.print()}>
                <Printer size={13} /> Print / PDF
              </Button>
              <button
                onClick={() => {
                  // Build CSV from report data
                  const rows = [
                    ['AgriSense Farm Report'],
                    ['Generated:', today],
                    ['Farm:', farmForReport?.name ?? ''],
                    ['Crop:', farmForReport?.crop ?? ''],
                    ['Location:', farmForReport?.location ?? ''],
                    [''],
                    ['Risk Scores'],
                    ['Overall', riskData.overall + '%'],
                    ['Drought', riskData.drought + '%'],
                    ['Flood', riskData.flood + '%'],
                    ['Pest', riskData.pest + '%'],
                    ['Disease', riskData.disease + '%'],
                    ['Market', riskData.market + '%'],
                    [''],
                    ['Weather'],
                    ['Temperature', weather.temperature + '°C'],
                    ['Humidity', weather.humidity + '%'],
                    ['Wind Speed', weather.windSpeed + ' km/h'],
                    [''],
                    ['Disease Scans'],
                    ...diseaseScans.filter(s => s.farmId === farmForReport?.id).map(s => [s.disease, s.severity, s.confidence + '%', new Date(s.scannedAt).toLocaleDateString()]),
                  ];
                  const csv = rows.map(r => r.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = `agrisense-report-${farmForReport?.name ?? 'farm'}.csv`;
                  a.click(); URL.revokeObjectURL(url);
                  info('CSV Downloaded', 'Report exported successfully.');
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:border-[var(--green-secondary)] hover:text-[var(--green-primary)] hover:bg-[var(--green-light)] transition-all">
                <Download size={13} /> Export CSV
              </button>
            </motion.div>
          )}
        </div>

        {/* Report preview */}
        <div className="lg:col-span-2">
          {!generated ? (
            <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center mx-auto mb-4">
                <FileText size={28} className="text-[var(--border-strong)]" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-[var(--text-dark)] mb-2">No report generated yet</p>
              <p className="text-xs text-[var(--text-light)]">Select sections and click "Generate Report" to preview</p>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden" id="report-preview">

              {/* Report header */}
              <div className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] p-6 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white/60 mb-1">AgriSense Risk Intelligence</div>
                    <h2 className="text-xl font-black" style={{ fontFamily: 'Manrope' }}>Farm Performance Report</h2>
                    <p className="text-white/70 text-sm mt-1">{farmForReport?.name} · {farmForReport?.crop} · {farmForReport?.location}</p>
                  </div>
                  <div className="text-right text-xs text-white/60">
                    <div className="font-bold text-white">{today}</div>
                    <div>Last {dateRange} days</div>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Farm Summary */}
                {enabled.has('summary') && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin size={14} className="text-[var(--green-primary)]" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Farm Summary</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Farm', value: farmForReport?.name ?? '—' },
                        { label: 'Crop', value: farmForReport?.crop ?? '—' },
                        { label: 'Area', value: `${farmForReport?.area} ${farmForReport?.areaUnit ?? 'acres'}` },
                        { label: 'Growth Stage', value: farmForReport?.growthStage ?? '—' },
                        { label: 'Soil Type', value: farmForReport?.soilType ?? '—' },
                        { label: 'Irrigation', value: farmForReport?.irrigationType ?? '—' },
                        { label: 'Location', value: farmForReport?.location ?? '—' },
                        { label: 'Risk Score', value: `${farmForReport?.riskScore ?? 0}%` },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                          <div className="text-[9px] text-[var(--text-light)] uppercase tracking-wider mb-0.5">{label}</div>
                          <div className="text-xs font-bold text-[var(--text-dark)] truncate">{value}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Weather */}
                {enabled.has('weather') && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <CloudRain size={14} className="text-blue-500" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Weather Summary</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Temperature', value: `${weather.temperature}°C` },
                        { label: 'Humidity', value: `${weather.humidity}%` },
                        { label: 'Rainfall', value: `${weather.rainfall}mm` },
                        { label: 'Wind Speed', value: `${weather.windSpeed}km/h` },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-center">
                          <div className="text-lg font-black text-blue-700" style={{ fontFamily: 'Manrope' }}>{value}</div>
                          <div className="text-[9px] text-blue-500 uppercase tracking-wider mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-7 gap-1">
                      {weather.forecast.map((day, i) => (
                        <div key={i} className="text-center p-2 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                          <div className="text-[10px] font-semibold text-[var(--text-dark)]">{day.day}</div>
                          <div className="text-base my-0.5">{day.icon}</div>
                          <div className="text-[9px] text-[var(--text-light)]">{day.temp}°</div>
                          <div className="text-[9px] text-blue-500">{day.rain}mm</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* AI Insights */}
                {enabled.has('ai') && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <BarChart2 size={14} className="text-purple-600" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">AI Risk Analysis</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      {[
                        { label: 'Drought', value: riskData.drought, color: '#D97706' },
                        { label: 'Flood', value: riskData.flood, color: '#2563EB' },
                        { label: 'Pest', value: riskData.pest, color: '#CA8A04' },
                        { label: 'Disease', value: riskData.disease, color: '#7C3AED' },
                        { label: 'Weather', value: riskData.weather, color: '#0891B2' },
                        { label: 'Market', value: riskData.market, color: '#16A34A' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] text-[var(--text-light)]">{label}</span>
                            <span className="text-xs font-bold" style={{ color }}>{value}%</span>
                          </div>
                          <div className="h-1.5 bg-white rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    {mlResult && (
                      <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
                        <div className="text-xs font-bold text-purple-700 mb-2">Top Recommendations</div>
                        {mlResult.recommendations.slice(0, 3).map((rec, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-purple-800 mb-1.5">
                            <CheckCircle size={11} className="text-purple-500 mt-0.5 shrink-0" />
                            {rec.action}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {/* Disease records */}
                {enabled.has('disease') && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <Bug size={14} className="text-red-500" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Disease Records</h3>
                    </div>
                    {diseaseScans.length === 0 ? (
                      <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
                        <p className="text-xs text-[var(--text-light)]">No disease scans recorded yet</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="bg-[var(--bg)]">
                              {['Disease', 'Severity', 'Confidence', 'Farm', 'Date', 'Status'].map(h => (
                                <th key={h} className="text-left p-2 border-b border-[var(--border)] text-[var(--text-light)] font-semibold uppercase tracking-wider text-[9px]">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {diseaseScans.map(scan => (
                              <tr key={scan.id} className="border-b border-[var(--border)] hover:bg-[var(--bg)] transition-colors">
                                <td className="p-2 font-medium text-[var(--text-dark)]">{scan.disease}</td>
                                <td className="p-2"><span className={`capitalize font-semibold ${scan.severity === 'critical' ? 'text-red-600' : scan.severity === 'high' ? 'text-orange-500' : 'text-amber-500'}`}>{scan.severity}</span></td>
                                <td className="p-2">{scan.confidence}%</td>
                                <td className="p-2 text-[var(--text-light)]">{scan.farmName}</td>
                                <td className="p-2 text-[var(--text-light)]">{new Date(scan.scannedAt).toLocaleDateString()}</td>
                                <td className="p-2"><span className={scan.treated ? 'text-green-600 font-semibold' : 'text-amber-600'}>
                                  {scan.treated ? '✓ Treated' : 'Pending'}
                                </span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}

                {/* Water usage */}
                {enabled.has('water') && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <Leaf size={14} className="text-cyan-500" />
                      <h3 className="text-sm font-bold text-[var(--text-dark)]">Water Usage Estimate</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Weekly Usage', value: `${(farmForReport?.area ?? 0) * 180}L`, sub: 'Estimated' },
                        { label: 'Irrigation Type', value: farmForReport?.irrigationType ?? '—', sub: 'Current method' },
                        { label: 'Efficiency Rating', value: farmForReport?.irrigationType === 'Drip' ? '92%' : farmForReport?.irrigationType === 'Sprinkler' ? '78%' : '55%', sub: 'Water use efficiency' },
                      ].map(({ label, value, sub }) => (
                        <div key={label} className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-center">
                          <div className="text-lg font-black text-cyan-700" style={{ fontFamily: 'Manrope' }}>{value}</div>
                          <div className="text-[9px] text-cyan-500 font-semibold uppercase tracking-wider mt-0.5">{label}</div>
                          <div className="text-[9px] text-cyan-400 mt-0.5">{sub}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Footer */}
                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between text-[10px] text-[var(--text-light)]">
                  <span>Generated by AgriSense Risk Intelligence Platform</span>
                  <span>{today}</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
