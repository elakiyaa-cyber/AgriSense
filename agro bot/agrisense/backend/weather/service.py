"""
Weather Intelligence Service
Integrates with multiple weather APIs: OpenWeather, Tomorrow.io, WeatherAPI
Provides unified weather data with agricultural insights
"""
import httpx
import asyncio
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union
from dataclasses import dataclass
import os
from enum import Enum

class WeatherSource(str, Enum):
    OPENWEATHER = "openweather"
    TOMORROW_IO = "tomorrow_io"
    WEATHER_API = "weatherapi"

@dataclass
class WeatherAlert:
    type: str  # heavy_rain, heatwave, frost, high_wind
    severity: str  # info, warning, critical
    title: str
    description: str
    start_time: datetime
    end_time: Optional[datetime]
    color: str  # for UI styling

@dataclass
class CurrentWeather:
    temperature: float
    humidity: float
    pressure: float
    wind_speed: float
    wind_direction: float
    rainfall: float  # mm in last hour
    uv_index: float
    visibility: float
    cloud_cover: float
    condition: str
    icon: str
    timestamp: datetime

@dataclass
class HourlyForecast:
    time: datetime
    temperature: float
    humidity: float
    rainfall: float
    wind_speed: float
    condition: str
    icon: str

@dataclass
class DailyForecast:
    date: datetime
    temp_min: float
    temp_max: float
    humidity: float
    rainfall: float
    wind_speed: float
    condition: str
    icon: str
    sunrise: datetime
    sunset: datetime

@dataclass
class AgriculturalInsight:
    type: str  # irrigation, disease_risk, pest_risk, harvest_timing
    message: str
    confidence: float
    priority: str  # low, medium, high
    action_required: bool
    recommended_action: str

class WeatherService:
    def __init__(self):
        self.openweather_key = os.getenv("OPENWEATHER_API_KEY", "demo_key")
        self.tomorrow_key = os.getenv("TOMORROW_IO_API_KEY", "demo_key")
        self.weatherapi_key = os.getenv("WEATHERAPI_KEY", "demo_key")
        
    async def get_current_weather(
        self, 
        latitude: float, 
        longitude: float,
        source: WeatherSource = WeatherSource.OPENWEATHER
    ) -> CurrentWeather:
        """Get current weather conditions"""
        if source == WeatherSource.OPENWEATHER:
            return await self._get_openweather_current(latitude, longitude)
        elif source == WeatherSource.TOMORROW_IO:
            return await self._get_tomorrow_current(latitude, longitude)
        elif source == WeatherSource.WEATHER_API:
            return await self._get_weatherapi_current(latitude, longitude)
        
    async def get_hourly_forecast(
        self,
        latitude: float,
        longitude: float,
        hours: int = 24,
        source: WeatherSource = WeatherSource.OPENWEATHER
    ) -> List[HourlyForecast]:
        """Get hourly weather forecast"""
        if source == WeatherSource.OPENWEATHER:
            return await self._get_openweather_hourly(latitude, longitude, hours)
        elif source == WeatherSource.TOMORROW_IO:
            return await self._get_tomorrow_hourly(latitude, longitude, hours)
        elif source == WeatherSource.WEATHER_API:
            return await self._get_weatherapi_hourly(latitude, longitude, hours)
        
    async def get_daily_forecast(
        self,
        latitude: float,
        longitude: float,
        days: int = 7,
        source: WeatherSource = WeatherSource.OPENWEATHER
    ) -> List[DailyForecast]:
        """Get daily weather forecast"""
        if source == WeatherSource.OPENWEATHER:
            return await self._get_openweather_daily(latitude, longitude, days)
        elif source == WeatherSource.TOMORROW_IO:
            return await self._get_tomorrow_daily(latitude, longitude, days)
        elif source == WeatherSource.WEATHER_API:
            return await self._get_weatherapi_daily(latitude, longitude, days)
    
    async def get_weather_alerts(
        self,
        latitude: float,
        longitude: float
    ) -> List[WeatherAlert]:
        """Get weather alerts and warnings"""
        # In production, this would query multiple sources and aggregate
        # For now, return demo agricultural alerts
        alerts = []
        
        # Simulate alerts based on weather conditions
        current = await self.get_current_weather(latitude, longitude)
        
        if current.humidity > 70:
            alerts.append(WeatherAlert(
                type="high_humidity",
                severity="warning",
                title="High Humidity Alert",
                description=f"Humidity at {current.humidity}% increases blast disease risk in rice crops. Consider preventive fungicide application.",
                start_time=datetime.now(),
                end_time=datetime.now() + timedelta(days=2),
                color="#2563EB"
            ))
            
        if current.temperature > 35:
            alerts.append(WeatherAlert(
                type="heat_stress",
                severity="warning", 
                title="Heat Stress Warning",
                description=f"Temperature {current.temperature}°C may cause heat stress. Increase irrigation frequency and provide shade if possible.",
                start_time=datetime.now(),
                end_time=datetime.now() + timedelta(hours=8),
                color="#DC2626"
            ))
            
        return alerts
        
    async def get_agricultural_insights(
        self,
        latitude: float,
        longitude: float,
        crop_type: str,
        growth_stage: str
    ) -> List[AgriculturalInsight]:
        """Generate AI-powered agricultural insights from weather data"""
        current = await self.get_current_weather(latitude, longitude)
        forecast = await self.get_daily_forecast(latitude, longitude, days=7)
        
        insights = []
        
        # Irrigation insights
        if current.humidity < 50 and current.temperature > 30:
            insights.append(AgriculturalInsight(
                type="irrigation",
                message="Low humidity and high temperature detected. Increase irrigation frequency to prevent water stress.",
                confidence=0.85,
                priority="high",
                action_required=True,
                recommended_action="Apply 25mm irrigation within 24 hours"
            ))
            
        # Disease risk insights
        if current.humidity > 75 and current.temperature > 25:
            if crop_type.lower() in ['rice', 'wheat']:
                insights.append(AgriculturalInsight(
                    type="disease_risk",
                    message="High humidity and temperature create favorable conditions for fungal diseases.",
                    confidence=0.78,
                    priority="medium",
                    action_required=True,
                    recommended_action="Apply preventive fungicide spray"
                ))
        
        # Pest risk insights  
        if len(forecast) > 3:
            avg_temp = sum(day.temp_max for day in forecast[:3]) / 3
            if avg_temp > 32 and crop_type.lower() in ['cotton', 'rice']:
                insights.append(AgriculturalInsight(
                    type="pest_risk",
                    message="Sustained high temperatures favor pest multiplication. Monitor for increased pest activity.",
                    confidence=0.72,
                    priority="medium", 
                    action_required=False,
                    recommended_action="Increase pest monitoring frequency"
                ))
                
        # Harvest timing insights
        if growth_stage.lower() in ['maturity', 'harvesting']:
            rain_forecast = sum(day.rainfall for day in forecast[:3])
            if rain_forecast > 20:
                insights.append(AgriculturalInsight(
                    type="harvest_timing",
                    message="Heavy rainfall expected in next 3 days. Consider advancing harvest schedule to prevent quality loss.",
                    confidence=0.88,
                    priority="high",
                    action_required=True,
                    recommended_action="Complete harvest before rainfall"
                ))
                
        return insights
        
    # OpenWeather API implementation
    async def _get_openweather_current(self, lat: float, lon: float) -> CurrentWeather:
        """Get current weather from OpenWeather API"""
        # In production, this would make real API calls
        # For demo, return simulated data
        return CurrentWeather(
            temperature=32.5,
            humidity=68,
            pressure=1012,
            wind_speed=12,
            wind_direction=225,
            rainfall=0.0,
            uv_index=7.2,
            visibility=10.0,
            cloud_cover=45,
            condition="Partly Cloudy",
            icon="partly-cloudy",
            timestamp=datetime.now()
        )
        
    async def _get_openweather_hourly(self, lat: float, lon: float, hours: int) -> List[HourlyForecast]:
        """Get hourly forecast from OpenWeather API"""
        forecasts = []
        base_time = datetime.now()
        
        for i in range(hours):
            forecasts.append(HourlyForecast(
                time=base_time + timedelta(hours=i),
                temperature=32.5 + (i % 8) - 4,  # Simulate daily cycle
                humidity=68 + (i % 6),
                rainfall=2.0 if i > 12 and i < 18 else 0.0,  # Rain in afternoon
                wind_speed=12 + (i % 4),
                condition="Partly Cloudy",
                icon="partly-cloudy"
            ))
            
        return forecasts
        
    async def _get_openweather_daily(self, lat: float, lon: float, days: int) -> List[DailyForecast]:
        """Get daily forecast from OpenWeather API"""
        forecasts = []
        base_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        
        for i in range(days):
            date = base_date + timedelta(days=i)
            forecasts.append(DailyForecast(
                date=date,
                temp_min=24 + (i % 3),
                temp_max=35 + (i % 4),
                humidity=65 + (i % 10),
                rainfall=8.0 if i % 3 == 0 else 0.0,  # Rain every 3 days
                wind_speed=15 + (i % 5),
                condition="Partly Cloudy" if i % 2 == 0 else "Sunny",
                icon="partly-cloudy" if i % 2 == 0 else "sunny",
                sunrise=datetime.combine(date.date(), datetime.strptime("06:30", "%H:%M").time()),
                sunset=datetime.combine(date.date(), datetime.strptime("18:45", "%H:%M").time())
            ))
            
        return forecasts
    
    # Tomorrow.io API implementation (similar pattern)
    async def _get_tomorrow_current(self, lat: float, lon: float) -> CurrentWeather:
        # Implementation for Tomorrow.io API
        return await self._get_openweather_current(lat, lon)  # Demo fallback
        
    async def _get_tomorrow_hourly(self, lat: float, lon: float, hours: int) -> List[HourlyForecast]:
        return await self._get_openweather_hourly(lat, lon, hours)  # Demo fallback
        
    async def _get_tomorrow_daily(self, lat: float, lon: float, days: int) -> List[DailyForecast]:
        return await self._get_openweather_daily(lat, lon, days)  # Demo fallback
    
    # WeatherAPI implementation (similar pattern) 
    async def _get_weatherapi_current(self, lat: float, lon: float) -> CurrentWeather:
        return await self._get_openweather_current(lat, lon)  # Demo fallback
        
    async def _get_weatherapi_hourly(self, lat: float, lon: float, hours: int) -> List[HourlyForecast]:
        return await self._get_openweather_hourly(lat, lon, hours)  # Demo fallback
        
    async def _get_weatherapi_daily(self, lat: float, lon: float, days: int) -> List[DailyForecast]:
        return await self._get_openweather_daily(lat, lon, days)  # Demo fallback