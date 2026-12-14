"""
Disease Risk Model — CNN placeholder
In production: accepts leaf image bytes, runs ResNet-18 trained on PlantVillage dataset.
Weather-based proxy used here for pipeline completeness.
"""
from typing import Dict


def predict(features: Dict) -> Dict:
    humidity             = features.get("humidity", 65)
    temperature          = features.get("temperature", 28)
    ndvi                 = features.get("ndvi", 0.6)
    last_disease_days    = features.get("last_disease_days_ago", 60)

    leaf_wetness     = 30 if humidity > 80 else 15 if humidity > 70 else 0
    humidity_score   = max(0, (humidity - 60) * 1.8)
    temp_score       = 25 if 20 <= temperature <= 30 else 5
    ndvi_score       = max(0, (0.6 - ndvi) * 40)
    history_score    = max(0, (30 - last_disease_days) * 1.5) if last_disease_days < 30 else 0

    probability = min(100, max(0, humidity_score * 0.30 + leaf_wetness * 0.25 + temp_score * 0.20 + ndvi_score * 0.15 + history_score * 0.10))
    confidence  = min(88, 68 + (8 if humidity > 75 else 0))
    severity    = "critical" if probability >= 75 else "high" if probability >= 55 else "moderate" if probability >= 35 else "low"

    return {
        "riskType":    "disease",
        "model":       "CNN",
        "probability": round(probability, 1),
        "confidence":  round(confidence),
        "severity":    severity,
        "featureImportance": [
            {"feature": "humidity",          "label": "Humidity",               "importance": 30, "value": humidity},
            {"feature": "leaf_wetness",      "label": "Leaf Wetness Duration",  "importance": 25, "value": leaf_wetness},
            {"feature": "temperature",       "label": "Temperature",            "importance": 20, "value": temperature},
            {"feature": "ndvi",              "label": "Crop Health (NDVI)",     "importance": 15, "value": ndvi},
            {"feature": "last_disease_days", "label": "Days Since Disease",     "importance": 10, "value": last_disease_days},
        ],
    }


def predict_from_image(image_bytes: bytes, crop: str) -> Dict:
    """
    CNN leaf disease detection placeholder.
    In production: load ResNet-18 model and run inference on image_bytes.
    Returns disease name, confidence, and treatment recommendations.
    """
    DISEASES = {
        "Paddy":     ("Bacterial Leaf Blight", 91),
        "Cotton":    ("Cotton Leaf Curl",       85),
        "Maize":     ("Northern Leaf Blight",   88),
        "default":   ("Powdery Mildew",         82),
    }
    disease, confidence = DISEASES.get(crop, DISEASES["default"])
    return {
        "disease":          disease,
        "confidence":       confidence,
        "severity":         "high",
        "organic_remedy":   ["Neem oil 0.3%", "Copper oxychloride", "Pseudomonas bioagent"],
        "chemical_remedy":  ["Propiconazole 25 EC", "Tricyclazole 75 WP"],
        "note":             "Consult a licensed agrochemical dealer before application.",
    }
