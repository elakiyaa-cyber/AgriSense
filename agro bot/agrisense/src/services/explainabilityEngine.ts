/**
 * Explainability Engine — Stage 6
 * Generates SHAP-style "Why this prediction?" cards for every risk.
 *
 * Converts raw model outputs into human-readable explanations
 * organized as: headline → reasons → feature importance bars → decision path.
 *
 * Mirrors: backend/prediction/explainability.py
 */

import type {
  ModelOutput, FarmFeatureVector,
  Explanation, ExplanationReason, XAIPanel, RiskType
} from '../types/ml';

/** Template library for explanation headlines */
const HEADLINES: Record<RiskType, (prob: number) => string> = {
  drought:  p => p >= 75 ? 'Critical drought stress — immediate irrigation required' : p >= 55 ? 'High drought risk — water balance is negative' : 'Moderate moisture stress building up',
  flood:    p => p >= 75 ? 'Severe flood risk — drainage action needed now' : p >= 55 ? 'High flood probability — monitor water levels' : 'Moderate flood risk from incoming rainfall',
  pest:     p => p >= 75 ? 'Pest infestation imminent — preventive treatment critical' : p >= 55 ? 'High pest pressure — conditions ideal for outbreak' : 'Moderate pest risk — inspect crop canopy',
  disease:  p => p >= 75 ? 'Disease outbreak likely — fungicide application needed' : p >= 55 ? 'High disease risk — leaf wetness enabling pathogen spread' : 'Moderate disease susceptibility — monitor closely',
  weather:  p => p >= 75 ? 'Extreme weather event approaching — harvest what you can' : p >= 55 ? 'Significant weather risk — secure the farm' : 'Elevated weather risk — monitor forecasts',
  market:   p => p >= 55 ? 'Market volatility high — strategic selling advised' : 'Moderate market risk — prices may fluctuate',
};

/** Threshold-based reason generators per feature */
function buildReasons(model: ModelOutput, fv: FarmFeatureVector): ExplanationReason[] {
  const reasons: ExplanationReason[] = [];

  model.featureImportance.forEach(f => {
    if (f.importance < 10) return; // skip low-importance features

    const isCritical = f.importance >= 30 && f.direction === 'increases';
    const isWarning  = f.importance >= 15 && f.direction === 'increases';

    let text = '';
    let value = '';

    switch (f.feature) {
      case 'soilMoisture':
        if (fv.soilMoisture < 40) { text = `Soil moisture critically low at ${fv.soilMoisture}%`; value = `${fv.soilMoisture}% (critical < 40%)`; }
        else if (fv.soilMoisture < 50) { text = `Soil moisture below optimal at ${fv.soilMoisture}%`; value = `${fv.soilMoisture}% (optimal > 55%)`; }
        else { text = `Soil moisture adequate at ${fv.soilMoisture}%`; value = `${fv.soilMoisture}%`; }
        break;
      case 'rainfallDeficit':
        if (fv.rainfallDeficit > 15) text = `Rainfall deficit of ${fv.rainfallDeficit.toFixed(1)}mm — well below seasonal average`;
        else if (fv.rainfallDeficit > 5) text = `Moderate rainfall deficit of ${fv.rainfallDeficit.toFixed(1)}mm`;
        else text = `Rainfall near seasonal average (deficit: ${fv.rainfallDeficit.toFixed(1)}mm)`;
        value = `${fv.rainfallDeficit.toFixed(1)}mm deficit`;
        break;
      case 'humidity':
        if (fv.humidity > 80) text = `Very high humidity ${fv.humidity}% — optimal for fungal/pest development`;
        else if (fv.humidity > 70) text = `High humidity ${fv.humidity}% sustained for multiple days`;
        else text = `Humidity at ${fv.humidity}%`;
        value = `${fv.humidity}%`;
        break;
      case 'heatStressIndex':
        if (fv.heatStressIndex > 5) text = `Temperature ${fv.temperature}°C — ${fv.heatStressIndex.toFixed(1)}°C above stress threshold`;
        else text = `Temperature ${fv.temperature}°C — mild heat stress`;
        value = `${fv.temperature}°C`;
        break;
      case 'rainfall7d':
        text = `${fv.rainfall7d}mm rainfall in last 7 days — ${fv.rainfall7d > 40 ? 'saturation risk' : 'low accumulation'}`;
        value = `${fv.rainfall7d}mm`;
        break;
      case 'criticalWaterStage':
        if (fv.criticalWaterStage) text = `${fv.growthStage} stage requires 40% more water than vegetative phase`;
        else text = `${fv.growthStage} stage — moderate water requirement`;
        value = fv.growthStage;
        break;
      case 'ndwi':
        text = `NDWI ${fv.ndwi.toFixed(2)} — ${fv.ndwi < 0.3 ? 'indicates water deficiency in crop canopy' : 'adequate water content'}`;
        value = fv.ndwi.toFixed(2);
        break;
      case 'ndvi':
        text = `NDVI ${fv.ndvi.toFixed(2)} — ${fv.ndvi < 0.4 ? 'vegetation health declining' : fv.ndvi < 0.6 ? 'moderate vegetation health' : 'healthy vegetation'}`;
        value = fv.ndvi.toFixed(2);
        break;
      case 'pesticideLastApplied':
        if (fv.pesticideLastApplied > 21) text = `${fv.pesticideLastApplied} days since last pesticide — protection gap`;
        else text = `Recent pesticide application ${fv.pesticideLastApplied} days ago`;
        value = `${fv.pesticideLastApplied}d ago`;
        break;
      case 'lastDiseaseEvent':
        if (fv.lastDiseaseEvent < 30) text = `Disease occurrence ${fv.lastDiseaseEvent} days ago — recurrence risk elevated`;
        else text = `No recent disease events`;
        value = `${fv.lastDiseaseEvent}d ago`;
        break;
      case 'temperatureAnomaly':
        text = `Temperature ${Math.abs(fv.temperatureAnomaly).toFixed(1)}°C ${fv.temperatureAnomaly > 0 ? 'above' : 'below'} seasonal average`;
        value = `${fv.temperatureAnomaly > 0 ? '+' : ''}${fv.temperatureAnomaly.toFixed(1)}°C`;
        break;
      default:
        text = `${f.label}: ${typeof f.value === 'number' ? f.value.toFixed(1) : f.value}`;
        value = String(f.value);
    }

    if (text) {
      reasons.push({
        text,
        severity: isCritical ? 'critical' : isWarning ? 'warning' : 'info',
        featureRef: f.feature,
        value,
      });
    }
  });

  return reasons.slice(0, 5); // top 5 reasons
}

function buildDecisionPath(model: ModelOutput, probability: number): string[] {
  const topFeatures = model.featureImportance
    .filter(f => f.direction === 'increases' && f.importance > 10)
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 3);

  const paths: string[] = [];
  topFeatures.forEach(f => {
    paths.push(`${f.label} (weight: ${f.importance}%) → contributes +${Math.round(f.importance * probability / 100)}pts`);
  });
  paths.push(`Final score: ${probability}% (${model.model} model)`);
  return paths;
}

/** Generate full explainability output for one risk model */
export function explainModel(
  model: ModelOutput,
  fv: FarmFeatureVector
): Explanation {
  const headline = HEADLINES[model.riskType]?.(model.probability) ?? `${model.riskType} risk at ${model.probability}%`;

  const xaiPanel: XAIPanel = {
    topFeatures: model.featureImportance.slice(0, 5),
    decisionPath: buildDecisionPath(model, model.probability),
    confidence: model.confidence,
    modelUsed: model.model,
  };

  return {
    riskType: model.riskType,
    headline,
    reasons: buildReasons(model, fv),
    xaiPanel,
  };
}

/** Generate explanations for all models */
export function explainAll(
  models: ModelOutput[],
  fv: FarmFeatureVector
): Explanation[] {
  return models.map(m => explainModel(m, fv));
}
