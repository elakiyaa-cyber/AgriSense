"""
Enhanced database models for production AgriTech platform
Scalable architecture ready for weather APIs, satellite data, IoT sensors
"""
from sqlalchemy import Column, Integer, Float, String, DateTime, Boolean, JSON, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
from typing import Optional, Dict, Any

Base = declarative_base()

class Farmer(Base):
    __tablename__ = "farmers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone = Column(String(20))
    location = Column(String(200))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    farms = relationship("Farm", back_populates="farmer")

class Farm(Base):
    __tablename__ = "farms"
    
    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=False)
    name = Column(String(100), nullable=False)
    location = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    total_area = Column(Float)  # in hectares
    soil_type = Column(String(50))
    farm_type = Column(String(50))  # organic, conventional, mixed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    farmer = relationship("Farmer", back_populates="farms")
    fields = relationship("Field", back_populates="farm")
    weather_records = relationship("WeatherRecord", back_populates="farm")

class Field(Base):
    __tablename__ = "fields"
    
    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    name = Column(String(100), nullable=False)
    crop_type = Column(String(50), nullable=False)
    variety = Column(String(100))
    growth_stage = Column(String(50))
    planting_date = Column(DateTime)
    expected_harvest = Column(DateTime)
    area = Column(Float, nullable=False)  # in hectares
    boundary_coordinates = Column(JSON)  # GeoJSON polygon
    
    # Soil parameters
    soil_ph = Column(Float)
    nitrogen_level = Column(Float)
    phosphorus_level = Column(Float)
    potassium_level = Column(Float)
    organic_matter = Column(Float)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    farm = relationship("Farm", back_populates="fields")
    sensors = relationship("Sensor", back_populates="field")
    satellite_records = relationship("SatelliteRecord", back_populates="field")
    disease_scans = relationship("DiseaseScan", back_populates="field")
    predictions = relationship("Prediction", back_populates="field")

class Sensor(Base):
    __tablename__ = "sensors"
    
    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False)
    sensor_id = Column(String(50), unique=True, nullable=False)  # Device ID
    sensor_type = Column(String(50), nullable=False)  # soil_moisture, temperature, ph, etc
    latitude = Column(Float)
    longitude = Column(Float)
    installation_date = Column(DateTime, default=datetime.utcnow)
    last_seen = Column(DateTime)
    is_active = Column(Boolean, default=True)
    battery_level = Column(Float)
    
    # Relationships
    field = relationship("Field", back_populates="sensors")
    readings = relationship("SensorReading", back_populates="sensor")

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    sensor_id = Column(Integer, ForeignKey("sensors.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    value = Column(Float, nullable=False)
    unit = Column(String(20))  # celsius, percentage, pH, ppm
    quality_score = Column(Float)  # 0-100, data quality indicator
    
    # Relationships
    sensor = relationship("Sensor", back_populates="readings")

class WeatherRecord(Base):
    __tablename__ = "weather_records"
    
    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    source = Column(String(50))  # openweather, tomorrow_io, weatherapi
    
    # Current weather
    temperature = Column(Float)
    humidity = Column(Float)
    pressure = Column(Float)
    wind_speed = Column(Float)
    wind_direction = Column(Float)
    rainfall = Column(Float)  # mm in last hour
    uv_index = Column(Float)
    visibility = Column(Float)  # km
    cloud_cover = Column(Float)  # percentage
    
    # Forecast data (if this is a forecast record)
    is_forecast = Column(Boolean, default=False)
    forecast_hours_ahead = Column(Integer)
    
    # Raw API response for debugging
    raw_data = Column(JSON)
    
    # Relationships
    farm = relationship("Farm", back_populates="weather_records")

class SatelliteRecord(Base):
    __tablename__ = "satellite_records"
    
    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False)
    acquisition_date = Column(DateTime, nullable=False, index=True)
    satellite_source = Column(String(50))  # sentinel2, landsat8, planet
    cloud_cover = Column(Float)
    resolution = Column(Float)  # meters per pixel
    
    # Vegetation indices
    ndvi_mean = Column(Float)
    ndvi_min = Column(Float)
    ndvi_max = Column(Float)
    ndvi_std = Column(Float)
    
    # Other indices
    evi_mean = Column(Float)  # Enhanced Vegetation Index
    savi_mean = Column(Float)  # Soil Adjusted Vegetation Index
    
    # Soil moisture (if available)
    soil_moisture = Column(Float)
    
    # File paths for stored imagery
    true_color_path = Column(String(500))
    ndvi_path = Column(String(500))
    false_color_path = Column(String(500))
    
    # Raw metadata
    metadata = Column(JSON)
    
    # Relationships
    field = relationship("Field", back_populates="satellite_records")

class DiseaseScan(Base):
    __tablename__ = "disease_scans"
    
    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    image_path = Column(String(500), nullable=False)
    
    # AI Detection Results
    disease_detected = Column(String(100))
    confidence_score = Column(Float)
    severity_level = Column(String(20))  # low, moderate, high, severe
    affected_area_percentage = Column(Float)
    
    # Treatment recommendations
    organic_treatment = Column(Text)
    chemical_treatment = Column(Text)
    prevention_tips = Column(Text)
    
    # GPS location where scan was taken
    latitude = Column(Float)
    longitude = Column(Float)
    
    # Model metadata
    model_version = Column(String(20))
    processing_time = Column(Float)  # seconds
    
    # Relationships
    field = relationship("Field", back_populates="disease_scans")

class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False)
    prediction_date = Column(DateTime, default=datetime.utcnow, index=True)
    target_date = Column(DateTime, nullable=False, index=True)  # what date this prediction is for
    
    # Prediction types
    prediction_type = Column(String(50), nullable=False)  # yield, irrigation, fertilizer, disease_risk
    
    # Risk predictions (0-100)
    drought_risk = Column(Float)
    flood_risk = Column(Float)
    pest_risk = Column(Float)
    disease_risk = Column(Float)
    overall_risk = Column(Float)
    
    # Yield prediction
    predicted_yield = Column(Float)  # tons per hectare
    yield_confidence = Column(Float)
    
    # Irrigation recommendations
    irrigation_needed = Column(Boolean)
    water_requirement = Column(Float)  # liters per hectare
    next_irrigation_date = Column(DateTime)
    
    # Fertilizer recommendations
    nitrogen_needed = Column(Float)  # kg per hectare
    phosphorus_needed = Column(Float)
    potassium_needed = Column(Float)
    organic_fertilizer = Column(String(200))
    
    # Model metadata
    model_version = Column(String(20))
    confidence_score = Column(Float)
    input_features = Column(JSON)
    feature_importance = Column(JSON)
    
    # Relationships
    field = relationship("Field", back_populates="predictions")

class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=False)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    
    # Alert details
    alert_type = Column(String(50), nullable=False)  # weather, disease, pest, irrigation, harvest
    severity = Column(String(20), nullable=False)  # info, warning, critical, urgent
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    
    # Status
    is_read = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    resolved_at = Column(DateTime)
    
    # Timing
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    expires_at = Column(DateTime)  # auto-expire old alerts
    
    # Action tracking
    action_required = Column(Boolean, default=False)
    action_taken = Column(Boolean, default=False)
    action_notes = Column(Text)

class TaskSchedule(Base):
    __tablename__ = "task_schedules"
    
    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False)
    
    # Task details
    task_type = Column(String(50), nullable=False)  # irrigation, fertilizer, pesticide, harvest
    title = Column(String(200), nullable=False)
    description = Column(Text)
    
    # Scheduling
    scheduled_date = Column(DateTime, nullable=False, index=True)
    estimated_duration = Column(Integer)  # hours
    priority = Column(String(20), default="medium")  # low, medium, high, urgent
    
    # Status tracking
    status = Column(String(20), default="scheduled")  # scheduled, in_progress, completed, cancelled
    completed_at = Column(DateTime)
    notes = Column(Text)
    
    # Cost estimation
    estimated_cost = Column(Float)
    actual_cost = Column(Float)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class MarketPrice(Base):
    __tablename__ = "market_prices"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_type = Column(String(50), nullable=False, index=True)
    variety = Column(String(100))
    market_location = Column(String(200), nullable=False)
    date = Column(DateTime, nullable=False, index=True)
    
    # Pricing (per quintal)
    min_price = Column(Float, nullable=False)
    max_price = Column(Float, nullable=False)
    modal_price = Column(Float, nullable=False)  # most common price
    
    # Market metadata
    arrivals = Column(Float)  # quantity arrived in market (tonnes)
    quality_grade = Column(String(20))  # A, B, C grade
    source = Column(String(50))  # api source, manual entry
    
    created_at = Column(DateTime, default=datetime.utcnow)