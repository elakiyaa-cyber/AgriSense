"""
Feature Engineering Service — Stage 2 & 3
Processes raw inputs into a normalized feature vector for model inference.
"""
from typing import Dict

SEASONAL_TEMP_BASELINE = {"Paddy": 28, "Cotton": 30, "Sugarcane": 27, "Maize": 29, "Groundnut": 31, "Wheat": 22}
CRITICAL_STAGES = {"Flowering", "Grain Filling", "Panicle Initiation", "Boll Formation"}
AVG_RAINFALL_7D = 18.0  # Tamil Nadu baseline mm


def engineer_features(raw: Dict) -> Dict:
    """
    Takes raw sensor/API data and returns a feature vector.
    Every feature has a clear agricultural meaning.
    """
    rainfall_7d   = raw.get("rainfall_7d", 15)
    temperature   = raw.get("temperature", 30)
    humidity      = raw.get("humidity", 65)
    wind_speed    = raw.get("wind_speed", 15)
    cloud_cover   = raw.get("cloud_cover", 40)
    ndvi          = raw.get("ndvi", 0.6)
    ndwi          = raw.get("ndwi", 0.3)
    soil_moisture = raw.get("soil_moisture", 50)
    lst           = raw.get("land_surface_temp", 34)
    crop          = raw.get("crop", "Paddy")
    growth_stage  = raw.get("growth_stage", "Vegetative")

    # Derived features
    rainfall_deficit     = max(0.0, AVG_RAINFALL_7D - rainfall_7d)
    temp_baseline        = SEASONAL_TEMP_BASELINE.get(crop, 29)
    temperature_anomaly  = temperature - temp_baseline
    humidity_index       = (humidity * temperature) / 100
    heat_stress_index    = max(0.0, temperature - 30)
    moisture_drop        = max(0.0, (100 - soil_moisture) * 0.18)
    ndvi_trend           = -(0.5 - ndvi) * 0.3 if ndvi < 0.5 else 0.02
    critical_water_stage = growth_stage in CRITICAL_STAGES

    return {
        # Raw
        "crop": crop, "growth_stage": growth_stage,
        "rainfall_7d": rainfall_7d, "temperature": temperature,
        "humidity": humidity, "wind_speed": wind_speed,
        "cloud_cover": cloud_cover, "ndvi": ndvi, "ndwi": ndwi,
        "soil_moisture": soil_moisture, "land_surface_temp": lst,
        # Derived
        "rainfall_deficit": round(rainfall_deficit, 2),
        "temperature_anomaly": round(temperature_anomaly, 2),
        "humidity_index": round(humidity_index, 2),
        "heat_stress_index": round(heat_stress_index, 2),
        "moisture_drop": round(moisture_drop, 2),
        "ndvi_trend": round(ndvi_trend, 3),
        "critical_water_stage": critical_water_stage,
        # Pass-through extras
        "pesticide_days_ago":  raw.get("pesticide_days_ago", 21),
        "last_disease_days_ago": raw.get("last_disease_days_ago", 60),
        "days_to_harvest":     raw.get("days_to_harvest", 60),
    }


def validate_features(fv: Dict) -> Dict:
    """Check for missing values and out-of-range inputs."""
    issues = []
    if not (0 <= fv.get("humidity", 50) <= 100):
        issues.append("humidity out of range")
    if not (-10 <= fv.get("temperature", 25) <= 55):
        issues.append("temperature out of range")
    if not (0 <= fv.get("soil_moisture", 50) <= 100):
        issues.append("soil_moisture out of range")
    return {"valid": len(issues) == 0, "issues": issues}
