"""Flood Risk Model — XGBoost placeholder"""
from typing import Dict


def predict(features: Dict) -> Dict:
    rainfall_7d   = features.get("rainfall_7d", 15)
    soil_moisture = features.get("soil_moisture", 50)
    cloud_cover   = features.get("cloud_cover", 40)
    ndwi          = features.get("ndwi", 0.3)

    rain_score  = min(60, rainfall_7d * 1.8)
    sat_score   = max(0, (soil_moisture - 60) * 2.5)
    cloud_score = max(0, (cloud_cover - 50) * 1.2)
    ndwi_score  = max(0, (ndwi - 0.4) * 100) if ndwi > 0.4 else 0

    probability = min(100, max(0, rain_score * 0.40 + sat_score * 0.30 + cloud_score * 0.15 + ndwi_score * 0.15))
    confidence  = min(90, 65 + (12 if rainfall_7d > 30 else 0))
    severity    = "critical" if probability >= 75 else "high" if probability >= 55 else "moderate" if probability >= 35 else "low"

    return {
        "riskType":    "flood",
        "model":       "XGBoost",
        "probability": round(probability, 1),
        "confidence":  round(confidence),
        "severity":    severity,
        "featureImportance": [
            {"feature": "rainfall_7d",   "label": "7-Day Rainfall",    "importance": 40, "value": rainfall_7d},
            {"feature": "soil_moisture", "label": "Soil Saturation",   "importance": 30, "value": soil_moisture},
            {"feature": "cloud_cover",   "label": "Cloud Cover",       "importance": 15, "value": cloud_cover},
            {"feature": "ndwi",          "label": "NDWI Waterlogging", "importance": 15, "value": ndwi},
        ],
    }
