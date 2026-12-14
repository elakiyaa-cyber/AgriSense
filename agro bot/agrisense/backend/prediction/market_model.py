"""Market Price Risk Model — ARIMA time-series placeholder"""
import random
from typing import Dict

CROP_VOLATILITY = {"Cotton": 35, "Groundnut": 40, "Paddy": 20, "Wheat": 15, "Sugarcane": 10, "Maize": 25}


def predict(features: Dict) -> Dict:
    crop            = features.get("crop", "Paddy")
    days_to_harvest = features.get("days_to_harvest", 60)

    base_risk         = CROP_VOLATILITY.get(crop, 20)
    harvest_pressure  = 30 if days_to_harvest < 21 else 15 if days_to_harvest < 45 else 5
    probability       = min(100, max(0, base_risk + harvest_pressure + random.uniform(-5, 5)))
    severity          = "high" if probability >= 55 else "moderate" if probability >= 35 else "low"

    return {
        "riskType":    "market",
        "model":       "TimeSeries",
        "probability": round(probability, 1),
        "confidence":  65,
        "severity":    severity,
        "featureImportance": [
            {"feature": "crop_volatility",  "label": "Crop Price Volatility", "importance": 50, "value": base_risk},
            {"feature": "days_to_harvest",  "label": "Days to Harvest",       "importance": 30, "value": days_to_harvest},
            {"feature": "season_demand",    "label": "Seasonal Demand",       "importance": 20, "value": 65},
        ],
    }
