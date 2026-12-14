/**
 * Timeline Service — Stage 9
 * Projects risk forward 7 days using weather forecast trends.
 * Each day's risk is computed by running the fusion engine
 * with forecast-adjusted feature vectors.
 *
 * Mirrors: backend/prediction/timeline_service.py
 */

import type { FarmFeatureVector, TimelineEntry, FusionResult } from '../types/ml';
import { runFusionEngine } from './fusionEngine';
import { droughtModel, floodModel, pestModel, diseaseModel, weatherRiskModel, marketModel } from './predictionModels';

/** Forecast adjustments per day (simulate deterioration then recovery) */
const DAILY_ADJUSTMENTS = [
  { rainfallMult: 1.0, tempDelta: 0,   humidityDelta: 0,   moistureDelta: 0   }, // today
  { rainfallMult: 0.3, tempDelta: 2,   humidityDelta: -5,  moistureDelta: -5  }, // D+1 drier
  { rainfallMult: 0.1, tempDelta: 3,   humidityDelta: -8,  moistureDelta: -10 }, // D+2 hottest
  { rainfallMult: 0.1, tempDelta: 2,   humidityDelta: -6,  moistureDelta: -15 }, // D+3 peak drought
  { rainfallMult: 1.5, tempDelta: -1,  humidityDelta: +8,  moistureDelta: -8  }, // D+4 pest risk builds
  { rainfallMult: 3.0, tempDelta: -4,  humidityDelta: +15, moistureDelta: +5  }, // D+5 rain event
  { rainfallMult: 2.0, tempDelta: -2,  humidityDelta: +10, moistureDelta: +10 }, // D+6 recovery
];

const DAYS = ['Today', 'Tomorrow', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

function getDateLabel(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

function getDayRecommendation(fusion: FusionResult, _dayIndex: number): string {
  const { dominantRisk, overallRisk } = fusion;
  if (overallRisk < 35) return 'Conditions favorable. Routine monitoring sufficient.';

  const recs: Record<string, string> = {
    drought:  overallRisk >= 75 ? 'Critical: Irrigate immediately. Check soil tensiometer.' : 'Schedule irrigation. Monitor moisture levels.',
    flood:    overallRisk >= 75 ? 'Clear drainage channels. Prepare pumps.' : 'Monitor watershed. Check bund integrity.',
    pest:     'Inspect crop canopy at dawn. Consider preventive neem spray.',
    disease:  'Avoid overhead irrigation. Check for early leaf symptoms.',
    weather:  'Secure farm structures. Harvest mature crops if possible.',
    market:   'Monitor APMC prices. Consider FPO collective sale.',
  };
  return recs[dominantRisk] ?? 'Monitor and maintain current management practices.';
}

/** Generate 7-day risk timeline for a farm */
export function generateTimeline(fv: FarmFeatureVector): TimelineEntry[] {
  return DAILY_ADJUSTMENTS.map((adj, i) => {
    // Simulate forecast-adjusted feature vector
    const adjusted: FarmFeatureVector = {
      ...fv,
      rainfall7d: Math.max(0, fv.rainfall7d * adj.rainfallMult),
      rainfallDeficit: Math.max(0, fv.rainfallDeficit - (adj.rainfallMult > 1 ? 5 : 2)),
      temperature: fv.temperature + adj.tempDelta,
      humidity: Math.min(100, Math.max(30, fv.humidity + adj.humidityDelta)),
      soilMoisture: Math.min(100, Math.max(15, fv.soilMoisture + adj.moistureDelta)),
      moistureDrop: Math.max(0, fv.moistureDrop + (adj.moistureDelta < 0 ? 3 : -1)),
      heatStressIndex: Math.max(0, fv.heatStressIndex + adj.tempDelta),
      ndwi: Math.max(-0.5, fv.ndwi + adj.moistureDelta * 0.01),
    };

    const models = [
      droughtModel(adjusted),
      floodModel(adjusted),
      pestModel(adjusted),
      diseaseModel(adjusted),
      weatherRiskModel(adjusted),
      marketModel(adjusted),
    ];

    const fusion = runFusionEngine(models, fv.crop);

    return {
      day: DAYS[i],
      date: getDateLabel(i),
      dayIndex: i,
      riskScore: fusion.overallRisk,
      riskLevel: fusion.riskLevel,
      dominantRisk: fusion.dominantRisk.charAt(0).toUpperCase() + fusion.dominantRisk.slice(1),
      components: fusion.components,
      recommendation: getDayRecommendation(fusion, i),
    };
  });
}
