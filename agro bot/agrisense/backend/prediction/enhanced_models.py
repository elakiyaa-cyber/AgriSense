"""
Enhanced AI Prediction Engine
Advanced ML models for crop yield, irrigation, fertilizer, and risk predictions
Integrates weather, satellite, and IoT sensor data
"""
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass
from enum import Enum
import json

class PredictionType(str, Enum):
    CROP_YIELD = "crop_yield"
    IRRIGATION = "irrigation" 
    FERTILIZER = "fertilizer"
    DISEASE_RISK = "disease_risk"
    PEST_RISK = "pest_risk"
    HARVEST_TIMING = "harvest_timing"

class ConfidenceLevel(str, Enum):
    LOW = "low"      # 0-60%
    MEDIUM = "medium"  # 60-80%
    HIGH = "high"    # 80-95%
    VERY_HIGH = "very_high"  # 95-100%

@dataclass
class PredictionInput:
    # Farm/Field data
    crop_type: str
    variety: str
    growth_stage: str
    planting_date: datetime
    field_area: float  # hectares
    
    # Soil data
    soil_ph: float
    nitrogen: float    # kg/ha
    phosphorus: float  # kg/ha
    potassium: float   # kg/ha
    organic_matter: float  # percentage
    soil_moisture: float   # percentage
    
    # Weather data
    temperature: float
    humidity: float
    rainfall: float    # mm/day
    wind_speed: float
    solar_radiation: float
    
    # Satellite data
    ndvi: float
    evi: float
    canopy_coverage: float
    
    # Historical data
    previous_yield: Optional[float] = None
    irrigation_history: Optional[List[float]] = None
    fertilizer_history: Optional[List[Dict]] = None

@dataclass
class YieldPrediction:
    predicted_yield: float  # tons per hectare
    confidence_level: ConfidenceLevel
    confidence_score: float
    yield_range: Tuple[float, float]  # min, max
    factors_analysis: Dict[str, float]  # factor importance
    recommendations: List[str]
    potential_increase: float  # % increase possible
    harvest_date_estimate: datetime

@dataclass
class IrrigationRecommendation:
    water_needed: float  # mm
    next_irrigation_date: datetime
    frequency: str  # daily, weekly, etc
    irrigation_method: str
    soil_moisture_threshold: float
    water_stress_risk: float
    efficiency_tips: List[str]
    cost_estimate: float

@dataclass
class FertilizerRecommendation:
    nitrogen_needed: float    # kg/ha
    phosphorus_needed: float  # kg/ha
    potassium_needed: float   # kg/ha
    application_timing: List[Dict[str, Any]]
    organic_alternatives: List[str]
    application_method: str
    expected_response: str
    cost_analysis: Dict[str, float]
    environmental_impact: str

@dataclass
class RiskPrediction:
    risk_type: str
    risk_level: float  # 0-100
    probability: float  # 0-1
    time_horizon: int  # days
    contributing_factors: List[str]
    mitigation_strategies: List[str]
    monitoring_recommendations: List[str]
    economic_impact: Dict[str, float]

class EnhancedPredictionEngine:
    def __init__(self):
        # In production, these would be loaded ML models
        self.yield_model = self._load_yield_model()
        self.irrigation_model = self._load_irrigation_model()
        self.fertilizer_model = self._load_fertilizer_model()
        self.risk_models = self._load_risk_models()
        
    def _load_yield_model(self):
        """Load trained yield prediction model"""
        # Placeholder for actual model loading
        return {"model_type": "XGBoost", "version": "2.1", "accuracy": 0.85}
        
    def _load_irrigation_model(self):
        """Load trained irrigation model"""
        return {"model_type": "Random Forest", "version": "1.5", "accuracy": 0.82}
        
    def _load_fertilizer_model(self):
        """Load trained fertilizer recommendation model"""
        return {"model_type": "Neural Network", "version": "3.2", "accuracy": 0.79}
        
    def _load_risk_models(self):
        """Load trained risk prediction models"""
        return {
            "disease": {"model_type": "Ensemble", "version": "2.8", "accuracy": 0.88},
            "pest": {"model_type": "SVM", "version": "1.9", "accuracy": 0.84},
            "drought": {"model_type": "LSTM", "version": "4.1", "accuracy": 0.91}
        }
        
    async def predict_crop_yield(self, inputs: PredictionInput) -> YieldPrediction:
        """Predict crop yield using ML models"""
        
        # Feature engineering from inputs
        features = self._extract_yield_features(inputs)
        
        # In production, this would use actual trained models
        # For demo, simulate realistic yield prediction
        
        base_yield = self._get_base_yield_by_crop(inputs.crop_type)
        
        # Adjust based on key factors
        weather_factor = self._calculate_weather_impact(inputs)
        soil_factor = self._calculate_soil_impact(inputs)
        ndvi_factor = inputs.ndvi / 0.7  # Normalize NDVI impact
        management_factor = 1.0  # Would be based on historical practices
        
        predicted_yield = base_yield * weather_factor * soil_factor * ndvi_factor * management_factor
        
        # Add some realistic variance
        yield_variance = predicted_yield * 0.15  # 15% variance
        min_yield = max(0, predicted_yield - yield_variance)
        max_yield = predicted_yield + yield_variance
        
        # Calculate confidence based on data quality
        confidence_score = self._calculate_yield_confidence(inputs)
        confidence_level = self._get_confidence_level(confidence_score)
        
        # Feature importance analysis
        factors_analysis = {
            "weather_conditions": 0.35,
            "soil_health": 0.25,
            "vegetation_vigor": 0.20,
            "nutrient_levels": 0.15,
            "management_practices": 0.05
        }
        
        # Generate recommendations
        recommendations = []
        if ndvi_factor < 0.8:
            recommendations.append("Improve vegetation health through targeted nutrition")
        if soil_factor < 0.9:
            recommendations.append("Address soil pH and nutrient deficiencies")
        if weather_factor < 0.85:
            recommendations.append("Implement weather protection strategies")
            
        # Calculate potential increase
        optimal_yield = base_yield * 1.2  # 20% above base under optimal conditions
        potential_increase = ((optimal_yield - predicted_yield) / predicted_yield) * 100
        
        # Estimate harvest date
        days_to_harvest = self._calculate_days_to_harvest(inputs)
        harvest_date = datetime.now() + timedelta(days=days_to_harvest)
        
        return YieldPrediction(
            predicted_yield=round(predicted_yield, 2),
            confidence_level=confidence_level,
            confidence_score=confidence_score,
            yield_range=(round(min_yield, 2), round(max_yield, 2)),
            factors_analysis=factors_analysis,
            recommendations=recommendations,
            potential_increase=round(potential_increase, 1),
            harvest_date_estimate=harvest_date
        )
        
    async def recommend_irrigation(self, inputs: PredictionInput) -> IrrigationRecommendation:
        """Generate AI-powered irrigation recommendations"""
        
        # Calculate water requirement based on crop stage and weather
        base_requirement = self._get_crop_water_requirement(inputs.crop_type, inputs.growth_stage)
        
        # Adjust based on weather conditions
        et0 = self._calculate_reference_evapotranspiration(inputs)
        kc = self._get_crop_coefficient(inputs.crop_type, inputs.growth_stage)
        etc = et0 * kc  # Crop evapotranspiration
        
        # Account for rainfall and soil moisture
        effective_rainfall = min(inputs.rainfall * 0.8, etc)  # 80% efficiency
        water_deficit = max(0, etc - effective_rainfall)
        
        # Soil moisture adjustment
        if inputs.soil_moisture < 40:  # Critical threshold
            water_deficit *= 1.3  # Increase requirement
        elif inputs.soil_moisture > 70:  # Adequate moisture
            water_deficit *= 0.7  # Reduce requirement
            
        # Calculate irrigation timing
        if water_deficit > 0:
            days_until_irrigation = max(1, int(3 - (water_deficit / 5)))
            next_irrigation = datetime.now() + timedelta(days=days_until_irrigation)
        else:
            next_irrigation = datetime.now() + timedelta(days=7)  # Check weekly
            
        # Water stress risk assessment
        stress_risk = min(100, max(0, (50 - inputs.soil_moisture) * 2))
        
        return IrrigationRecommendation(
            water_needed=round(water_deficit, 1),
            next_irrigation_date=next_irrigation,
            frequency="every 3-4 days" if stress_risk > 50 else "weekly",
            irrigation_method="drip" if inputs.field_area < 2 else "sprinkler",
            soil_moisture_threshold=45.0,
            water_stress_risk=stress_risk,
            efficiency_tips=[
                "Irrigate during early morning (5-7 AM) to reduce evaporation",
                "Use mulching to retain soil moisture",
                "Monitor soil moisture with sensors for precision timing"
            ],
            cost_estimate=water_deficit * inputs.field_area * 0.05  # ₹0.05 per mm per hectare
        )
        
    async def recommend_fertilizer(self, inputs: PredictionInput) -> FertilizerRecommendation:
        """Generate AI-powered fertilizer recommendations"""
        
        # Get crop nutrient requirements
        nutrient_needs = self._get_crop_nutrient_requirements(inputs.crop_type, inputs.growth_stage)
        
        # Calculate deficits based on soil tests
        n_deficit = max(0, nutrient_needs["nitrogen"] - inputs.nitrogen)
        p_deficit = max(0, nutrient_needs["phosphorus"] - inputs.phosphorus) 
        k_deficit = max(0, nutrient_needs["potassium"] - inputs.potassium)
        
        # Adjust based on NDVI (vegetation vigor)
        if inputs.ndvi < 0.5:  # Low vigor, may need more nutrients
            n_deficit *= 1.2
            p_deficit *= 1.1
        elif inputs.ndvi > 0.7:  # High vigor, may need less
            n_deficit *= 0.8
            
        # Application timing based on growth stage
        application_timing = []
        if inputs.growth_stage.lower() in ["seedling", "tillering"]:
            application_timing.append({
                "stage": "base_application",
                "days_from_now": 0,
                "n_percent": 40, "p_percent": 100, "k_percent": 50,
                "notes": "Foundation nutrients for establishment"
            })
            application_timing.append({
                "stage": "first_top_dress",
                "days_from_now": 21,
                "n_percent": 40, "p_percent": 0, "k_percent": 30,
                "notes": "Support vegetative growth"
            })
            application_timing.append({
                "stage": "second_top_dress", 
                "days_from_now": 42,
                "n_percent": 20, "p_percent": 0, "k_percent": 20,
                "notes": "Pre-reproductive boost"
            })
            
        # Organic alternatives
        organic_alternatives = [
            "Vermicompost (2-3 tons/ha) for slow-release nitrogen",
            "Bone meal for phosphorus supplementation",
            "Wood ash for potassium (soil pH permitting)",
            "Neem cake for organic nitrogen with pest deterrent properties"
        ]
        
        # Cost analysis
        cost_analysis = {
            "chemical_fertilizer": n_deficit * 0.8 + p_deficit * 1.2 + k_deficit * 0.6,
            "organic_fertilizer": (n_deficit * 1.5 + p_deficit * 2.0 + k_deficit * 1.0) * 0.8,
            "mixed_approach": n_deficit * 1.0 + p_deficit * 1.5 + k_deficit * 0.8
        }
        
        return FertilizerRecommendation(
            nitrogen_needed=round(n_deficit, 1),
            phosphorus_needed=round(p_deficit, 1), 
            potassium_needed=round(k_deficit, 1),
            application_timing=application_timing,
            organic_alternatives=organic_alternatives,
            application_method="broadcast + incorporation" if inputs.field_area > 1 else "band_application",
            expected_response="15-25% yield increase with optimal application",
            cost_analysis=cost_analysis,
            environmental_impact="medium" if n_deficit > 50 else "low"
        )
        
    async def predict_risks(self, inputs: PredictionInput) -> List[RiskPrediction]:
        """Predict various agricultural risks"""
        
        risks = []
        
        # Disease risk prediction
        disease_risk = self._calculate_disease_risk(inputs)
        if disease_risk > 30:
            risks.append(RiskPrediction(
                risk_type="fungal_disease",
                risk_level=disease_risk,
                probability=disease_risk / 100,
                time_horizon=7,
                contributing_factors=[
                    f"High humidity ({inputs.humidity}%)",
                    f"Moderate temperature ({inputs.temperature}°C)",
                    "Dense canopy providing favorable microclimate"
                ],
                mitigation_strategies=[
                    "Apply preventive fungicide spray",
                    "Improve air circulation in crop canopy",
                    "Monitor weather conditions for spray timing"
                ],
                monitoring_recommendations=[
                    "Scout fields every 2-3 days",
                    "Focus on lower leaves and dense areas",
                    "Document disease hotspots for targeted treatment"
                ],
                economic_impact={"potential_loss": disease_risk * 100, "prevention_cost": 800}
            ))
            
        # Drought stress risk
        drought_risk = self._calculate_drought_risk(inputs)
        if drought_risk > 40:
            risks.append(RiskPrediction(
                risk_type="drought_stress",
                risk_level=drought_risk,
                probability=drought_risk / 100,
                time_horizon=14,
                contributing_factors=[
                    f"Low soil moisture ({inputs.soil_moisture}%)",
                    f"High temperature ({inputs.temperature}°C)",
                    f"Low rainfall ({inputs.rainfall}mm)"
                ],
                mitigation_strategies=[
                    "Increase irrigation frequency",
                    "Apply mulch to conserve soil moisture",
                    "Consider drought-tolerant varieties for future seasons"
                ],
                monitoring_recommendations=[
                    "Install soil moisture sensors",
                    "Monitor weather forecasts daily",
                    "Watch for early stress symptoms (leaf curling, wilting)"
                ],
                economic_impact={"potential_loss": drought_risk * 150, "mitigation_cost": 1200}
            ))
            
        # Pest risk prediction
        pest_risk = self._calculate_pest_risk(inputs)
        if pest_risk > 35:
            risks.append(RiskPrediction(
                risk_type="insect_pest",
                risk_level=pest_risk,
                probability=pest_risk / 100,
                time_horizon=10,
                contributing_factors=[
                    f"Favorable temperature ({inputs.temperature}°C) for pest reproduction",
                    f"High crop vigor (NDVI: {inputs.ndvi})",
                    "Peak pest activity season"
                ],
                mitigation_strategies=[
                    "Deploy pheromone traps for monitoring",
                    "Release beneficial insects if available",
                    "Consider targeted insecticide application"
                ],
                monitoring_recommendations=[
                    "Weekly pest scouting",
                    "Monitor trap catches",
                    "Check economic threshold levels"
                ],
                economic_impact={"potential_loss": pest_risk * 80, "control_cost": 600}
            ))
            
        return risks
        
    def _extract_yield_features(self, inputs: PredictionInput) -> np.ndarray:
        """Extract features for yield prediction model"""
        # In production, this would create feature vectors for ML models
        return np.array([
            inputs.temperature, inputs.humidity, inputs.rainfall,
            inputs.soil_ph, inputs.nitrogen, inputs.phosphorus, inputs.potassium,
            inputs.ndvi, inputs.evi, inputs.canopy_coverage,
            inputs.solar_radiation, inputs.wind_speed, inputs.organic_matter
        ])
        
    def _get_base_yield_by_crop(self, crop_type: str) -> float:
        """Get baseline yield expectations by crop type"""
        base_yields = {
            "rice": 4.5,      # tons/hectare
            "wheat": 3.2,
            "maize": 5.8,
            "cotton": 1.8,
            "sugarcane": 85.0,
            "soybean": 2.1,
            "tomato": 45.0,
            "potato": 25.0
        }
        return base_yields.get(crop_type.lower(), 3.0)
        
    def _calculate_weather_impact(self, inputs: PredictionInput) -> float:
        """Calculate weather impact factor on yield"""
        # Optimal ranges for key crops
        if inputs.crop_type.lower() == "rice":
            temp_factor = 1.0 if 25 <= inputs.temperature <= 32 else 0.8
            rain_factor = 1.0 if 100 <= inputs.rainfall <= 200 else 0.85
        else:  # Default for other crops
            temp_factor = 1.0 if 20 <= inputs.temperature <= 30 else 0.85
            rain_factor = 1.0 if 50 <= inputs.rainfall <= 150 else 0.9
            
        humidity_factor = 1.0 if 60 <= inputs.humidity <= 75 else 0.9
        
        return temp_factor * rain_factor * humidity_factor
        
    def _calculate_soil_impact(self, inputs: PredictionInput) -> float:
        """Calculate soil condition impact on yield"""
        ph_factor = 1.0 if 6.0 <= inputs.soil_ph <= 7.5 else 0.85
        
        # Nutrient adequacy (assuming optimal levels)
        n_factor = min(1.0, inputs.nitrogen / 120)  # 120 kg/ha as optimal
        p_factor = min(1.0, inputs.phosphorus / 40)  # 40 kg/ha as optimal  
        k_factor = min(1.0, inputs.potassium / 60)   # 60 kg/ha as optimal
        
        moisture_factor = 1.0 if 50 <= inputs.soil_moisture <= 70 else 0.9
        
        return ph_factor * n_factor * p_factor * k_factor * moisture_factor
        
    def _calculate_yield_confidence(self, inputs: PredictionInput) -> float:
        """Calculate prediction confidence based on data quality"""
        base_confidence = 70.0
        
        # Add confidence based on data completeness
        if inputs.ndvi > 0:
            base_confidence += 10
        if inputs.soil_ph > 0:
            base_confidence += 8
        if inputs.previous_yield:
            base_confidence += 12
            
        return min(95.0, base_confidence)
        
    def _get_confidence_level(self, score: float) -> ConfidenceLevel:
        """Convert confidence score to level"""
        if score >= 95:
            return ConfidenceLevel.VERY_HIGH
        elif score >= 80:
            return ConfidenceLevel.HIGH  
        elif score >= 60:
            return ConfidenceLevel.MEDIUM
        else:
            return ConfidenceLevel.LOW
            
    def _calculate_days_to_harvest(self, inputs: PredictionInput) -> int:
        """Calculate estimated days to harvest"""
        crop_duration = {
            "rice": 120, "wheat": 110, "maize": 90, "cotton": 180,
            "soybean": 100, "tomato": 80, "potato": 90
        }
        
        total_duration = crop_duration.get(inputs.crop_type.lower(), 100)
        days_since_planting = (datetime.now() - inputs.planting_date).days
        
        return max(0, total_duration - days_since_planting)
        
    def _get_crop_water_requirement(self, crop_type: str, growth_stage: str) -> float:
        """Get crop water requirements by type and stage"""
        # mm per day
        requirements = {
            "rice": {"seedling": 8, "tillering": 12, "flowering": 15, "maturity": 8},
            "wheat": {"seedling": 3, "tillering": 5, "flowering": 7, "maturity": 3},
            "maize": {"seedling": 4, "vegetative": 8, "flowering": 10, "maturity": 4}
        }
        
        crop_req = requirements.get(crop_type.lower(), {})
        return crop_req.get(growth_stage.lower(), 6)  # Default 6mm/day
        
    def _calculate_reference_evapotranspiration(self, inputs: PredictionInput) -> float:
        """Calculate reference ET using simplified Penman equation"""
        # Simplified calculation for demo
        return (inputs.temperature - 5) * 0.5 + inputs.wind_speed * 0.2
        
    def _get_crop_coefficient(self, crop_type: str, growth_stage: str) -> float:
        """Get crop coefficient for ET calculation"""
        coefficients = {
            "rice": {"seedling": 1.1, "tillering": 1.3, "flowering": 1.5, "maturity": 1.0},
            "wheat": {"seedling": 0.6, "tillering": 1.0, "flowering": 1.3, "maturity": 0.8}
        }
        
        crop_coeff = coefficients.get(crop_type.lower(), {})
        return crop_coeff.get(growth_stage.lower(), 1.0)
        
    def _get_crop_nutrient_requirements(self, crop_type: str, growth_stage: str) -> Dict[str, float]:
        """Get nutrient requirements by crop and stage"""
        # kg/hectare
        requirements = {
            "rice": {"nitrogen": 120, "phosphorus": 40, "potassium": 60},
            "wheat": {"nitrogen": 100, "phosphorus": 30, "potassium": 40},
            "maize": {"nitrogen": 150, "phosphorus": 50, "potassium": 80}
        }
        
        return requirements.get(crop_type.lower(), {"nitrogen": 100, "phosphorus": 35, "potassium": 50})
        
    def _calculate_disease_risk(self, inputs: PredictionInput) -> float:
        """Calculate disease risk score"""
        risk = 0
        
        # High humidity increases fungal disease risk
        if inputs.humidity > 75:
            risk += 30
        elif inputs.humidity > 65:
            risk += 15
            
        # Temperature in disease-favorable range
        if 25 <= inputs.temperature <= 30:
            risk += 25
            
        # High NDVI (dense canopy) can increase disease risk
        if inputs.ndvi > 0.7:
            risk += 20
            
        # Recent rainfall creates favorable conditions
        if inputs.rainfall > 10:
            risk += 25
            
        return min(100, risk)
        
    def _calculate_drought_risk(self, inputs: PredictionInput) -> float:
        """Calculate drought stress risk"""
        risk = 0
        
        # Low soil moisture
        if inputs.soil_moisture < 30:
            risk += 40
        elif inputs.soil_moisture < 50:
            risk += 20
            
        # High temperature
        if inputs.temperature > 35:
            risk += 30
        elif inputs.temperature > 32:
            risk += 15
            
        # Low rainfall
        if inputs.rainfall < 5:
            risk += 30
        elif inputs.rainfall < 15:
            risk += 15
            
        return min(100, risk)
        
    def _calculate_pest_risk(self, inputs: PredictionInput) -> float:
        """Calculate pest risk score"""
        risk = 0
        
        # Optimal temperature for pest reproduction
        if 28 <= inputs.temperature <= 35:
            risk += 25
            
        # Healthy crop attracts pests
        if inputs.ndvi > 0.6:
            risk += 20
            
        # Growth stage susceptibility
        if inputs.growth_stage.lower() in ["flowering", "fruiting"]:
            risk += 30
            
        # Wind can bring in pests
        if inputs.wind_speed > 10:
            risk += 15
            
        return min(100, risk)