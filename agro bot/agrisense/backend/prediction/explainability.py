"""
Explainability Engine — Stage 6
Generates SHAP-style explanations for each model output.
"""
from typing import Dict, List

HEADLINES = {
    "drought": lambda p: "Critical drought stress — immediate irrigation required" if p >= 75 else "High drought risk — water balance negative" if p >= 55 else "Moderate moisture stress",
    "flood":   lambda p: "Severe flood risk — drainage action needed" if p >= 75 else "High flood probability — monitor water levels" if p >= 55 else "Moderate flood risk from incoming rainfall",
    "pest":    lambda p: "Pest infestation imminent — preventive treatment critical" if p >= 75 else "High pest pressure — conditions ideal for outbreak" if p >= 55 else "Moderate pest risk — inspect crop canopy",
    "disease": lambda p: "Disease outbreak likely — fungicide application needed" if p >= 75 else "High disease risk — leaf wetness enabling spread" if p >= 55 else "Moderate disease susceptibility",
    "weather": lambda p: "Extreme weather approaching — secure the farm" if p >= 55 else "Elevated weather risk",
    "market":  lambda p: "Market volatility high — strategic selling advised" if p >= 55 else "Moderate market risk — prices may fluctuate",
}


def explain(model_output: Dict, features: Dict) -> Dict:
    risk_type   = model_output["riskType"]
    probability = model_output["probability"]
    headline    = HEADLINES.get(risk_type, lambda p: f"{risk_type} risk at {p}%")(probability)

    # Build reason list from top features
    reasons: List[Dict] = []
    for f in model_output.get("featureImportance", [])[:4]:
        if f["importance"] >= 15:
            reasons.append({
                "text":     f"{f['label']}: {f['value']}",
                "severity": "critical" if f["importance"] >= 30 else "warning",
                "feature":  f["feature"],
            })

    return {
        "riskType":     risk_type,
        "headline":     headline,
        "reasons":      reasons,
        "confidence":   model_output["confidence"],
        "modelUsed":    model_output["model"],
        "decisionPath": [f"{f['label']} ({f['importance']}%)" for f in model_output.get("featureImportance", [])[:3]],
    }
