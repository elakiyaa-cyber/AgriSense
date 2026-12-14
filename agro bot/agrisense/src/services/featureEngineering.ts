/**
 * Feature Engineering Service
 * Stage 2 & 3 of the ML pipeline: preprocessing + feature generation
 *
 * Takes raw farm/weather/satellite inputs and produces a normalized
 * FarmFeatureVector ready for model inference.
 * Mirrors backend/preprocessing/feature_engineering.py
 */

import type { Farm } from '../types';
import type { FarmFeatureVector } from '../types/ml';

/** Raw inputs from UI forms + API calls */
export interface RawInputs {
  farm: Farm;
  rainfall7d: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  ndvi: number;
  ndwi: number;
  soilMoisture: number;
  landSurfaceTemp: number;
  irrigationHoursAgo: number;
  pesticideDaysAgo: number;
  lastDiseaseDaysAgo: number;
  daysToHarvest: number;
}

/** Seasonal baseline values per crop (simplified lookup) */
const SEASONAL_TEMP_BASELINE: Record<string, number> = {
  Paddy: 28, Cotton: 30, Sugarcane: 27, Maize: 29, Groundnut: 31, Wheat: 22,
};

const CRITICAL_WATER_STAGES = ['Flowering', 'Grain Filling', 'Panicle Initiation', 'Boll Formation'];

/** Average 7-day rainfall expectation by month (Tamil Nadu, simplified) */
const AVERAGE_RAINFALL_7D = 18; // mm

/**
 * Compute derived features from raw inputs.
 * Each derived feature is documented with its agricultural meaning.
 */
export function engineerFeatures(raw: RawInputs): FarmFeatureVector {
  const { farm, rainfall7d, temperature, humidity, windSpeed, cloudCover,
          ndvi, ndwi, soilMoisture, landSurfaceTemp,
          irrigationHoursAgo, pesticideDaysAgo, lastDiseaseDaysAgo, daysToHarvest } = raw;

  // ── Derived weather features ──────────────────────────────
  const rainfallDeficit = Math.max(0, AVERAGE_RAINFALL_7D - rainfall7d);
  const baselineTemp = SEASONAL_TEMP_BASELINE[farm.crop] ?? 29;
  const temperatureAnomaly = temperature - baselineTemp;

  // Humidity Index: combines heat + moisture into disease/pest risk proxy
  const humidityIndex = (humidity * temperature) / 100;

  // Heat Stress Index: how many degrees above 30°C (critical for most crops)
  const heatStressIndex = Math.max(0, temperature - 30);

  // ── Derived satellite features ────────────────────────────
  // NDVI trend: mock weekly delta (negative = declining vegetation)
  // In production: compare current NDVI with 7-day prior from GEE
  const ndviTrend = ndvi < 0.5 ? -(0.5 - ndvi) * 0.3 : 0.02;

  // Moisture drop: simulate 48h soil moisture change
  const moistureDrop = Math.max(0, (100 - soilMoisture) * 0.18);

  // ── Crop calendar features ────────────────────────────────
  const criticalWaterStage = CRITICAL_WATER_STAGES.includes(farm.growthStage);

  return {
    farmId: farm.id,
    crop: farm.crop,
    growthStage: farm.growthStage,
    soilType: farm.soilType,
    irrigationType: farm.irrigationType,
    areacHectares: farm.area * 0.404686, // acres → hectares

    rainfall7d,
    rainfallDeficit,
    temperature,
    temperatureAnomaly,
    humidity,
    windSpeed,
    cloudCover,
    humidityIndex,
    heatStressIndex,

    ndvi,
    ndviTrend,
    ndwi,
    soilMoisture,
    moistureDrop,
    landSurfaceTemp,

    daysToHarvest,
    criticalWaterStage,

    pesticideLastApplied: pesticideDaysAgo,
    lastDiseaseEvent: lastDiseaseDaysAgo,
    irrigationLast: irrigationHoursAgo,
  };
}

/** Normalize a feature vector for model input (0–1 range) */
export function normalizeFeatures(fv: FarmFeatureVector): Record<string, number> {
  return {
    rainfall7d_norm: Math.min(1, fv.rainfall7d / 100),
    rainfall_deficit_norm: Math.min(1, fv.rainfallDeficit / 30),
    temp_norm: Math.min(1, Math.max(0, (fv.temperature - 15) / 25)),
    temp_anomaly_norm: Math.min(1, Math.max(0, fv.temperatureAnomaly / 10)),
    humidity_norm: fv.humidity / 100,
    soil_moisture_norm: fv.soilMoisture / 100,
    moisture_drop_norm: Math.min(1, fv.moistureDrop / 30),
    ndvi_norm: Math.max(0, (fv.ndvi + 1) / 2),
    ndwi_norm: Math.max(0, (fv.ndwi + 1) / 2),
    heat_stress_norm: Math.min(1, fv.heatStressIndex / 10),
    humidity_index_norm: Math.min(1, fv.humidityIndex / 30),
    critical_stage: fv.criticalWaterStage ? 1 : 0,
    days_to_harvest_norm: Math.min(1, fv.daysToHarvest / 120),
  };
}
