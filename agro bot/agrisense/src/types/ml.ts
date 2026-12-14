// ──────────────────────────────────────────────────────────────
// ML Pipeline Types — AgriSense Risk Intelligence Platform
// These mirror the Python backend's Pydantic models exactly
// ──────────────────────────────────────────────────────────────

/** Raw inputs collected from farm + sensors + weather APIs */
export interface FarmFeatureVector {
  // Farm identity
  farmId: string;
  crop: string;
  growthStage: string;
  soilType: string;
  irrigationType: string;
  areacHectares: number;

  // Weather features (OpenWeather API)
  rainfall7d: number;       // mm
  rainfallDeficit: number;  // mm below average
  temperature: number;      // °C
  temperatureAnomaly: number; // delta from seasonal average
  humidity: number;         // %
  windSpeed: number;        // km/h
  cloudCover: number;       // %

  // Derived weather features
  humidityIndex: number;    // humidity × temperature / 100
  heatStressIndex: number;  // temperature - 30 (if > 0)

  // Satellite features (Sentinel-2 / GEE)
  ndvi: number;             // -1 to 1 (vegetation health)
  ndviTrend: number;        // weekly change
  ndwi: number;             // water content index
  soilMoisture: number;     // % volumetric
  moistureDrop: number;     // % drop in 48h
  landSurfaceTemp: number;  // °C

  // Crop calendar features
  daysToHarvest: number;
  criticalWaterStage: boolean; // flowering / grain filling

  // Historical features
  pesticideLastApplied: number; // days ago
  lastDiseaseEvent: number;     // days ago
  irrigationLast: number;       // hours ago
}

/** Single model output — one risk dimension */
export interface ModelOutput {
  riskType: RiskType;
  model: ModelName;
  probability: number;    // 0–100
  confidence: number;     // 0–100
  severity: RiskLevel;
  featureImportance: FeatureImportance[];
  shapValues: ShapValue[];
}

/** Feature importance entry for explainability */
export interface FeatureImportance {
  feature: string;
  label: string;          // human-readable name
  value: number;          // current value
  importance: number;     // 0–100 weight in decision
  direction: 'increases' | 'decreases' | 'neutral';
  threshold?: string;     // e.g. "< 45% is critical"
}

/** SHAP-style value for one feature */
export interface ShapValue {
  feature: string;
  contribution: number;   // positive = pushes risk up
  magnitude: number;      // 0–100
}

/** Risk fusion output — the combined farm risk score */
export interface FusionResult {
  overallRisk: number;
  confidence: number;
  components: {
    drought: number;
    flood: number;
    pest: number;
    disease: number;
    weather: number;
    market: number;
  };
  weights: {
    drought: number;
    flood: number;
    pest: number;
    disease: number;
    weather: number;
    market: number;
  };
  dominantRisk: RiskType;
  riskLevel: RiskLevel;
}

/** Full prediction pipeline output */
export interface MLPredictionResult {
  farmId: string;
  timestamp: string;
  features: FarmFeatureVector;
  models: ModelOutput[];
  fusion: FusionResult;
  explanations: Explanation[];
  recommendations: SmartRecommendation[];
  timeline: TimelineEntry[];
  modelMetrics: ModelMetrics;
}

/** Explainable AI output */
export interface Explanation {
  riskType: RiskType;
  headline: string;
  reasons: ExplanationReason[];
  xaiPanel: XAIPanel;
}

export interface ExplanationReason {
  text: string;
  severity: 'critical' | 'warning' | 'info';
  featureRef: string;
  value: string;
}

export interface XAIPanel {
  topFeatures: FeatureImportance[];
  decisionPath: string[];
  confidence: number;
  modelUsed: ModelName;
}

/** Smart recommendation with "why" explanation */
export interface SmartRecommendation {
  id: string;
  priority: 'immediate' | 'today' | 'this_week';
  category: RiskType | 'general';
  action: string;
  why: string;
  confidencePct: number;
  timeWindow: string;
  impact: 'high' | 'medium' | 'low';
}

/** 7-day timeline entry */
export interface TimelineEntry {
  day: string;
  date: string;
  dayIndex: number;
  riskScore: number;
  riskLevel: RiskLevel;
  dominantRisk: string;
  components: Record<string, number>;
  recommendation: string;
}

/** ML model monitoring metrics */
export interface ModelMetrics {
  predictionCount: number;
  avgConfidence: number;
  highRiskFarms: number;
  modelsRun: number;
  processingMs: number;
  lastUpdated: string;
  featureCount: number;
  pipelineStages: PipelineStageStatus[];
}

export interface PipelineStageStatus {
  stage: string;
  status: 'complete' | 'running' | 'pending' | 'error';
  durationMs: number;
}

// ── Enums ──────────────────────────────────────────────────────

export type RiskType = 'drought' | 'flood' | 'pest' | 'disease' | 'weather' | 'market';
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type ModelName = 'RandomForest' | 'XGBoost' | 'CNN' | 'TimeSeries' | 'Ensemble';
