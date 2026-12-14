"""
Drought Risk Model — Random Forest placeholder
Inputs: soil_moisture, rainfall_7d, temperature, ndwi, growth_stage
Output: probability (0-100), confidence, feature importance
"""
from typing import Dict, List


CRITICAL_STAGES = {"Flowering", "Grain Filling", "Panicle Initiation"}


def predict(features: Dict) -> Dict:
    """
    Simulates Random Forest drought prediction.
    Replace function body with: joblib.load('models/drought_rf.pkl').predict([features])
    """
    soil_moisture    = features.get("soil_moisture", 50)
    rainfall_7d      = features.get("rainfall_7d", 15)
    temperature      = features.get("temperature", 30)
    ndwi             = features.get("ndwi", 0.3)
    growth_stage     = features.get("growth_stage", "Vegetative")
    rainfall_deficit = max(0, 18 - rainfall_7d)

    # Feature contributions
    moisture_score  = max(0, (45 - soil_moisture) * 2.5)
    rainfall_score  = min(60, rainfall_deficit * 3.5)
    temp_score      = max(0, (temperature - 30) * 8)
    ndwi_score      = max(0, (0.3 - ndwi) * 80)
    stage_bonus     = 15 if growth_stage in CRITICAL_STAGES else 0

    probability = min(100, max(0,
        moisture_score * 0.35 +
        rainfall_score * 0.25 +
        temp_score     * 0.15 +
        ndwi_score     * 0.12 +
        stage_bonus    * 0.08 +
        (100 - soil_moisture) * 0.05
    ))

    confidence = min(95, 72 + (15 if probability > 60 else 0) + (5 if soil_moisture < 40 else 0))

    feature_importance: List[Dict] = [
        {"feature": "soil_moisture",    "label": "Soil Moisture",        "importance": 35, "value": soil_moisture},
        {"feature": "rainfall_deficit", "label": "Rainfall Deficit",     "importance": 25, "value": rainfall_deficit},
        {"feature": "temperature",      "label": "Temperature",          "importance": 15, "value": temperature},
        {"feature": "ndwi",             "label": "Water Index (NDWI)",   "importance": 12, "value": ndwi},
        {"feature": "growth_stage",     "label": "Growth Stage",         "importance":  8, "value": growth_stage},
        {"feature": "moisture_drop",    "label": "Moisture Drop (48h)", "importance":  5, "value": features.get("moisture_drop", 0)},
    ]

    severity = "critical" if probability >= 75 else "high" if probability >= 55 else "moderate" if probability >= 35 else "low"

    return {
        "riskType":          "drought",
        "model":             "RandomForest",
        "probability":       round(probability, 1),
        "confidence":        round(confidence),
        "severity":          severity,
        "featureImportance": feature_importance,
    }
