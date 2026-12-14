"""
Risk Fusion Engine
Stage 5 of the ML pipeline.

Combines individual model outputs into a single weighted farm risk score.
Formula: OverallRisk = Σ(weight_i × risk_i) for all risk dimensions.
"""
from typing import Dict

# Default weights (sum = 1.0)
DEFAULT_WEIGHTS: Dict[str, float] = {
    "drought": 0.30,
    "flood":   0.20,
    "pest":    0.20,
    "disease": 0.20,
    "weather": 0.05,
    "market":  0.05,
}

# Per-crop weight profiles
CROP_PROFILES: Dict[str, Dict[str, float]] = {
    "Paddy":     {"drought": 0.25, "flood": 0.25, "pest": 0.20, "disease": 0.20, "weather": 0.05, "market": 0.05},
    "Cotton":    {"drought": 0.30, "flood": 0.15, "pest": 0.25, "disease": 0.15, "weather": 0.05, "market": 0.10},
    "Sugarcane": {"drought": 0.35, "flood": 0.20, "pest": 0.15, "disease": 0.15, "weather": 0.10, "market": 0.05},
    "Maize":     {"drought": 0.30, "flood": 0.20, "pest": 0.25, "disease": 0.15, "weather": 0.05, "market": 0.05},
}


def get_weights(crop: str) -> Dict[str, float]:
    return CROP_PROFILES.get(crop, DEFAULT_WEIGHTS)


def run_fusion(components: Dict[str, float], crop: str) -> Dict:
    weights = get_weights(crop)
    overall = sum(components.get(k, 0) * w for k, w in weights.items())

    # Dominant risk = highest weighted contribution
    contributions = {k: components.get(k, 0) * weights[k] for k in weights}
    dominant = max(contributions, key=contributions.get)  # type: ignore

    level = (
        "critical" if overall >= 75 else
        "high"     if overall >= 55 else
        "moderate" if overall >= 35 else
        "low"
    )

    avg_conf = sum(components.values()) / len(components) if components else 0

    return {
        "overallRisk": round(overall, 1),
        "confidence": round(avg_conf * 0.9),  # slight discount for ensemble
        "components": components,
        "weights": weights,
        "dominantRisk": dominant,
        "riskLevel": level,
    }
