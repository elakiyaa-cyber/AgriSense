/**
 * Risk Fusion Engine — Stage 5
 * Combines individual model outputs into a single farm risk score.
 *
 * Formula:
 *   OverallRisk = 0.30×Drought + 0.20×Flood + 0.20×Pest + 0.20×Disease + 0.10×Weather + 0.10×Market
 *
 * Weights are adjustable — future: per-crop weight profiles.
 * Mirrors: backend/prediction/fusion_engine.py
 */

import type { ModelOutput, FusionResult, RiskType } from '../types/ml';

/** Default risk weights — must sum to 1.0 */
export const DEFAULT_WEIGHTS: Record<RiskType, number> = {
  drought: 0.30,
  flood:   0.20,
  pest:    0.20,
  disease: 0.20,
  weather: 0.05,
  market:  0.05,
};

/** Per-crop weight overrides (some crops are more flood/pest sensitive) */
const CROP_WEIGHT_PROFILES: Record<string, Partial<Record<RiskType, number>>> = {
  Paddy:     { drought: 0.25, flood: 0.25, pest: 0.20, disease: 0.20, weather: 0.05, market: 0.05 },
  Cotton:    { drought: 0.30, flood: 0.15, pest: 0.25, disease: 0.15, weather: 0.05, market: 0.10 },
  Sugarcane: { drought: 0.35, flood: 0.20, pest: 0.15, disease: 0.15, weather: 0.10, market: 0.05 },
  Maize:     { drought: 0.30, flood: 0.20, pest: 0.25, disease: 0.15, weather: 0.05, market: 0.05 },
};

/** Get weights for a crop (falls back to defaults) */
export function getWeightsForCrop(crop: string): Record<RiskType, number> {
  const profile = CROP_WEIGHT_PROFILES[crop];
  if (!profile) return DEFAULT_WEIGHTS;
  return { ...DEFAULT_WEIGHTS, ...profile } as Record<RiskType, number>;
}

/**
 * Run the fusion engine on model outputs.
 * Returns a weighted overall risk + dominant risk analysis.
 */
export function runFusionEngine(
  models: ModelOutput[],
  crop: string
): FusionResult {
  const weights = getWeightsForCrop(crop);

  // Build a map for quick lookup
  const modelMap = Object.fromEntries(models.map(m => [m.riskType, m]));

  // Compute weighted components
  const components = {
    drought: modelMap.drought?.probability ?? 0,
    flood:   modelMap.flood?.probability ?? 0,
    pest:    modelMap.pest?.probability ?? 0,
    disease: modelMap.disease?.probability ?? 0,
    weather: modelMap.weather?.probability ?? 0,
    market:  modelMap.market?.probability ?? 0,
  };

  const overallRisk = Math.round(
    components.drought * weights.drought +
    components.flood   * weights.flood   +
    components.pest    * weights.pest    +
    components.disease * weights.disease +
    components.weather * weights.weather +
    components.market  * weights.market
  );

  // Dominant risk = highest weighted contribution
  const contributions = (Object.keys(components) as RiskType[]).map(k => ({
    type: k,
    weighted: (components[k] ?? 0) * weights[k],
  }));
  const dominant = contributions.sort((a, b) => b.weighted - a.weighted)[0];

  // Confidence = weighted average of model confidences
  const avgConfidence = Math.round(
    models.reduce((sum, m) => sum + m.confidence * weights[m.riskType], 0)
  );

  const riskLevel =
    overallRisk >= 75 ? 'critical' :
    overallRisk >= 55 ? 'high' :
    overallRisk >= 35 ? 'moderate' : 'low';

  return {
    overallRisk,
    confidence: avgConfidence,
    components,
    weights,
    dominantRisk: dominant.type,
    riskLevel,
  };
}
