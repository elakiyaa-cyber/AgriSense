import { motion } from 'framer-motion';
import { Cpu, Database, TrendingUp, CheckCircle, AlertCircle, Clock, Activity } from 'lucide-react';
import Card, { StatCard } from '../components/Card';
import PipelineStatus from '../components/PipelineStatus';
import ConfidenceRing from '../components/ConfidenceRing';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const MODEL_REGISTRY = [
  { name: 'Drought Model',  type: 'Random Forest', riskType: 'drought', accuracy: 87, version: 'v2.1', status: 'active' },
  { name: 'Flood Model',    type: 'XGBoost',        riskType: 'flood',   accuracy: 83, version: 'v1.8', status: 'active' },
  { name: 'Pest Model',     type: 'Random Forest', riskType: 'pest',    accuracy: 79, version: 'v2.0', status: 'active' },
  { name: 'Disease Model',  type: 'CNN ResNet-18',  riskType: 'disease', accuracy: 91, version: 'v1.5', status: 'placeholder' },
  { name: 'Weather Model',  type: 'Ensemble',       riskType: 'weather', accuracy: 74, version: 'v1.2', status: 'active' },
  { name: 'Market Model',   type: 'ARIMA',          riskType: 'market',  accuracy: 68, version: 'v1.0', status: 'placeholder' },
];

const DATASETS = [
  { name: 'Weather Historical',  source: 'IMD / OpenWeather', records: '180,000+', ready: true,  path: 'datasets/weather/' },
  { name: 'Satellite NDVI',      source: 'Sentinel-2 / ISRO', records: '45,000+',  ready: false, path: 'datasets/satellite/' },
  { name: 'Pest Records',        source: 'ICAR / State Dept', records: '12,400+',  ready: true,  path: 'datasets/pests/' },
  { name: 'Disease Library',     source: 'PlantVillage+ICAR', records: '54,000+',  ready: true,  path: 'datasets/diseases/' },
  { name: 'Market Prices',       source: 'AGMARKNET / eNAM',  records: '85,000+',  ready: true,  path: 'datasets/market/' },
  { name: 'Crop Calendar',       source: 'TNAU / ICAR',       records: '1,200+',   ready: true,  path: 'datasets/crop_calendar/' },
];

export default function MLMonitor() {
  const { mlResult, mlLoading, pipelineRunCount, lastRunAt } = useApp();
  const metrics = mlResult?.modelMetrics;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        icon={Cpu}
        title="ML Model Monitor"
        subtitle="Stage 10 — Model health, pipeline telemetry, dataset registry, performance metrics"
        badge="Live Telemetry"
        gradient="from-[#1a1a2e] via-[#2a2a4a] to-[#1a1a2e]"
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Predictions"  value={metrics?.predictionCount.toLocaleString() ?? '—'} sub="All farms" icon={TrendingUp}   color="green" delay={0} />
        <StatCard label="Avg Confidence"     value={metrics ? `${metrics.avgConfidence}%` : '—'}      sub="Ensemble"  icon={CheckCircle}  color="green" delay={0.05} />
        <StatCard label="Pipeline Runs"      value={pipelineRunCount.toString()}                       sub="This session" icon={Cpu}       color="amber" delay={0.1} />
        <StatCard label="High Risk Farms"    value={metrics ? `${metrics.highRiskFarms}` : '—'}        sub="Need attention" icon={AlertCircle} color="red" delay={0.15} />
      </div>

      {/* Model registry */}
      <Card hover={false} delay={0.2}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-[var(--green-primary)]" />
            <span className="text-sm font-bold text-[var(--text-dark)]">Model Registry</span>
          </div>
          <span className="text-xs text-[var(--text-light)]">6 models deployed</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODEL_REGISTRY.map((model, i) => {
            const live = mlResult?.models.find(m => m.riskType === model.riskType);
            return (
              <motion.div
                key={model.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                className="p-4 rounded-xl border border-[var(--border)] hover:border-[var(--green-secondary)] transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-dark)]">{model.name}</div>
                    <div className="text-xs text-[var(--text-light)]">{model.type}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={model.status === 'active' ? 'badge-success' : 'badge-warning'}>
                      {model.status === 'active' ? 'Active' : 'Placeholder'}
                    </span>
                    <span className="text-[9px] text-[var(--text-light)]">{model.version}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <div className="text-[10px] text-[var(--text-light)] mb-0.5">Accuracy</div>
                    <div className="text-xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{model.accuracy}%</div>
                  </div>
                  {live && (
                    <ConfidenceRing value={live.confidence} label="Confidence" size={50} />
                  )}
                </div>
                {live && (
                  <div className="mt-2 text-[10px] text-[var(--text-light)]">
                    Last output: {live.probability}% · {live.severity}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </Card>

      {/* Pipeline + Datasets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card hover={false} delay={0.3}>
          <div className="flex items-center gap-2 mb-4">
            <Clock size={13} className="text-[var(--green-primary)]" />
            <span className="text-sm font-bold text-[var(--text-dark)]">Last Pipeline Execution</span>
            {lastRunAt && (
              <span className="ml-auto text-xs text-[var(--text-light)]">
                {lastRunAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          {metrics ? (
            <>
              <PipelineStatus stages={metrics.pipelineStages} loading={mlLoading} processingMs={metrics.processingMs} />
              <div className="mt-3 pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-light)]">Features</span>
                  <span className="font-semibold text-[var(--text-dark)]">{metrics.featureCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-light)]">Models run</span>
                  <span className="font-semibold text-[var(--text-dark)]">{metrics.modelsRun}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-6 text-[var(--text-light)] text-sm">
              {mlLoading ? 'Pipeline running…' : 'No execution recorded yet'}
            </div>
          )}
        </Card>

        <Card hover={false} delay={0.35}>
          <div className="flex items-center gap-2 mb-4">
            <Database size={13} className="text-[var(--green-primary)]" />
            <span className="text-sm font-bold text-[var(--text-dark)]">Dataset Registry</span>
          </div>
          <div className="space-y-2">
            {DATASETS.map((ds, i) => (
              <div key={i} className="flex items-center gap-3 text-xs py-2 border-b border-[var(--border)] last:border-0">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${ds.ready ? 'bg-[var(--green-secondary)]' : 'bg-amber-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-[var(--text-dark)]">{ds.name}</div>
                  <div className="text-[var(--text-light)] text-[10px] truncate">{ds.source}</div>
                </div>
                <span className="text-[var(--text-light)] shrink-0">{ds.records}</span>
                <span className={ds.ready ? 'badge-success' : 'badge-warning'}>{ds.ready ? 'Ready' : 'Mock'}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[var(--text-light)] mt-3">
            Replace mock datasets with real ICAR/FAO/Kaggle data for model retraining.
          </p>
        </Card>
      </div>

      {/* Live status */}
      {mlResult && (
        <Card hover={false} delay={0.4}>
          <div className="flex items-center gap-2 mb-4">
            <Activity size={13} className="text-[var(--green-primary)]" />
            <span className="text-sm font-bold text-[var(--text-dark)]">Model Confidence Overview</span>
          </div>
          <div className="flex flex-wrap gap-6 justify-around">
            {mlResult.models.map(m => (
              <ConfidenceRing
                key={m.riskType}
                value={m.confidence}
                label={`${m.riskType.charAt(0).toUpperCase() + m.riskType.slice(1)} (${m.model.replace('Random', 'RF')})`}
                size={68}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
