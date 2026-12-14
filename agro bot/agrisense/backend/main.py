"""
AgriSense Risk Intelligence Platform — FastAPI Backend
Hack Odyssey 4.0 | PRB-SDG2-04 | Stage-wise ML pipeline

Run: uvicorn main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import random, time

from prediction import drought_model, flood_model, pest_model, disease_model, market_model
from prediction.fusion_engine import run_fusion
from prediction.explainability import explain
from preprocessing.feature_engineering import engineer_features, validate_features

app = FastAPI(
    title="AgriSense Risk Intelligence API",
    description="AI-Based Agricultural Risk Prediction Platform · Hack Odyssey 4.0",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────────────────────
# Request / Response Models
# ──────────────────────────────────────────────────────────────

class RiskPredictionRequest(BaseModel):
    # Farm identity
    farm_id:          str = "farm-1"
    crop:             str = "Paddy"
    growth_stage:     str = "Flowering"
    soil_type:        str = "Clay"
    irrigation_type:  str = "Drip"

    # Weather inputs (OpenWeather API)
    rainfall_7d:      float = Field(12.0,  description="Total rainfall last 7 days (mm)")
    temperature:      float = Field(36.0,  description="Current temperature (°C)")
    humidity:         float = Field(72.0,  description="Relative humidity (%)")
    wind_speed:       float = Field(18.0,  description="Wind speed (km/h)")
    cloud_cover:      float = Field(40.0,  description="Cloud cover (%)")

    # Satellite inputs (Sentinel-2 / GEE)
    ndvi:             float = Field(0.52,  description="Normalized Difference Vegetation Index")
    ndwi:             float = Field(0.21,  description="Normalized Difference Water Index")
    soil_moisture:    float = Field(42.0,  description="Volumetric soil moisture (%)")
    land_surface_temp: float = Field(36.5, description="Land surface temperature (°C)")

    # Historical / farm inputs
    pesticide_days_ago:     int = Field(28, description="Days since last pesticide application")
    last_disease_days_ago:  int = Field(45, description="Days since last disease event")
    days_to_harvest:        int = Field(35, description="Days until expected harvest")


class FarmRegistrationRequest(BaseModel):
    name:             str
    crop:             str
    area:             float
    soil_type:        str
    irrigation_type:  str
    lat:              float
    lng:              float
    location:         str


class DiseaseDetectionRequest(BaseModel):
    crop:     str = "Paddy"
    symptoms: Optional[str] = ""


# ──────────────────────────────────────────────────────────────
# Pipeline helper
# ──────────────────────────────────────────────────────────────

def run_full_pipeline(req: RiskPredictionRequest) -> dict:
    t0 = time.perf_counter()

    # Stage 2–3: Feature Engineering
    raw = req.model_dump()
    features = engineer_features(raw)
    validation = validate_features(features)

    # Stage 4: Model inference
    models_out = [
        drought_model.predict(features),
        flood_model.predict(features),
        pest_model.predict(features),
        disease_model.predict(features),
        market_model.predict(features),
    ]

    # Weather risk (simple ensemble)
    heat = max(0, features["heat_stress_index"] * 10)
    wind = max(0, (features["wind_speed"] - 20) * 2)
    weather_prob = min(100, heat * 0.5 + wind * 0.3 + abs(features["temperature_anomaly"]) * 5)
    models_out.append({
        "riskType": "weather", "model": "Ensemble",
        "probability": round(weather_prob, 1),
        "confidence": 65,
        "severity": "high" if weather_prob >= 55 else "moderate" if weather_prob >= 35 else "low",
        "featureImportance": [
            {"feature": "heat_stress",   "label": "Heat Stress",   "importance": 40, "value": features["heat_stress_index"]},
            {"feature": "wind_speed",    "label": "Wind Speed",    "importance": 35, "value": features["wind_speed"]},
            {"feature": "temp_anomaly",  "label": "Temp Anomaly",  "importance": 25, "value": features["temperature_anomaly"]},
        ],
    })

    # Stage 5: Fusion
    components = {m["riskType"]: m["probability"] for m in models_out}
    fusion = run_fusion(components, req.crop)

    # Stage 6: Explainability
    explanations = [explain(m, features) for m in models_out]

    # Stage 10: Metrics
    processing_ms = round((time.perf_counter() - t0) * 1000, 1)

    return {
        "status":          "success",
        "farmId":          req.farm_id,
        "features":        features,
        "featureCount":    len(features),
        "validation":      validation,
        "models":          models_out,
        "fusion":          fusion,
        "explanations":    explanations,
        "processingMs":    processing_ms,
        "overallRisk":     fusion["overallRisk"],
        "confidence":      fusion["confidence"],
        "dominantRisk":    fusion["dominantRisk"],
        "riskLevel":       fusion["riskLevel"],
        "recommendation":  _top_recommendation(fusion, features),
    }


def _top_recommendation(fusion: dict, features: dict) -> str:
    dominant = fusion["dominantRisk"]
    overall  = fusion["overallRisk"]
    recs = {
        "drought": f"Irrigate immediately. Soil moisture {features.get('soil_moisture')}% is critically low." if overall >= 75
                   else "Schedule irrigation within 24 hours.",
        "flood":   "Clear drainage channels immediately. Heavy rain forecast.",
        "pest":    "Apply neem oil spray. Install pheromone traps.",
        "disease": "Apply propiconazole fungicide. Avoid overhead irrigation.",
        "weather": "Harvest mature crops. Secure farm structures.",
        "market":  "Monitor APMC prices. Consider FPO collective sale.",
    }
    return recs.get(dominant, "Monitor farm conditions and review risk dashboard.")


# ──────────────────────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "AgriSense Risk Intelligence API v2.0", "pipeline": "10-stage ML · 6 models · XAI"}


@app.post("/predict-risk")
def predict_risk(req: RiskPredictionRequest):
    """Full ML pipeline: feature engineering → 6 models → fusion → XAI."""
    return run_full_pipeline(req)


@app.post("/predict-drought")
def predict_drought(req: RiskPredictionRequest):
    features = engineer_features(req.model_dump())
    result   = drought_model.predict(features)
    return {"status": "success", **result, "explanation": explain(result, features)}


@app.post("/predict-flood")
def predict_flood_endpoint(req: RiskPredictionRequest):
    features = engineer_features(req.model_dump())
    result   = flood_model.predict(features)
    return {"status": "success", **result, "explanation": explain(result, features)}


@app.post("/predict-pest")
def predict_pest_endpoint(req: RiskPredictionRequest):
    features = engineer_features(req.model_dump())
    result   = pest_model.predict(features)
    return {"status": "success", **result, "explanation": explain(result, features)}


@app.post("/predict-disease")
def predict_disease_endpoint(req: RiskPredictionRequest):
    features = engineer_features(req.model_dump())
    result   = disease_model.predict(features)
    return {"status": "success", **result, "explanation": explain(result, features)}


@app.get("/timeline")
def get_timeline(farm_id: str = "1", crop: str = "Paddy"):
    """7-day risk timeline generated by running daily forecast adjustments."""
    base = {"rainfall_7d": 12, "temperature": 36, "humidity": 72, "soil_moisture": 42,
            "ndvi": 0.52, "ndwi": 0.21, "cloud_cover": 40, "crop": crop,
            "growth_stage": "Flowering", "pesticide_days_ago": 28,
            "last_disease_days_ago": 45, "days_to_harvest": 35}

    adjustments = [
        (1.0, 0, 0, 0), (0.3, 2, -5, -5), (0.1, 3, -8, -10),
        (0.1, 2, -6, -15), (1.5, -1, 8, -8), (3.0, -4, 15, 5), (2.0, -2, 10, 10),
    ]
    days = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"]

    timeline = []
    for i, (rain_mult, temp_d, hum_d, moist_d) in enumerate(adjustments):
        adj = {**base,
               "rainfall_7d":   max(0, base["rainfall_7d"] * rain_mult),
               "temperature":   base["temperature"] + temp_d,
               "humidity":      min(100, max(30, base["humidity"] + hum_d)),
               "soil_moisture": min(100, max(15, base["soil_moisture"] + moist_d))}
        fv = engineer_features(adj)
        models_out = [drought_model.predict(fv), flood_model.predict(fv), pest_model.predict(fv)]
        components = {m["riskType"]: m["probability"] for m in models_out}
        fusion = run_fusion(components, crop)

        from datetime import date, timedelta
        day_date = (date.today() + timedelta(days=i)).strftime("%b %d")

        timeline.append({
            "day": days[i], "date": day_date,
            "riskScore": fusion["overallRisk"],
            "riskLevel": fusion["riskLevel"],
            "dominantRisk": fusion["dominantRisk"].capitalize(),
            "components": components,
        })

    return {"status": "success", "farmId": farm_id, "timeline": timeline}


@app.get("/weather")
def get_weather(location: str = "Salem, Tamil Nadu"):
    return {
        "location": location,
        "current": {"temperature": 34, "humidity": 72, "rainfall": 2.4, "wind_speed": 18, "description": "Partly Cloudy"},
        "forecast": [
            {"day": "Today", "temp": 34, "rain": 2, "humidity": 72},
            {"day": "Tue", "temp": 36, "rain": 0, "humidity": 65},
            {"day": "Wed", "temp": 37, "rain": 0, "humidity": 60},
            {"day": "Thu", "temp": 33, "rain": 15, "humidity": 82},
            {"day": "Fri", "temp": 30, "rain": 28, "humidity": 88},
            {"day": "Sat", "temp": 29, "rain": 18, "humidity": 85},
            {"day": "Sun", "temp": 32, "rain": 5, "humidity": 74},
        ],
    }


@app.get("/market")
def get_market(crop: Optional[str] = None):
    prices = [
        {"crop": "Paddy",     "price": 2180, "change": 45,   "trend": "up",     "best_sell_day": "Thursday"},
        {"crop": "Cotton",    "price": 6850, "change": -120, "trend": "down",   "best_sell_day": "Saturday"},
        {"crop": "Maize",     "price": 1920, "change": 30,   "trend": "up",     "best_sell_day": "Wednesday"},
        {"crop": "Sugarcane", "price": 340,  "change": 0,    "trend": "stable", "best_sell_day": "Any Day"},
        {"crop": "Groundnut", "price": 5200, "change": 180,  "trend": "up",     "best_sell_day": "Friday"},
        {"crop": "Wheat",     "price": 2350, "change": -25,  "trend": "down",   "best_sell_day": "Next Week"},
    ]
    if crop:
        prices = [p for p in prices if p["crop"].lower() == crop.lower()]
    return {"status": "success", "data": prices}


@app.get("/satellite")
def get_satellite(farm_id: str = "1"):
    return {
        "farmId": farm_id,
        "source": "Sentinel-2 / ISRO Bhuvan",
        "ndvi": {"mean": 0.52, "zones": {"north": 0.72, "south": 0.61, "east": 0.45, "west": 0.28}},
        "ndwi": {"mean": 0.21, "status": "Moderate Wetness"},
        "soilMoisture": {"mean": 42, "status": "Below Optimal"},
    }


@app.post("/register-farm")
def register_farm(farm: FarmRegistrationRequest):
    farm_id = f"FARM{random.randint(1000, 9999)}"
    return {"status": "success", "farmId": farm_id, "message": f"Farm '{farm.name}' registered"}


@app.post("/detect-disease")
def detect_disease(req: DiseaseDetectionRequest):
    result = disease_model.predict_from_image(b"", req.crop)
    return {"status": "success", **result}
