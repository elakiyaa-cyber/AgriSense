"""Pest Risk Model — Random Forest placeholder"""
from typing import Dict

CROP_MULTIPLIERS = {"Paddy": 1.2, "Cotton": 1.3, "Maize": 1.0, "Sugarcane": 0.9, "Groundnut": 1.1, "Wheat": 1.0}


def predict(features: Dict) -> Dict:
    humidity              = features.get("humidity", 65)
    temperature           = features.get("temperature", 30)
    pesticide_days_ago    = features.get("pesticide_days_ago", 21)
    ndvi                  = features.get("ndvi", 0.6)
    crop                  = features.get("crop", "Paddy")

    humidity_score    = max(0, (humidity - 65) * 2.2)
    temp_score        = 20 if 25 <= temperature <= 35 else 5
    pesticide_score   = min(40, pesticide_days_ago * 0.8)
    ndvi_score        = max(0, (1 - ndvi) * 25)
    multiplier        = CROP_MULTIPLIERS.get(crop, 1.0)

    probability = min(100, max(0, (humidity_score * 0.35 + temp_score * 0.20 + pesticide_score * 0.20 + ndvi_score * 0.25) * multiplier))
    confidence  = min(90, 70 + (8 if humidity > 70 else 0))
    severity    = "critical" if probability >= 75 else "high" if probability >= 55 else "moderate" if probability >= 35 else "low"

    return {
        "riskType":    "pest",
        "model":       "RandomForest",
        "probability": round(probability, 1),
        "confidence":  round(confidence),
        "severity":    severity,
        "featureImportance": [
            {"feature": "humidity",           "label": "Relative Humidity",       "importance": 35, "value": humidity},
            {"feature": "temperature",        "label": "Temperature",             "importance": 20, "value": temperature},
            {"feature": "pesticide_days_ago", "label": "Days Since Pesticide",    "importance": 20, "value": pesticide_days_ago},
            {"feature": "ndvi",               "label": "Crop Health (NDVI)",      "importance": 25, "value": ndvi},
        ],
    }
