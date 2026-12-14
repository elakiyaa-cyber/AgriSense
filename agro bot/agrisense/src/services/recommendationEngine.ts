/**
 * Smart Recommendation Engine — Stage 7
 * Converts model outputs + feature vectors into actionable advice.
 *
 * Every recommendation has:
 *   - action: what to do
 *   - why: the agronomic reasoning
 *   - priority: immediate / today / this_week
 *   - confidence: how sure we are
 *   - timeWindow: when to act
 *
 * Mirrors: backend/prediction/recommendation_engine.py
 */

import type { ModelOutput, FarmFeatureVector, SmartRecommendation } from '../types/ml';

let recIdCounter = 0;
const makeId = () => `rec-${++recIdCounter}`;

/** Generate recommendations based on drought model output */
function droughtRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  const { probability } = model;

  if (probability >= 75) {
    recs.push({
      id: makeId(), priority: 'immediate', category: 'drought',
      action: `Irrigate ${fv.irrigationType === 'Drip' ? 'via drip system at 6 liters/hr' : 'the western and central sections'} within the next 24 hours`,
      why: `Soil moisture is critically low at ${fv.soilMoisture}% (threshold: 40%). ${fv.criticalWaterStage ? `${fv.growthStage} stage requires 40% more water — delay will cause irreversible yield loss.` : 'Immediate intervention prevents stress.'}`,
      confidencePct: model.confidence,
      timeWindow: 'Within 24 hours',
      impact: 'high',
    });
    recs.push({
      id: makeId(), priority: 'today', category: 'drought',
      action: 'Apply mulching (paddy straw or plastic mulch) around plant base',
      why: `Mulching reduces soil evaporation by 40–60%, buying critical time. Temperature at ${fv.temperature}°C is accelerating moisture loss.`,
      confidencePct: 82,
      timeWindow: 'Today',
      impact: 'medium',
    });
  } else if (probability >= 55) {
    recs.push({
      id: makeId(), priority: 'today', category: 'drought',
      action: 'Schedule irrigation for tomorrow morning (6–8 AM)',
      why: `Soil moisture declining at ${fv.soilMoisture}%. Early morning irrigation reduces evaporation loss by 30% compared to afternoon.`,
      confidencePct: model.confidence,
      timeWindow: 'Tomorrow morning',
      impact: 'medium',
    });
  } else if (fv.rainfall7d > 20) {
    recs.push({
      id: makeId(), priority: 'this_week', category: 'drought',
      action: `Delay next irrigation by 24–48 hours`,
      why: `${fv.rainfall7d}mm rainfall in last 7 days and forecast shows more. Delaying saves water and prevents over-saturation. Confidence: ${model.confidence}%.`,
      confidencePct: model.confidence,
      timeWindow: '24–48 hours',
      impact: 'low',
    });
  }

  return recs;
}

function floodRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  if (model.probability >= 55) {
    recs.push({
      id: makeId(), priority: model.probability >= 75 ? 'immediate' : 'today', category: 'flood',
      action: 'Clear all drainage channels and bunds immediately',
      why: `Soil saturation at ${fv.soilMoisture}% with ${fv.rainfall7d}mm recent rainfall. Additional rain will cause waterlogging, suffocating root zones within 4–6 hours.`,
      confidencePct: model.confidence,
      timeWindow: model.probability >= 75 ? 'Immediately' : 'Today',
      impact: 'high',
    });
    recs.push({
      id: makeId(), priority: 'today', category: 'flood',
      action: 'Prepare portable drainage pumps and check pump fuel levels',
      why: 'Proactive pump readiness reduces response time from 2 hours to 20 minutes when flooding starts.',
      confidencePct: 75,
      timeWindow: 'Before next rain event',
      impact: 'medium',
    });
  }
  return recs;
}

function pestRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  if (model.probability >= 55) {
    recs.push({
      id: makeId(), priority: model.probability >= 75 ? 'immediate' : 'today', category: 'pest',
      action: `Apply neem oil spray (3% concentration) on the ${fv.crop.toLowerCase()} canopy, focusing on northern edges`,
      why: `Humidity at ${fv.humidity}% sustained for multiple days creates ideal breeding conditions for ${fv.crop === 'Cotton' ? 'bollworm' : fv.crop === 'Paddy' ? 'stem borer' : 'aphids'}. Neem acts as both repellent and growth inhibitor.`,
      confidencePct: model.confidence,
      timeWindow: 'Within 48 hours',
      impact: 'high',
    });
    if (fv.pesticideLastApplied > 21) {
      recs.push({
        id: makeId(), priority: 'today', category: 'pest',
        action: `Install pheromone traps at 10m intervals along field perimeter (${Math.ceil(fv.areacHectares * 5)} traps estimated)`,
        why: `Last pesticide application was ${fv.pesticideLastApplied} days ago — protection has lapsed. Pheromone traps provide chemical-free early detection and mass trapping.`,
        confidencePct: 80,
        timeWindow: 'Today',
        impact: 'medium',
      });
    }
  }
  return recs;
}

function diseaseRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  if (model.probability >= 55) {
    recs.push({
      id: makeId(), priority: model.probability >= 75 ? 'immediate' : 'today', category: 'disease',
      action: `Apply propiconazole 25 EC @ 1ml/L or Tricyclazole 75 WP @ 0.6g/L as protective spray`,
      why: `Humidity ${fv.humidity}% with temperature ${fv.temperature}°C creates optimal conditions for ${fv.crop === 'Paddy' ? 'blast disease (Magnaporthe oryzae)' : 'fungal pathogens'}. Preventive spraying is 3× more effective than curative.`,
      confidencePct: model.confidence,
      timeWindow: 'Within 48 hours',
      impact: 'high',
    });
    recs.push({
      id: makeId(), priority: 'this_week', category: 'disease',
      action: 'Avoid overhead irrigation for the next 5 days to reduce leaf wetness duration',
      why: 'Overhead irrigation extends leaf wetness by 4–6 hours per application, directly enabling fungal spore germination. Switch to drip or furrow irrigation.',
      confidencePct: 85,
      timeWindow: 'Next 5 days',
      impact: 'medium',
    });
  }
  return recs;
}

function weatherRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  if (model.probability >= 55) {
    if (fv.windSpeed > 35) {
      recs.push({
        id: makeId(), priority: 'immediate', category: 'weather',
        action: `Harvest any mature ${fv.crop.toLowerCase()} immediately — wind speed ${fv.windSpeed}km/h forecast`,
        why: `Winds above 40km/h cause lodging (stem breakage) which can destroy 30–70% of yield in ${fv.growthStage} stage within hours.`,
        confidencePct: model.confidence,
        timeWindow: 'Before weather event',
        impact: 'high',
      });
    }
    if (fv.heatStressIndex > 5) {
      recs.push({
        id: makeId(), priority: 'today', category: 'weather',
        action: 'Apply kaolin clay spray on leaves to reflect excess heat radiation',
        why: `Temperature ${fv.temperature}°C is ${fv.heatStressIndex.toFixed(1)}°C above stress threshold. Kaolin reduces leaf temperature by 3–5°C and prevents flower drop.`,
        confidencePct: 72,
        timeWindow: 'This morning (before 9 AM)',
        impact: 'medium',
      });
    }
  }
  return recs;
}

function marketRecs(model: ModelOutput, fv: FarmFeatureVector): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  if (model.probability >= 40 && fv.daysToHarvest <= 30) {
    recs.push({
      id: makeId(), priority: 'this_week', category: 'market',
      action: `Consider selling ${Math.round(fv.areacHectares * 0.6 * 30)} kg after Thursday when prices historically peak`,
      why: `${fv.crop} prices show festival season demand surge pattern. With harvest in ${fv.daysToHarvest} days, timing the sale correctly can improve revenue by 8–12%.`,
      confidencePct: model.confidence,
      timeWindow: 'Next 3–7 days',
      impact: 'medium',
    });
  }
  if (model.probability >= 55) {
    recs.push({
      id: makeId(), priority: 'this_week', category: 'market',
      action: 'Contact your Farmer Producer Organization (FPO) for collective bargaining on price',
      why: 'High market volatility period. FPO aggregation typically secures 15–20% better price than individual selling during volatile periods.',
      confidencePct: 68,
      timeWindow: 'This week',
      impact: 'medium',
    });
  }
  return recs;
}

/** Run the full recommendation engine across all model outputs */
export function generateRecommendations(
  models: ModelOutput[],
  fv: FarmFeatureVector
): SmartRecommendation[] {
  recIdCounter = 0; // reset for reproducibility
  const all: SmartRecommendation[] = [];

  models.forEach(model => {
    switch (model.riskType) {
      case 'drought':  all.push(...droughtRecs(model, fv)); break;
      case 'flood':    all.push(...floodRecs(model, fv));   break;
      case 'pest':     all.push(...pestRecs(model, fv));    break;
      case 'disease':  all.push(...diseaseRecs(model, fv)); break;
      case 'weather':  all.push(...weatherRecs(model, fv)); break;
      case 'market':   all.push(...marketRecs(model, fv));  break;
    }
  });

  // Sort: immediate → today → this_week, then by impact
  const priorityOrder = { immediate: 0, today: 1, this_week: 2 };
  const impactOrder   = { high: 0, medium: 1, low: 2 };

  return all.sort((a, b) => {
    const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (pDiff !== 0) return pDiff;
    return impactOrder[a.impact] - impactOrder[b.impact];
  });
}
