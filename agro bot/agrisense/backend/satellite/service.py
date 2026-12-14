"""
Satellite Intelligence Service
Integrates with Sentinel-2, Landsat, and other satellite data sources
Provides NDVI, crop health analysis, and agricultural insights
"""
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass
from enum import Enum
import json

class SatelliteSource(str, Enum):
    SENTINEL2 = "sentinel2"
    LANDSAT8 = "landsat8" 
    PLANET = "planet"
    MAPBOX = "mapbox"

class CropHealthLevel(str, Enum):
    EXCELLENT = "excellent"
    GOOD = "good"
    MODERATE = "moderate"
    POOR = "poor"
    STRESSED = "stressed"

@dataclass
class VegetationIndex:
    ndvi: float  # Normalized Difference Vegetation Index (-1 to 1)
    evi: float   # Enhanced Vegetation Index
    savi: float  # Soil Adjusted Vegetation Index
    msavi: float # Modified Soil Adjusted Vegetation Index
    timestamp: datetime

@dataclass
class CropHealthAnalysis:
    health_level: CropHealthLevel
    health_score: float  # 0-100
    vigor_index: float
    stress_indicators: List[str]
    growth_rate: float  # percentage change from previous
    canopy_coverage: float  # percentage
    biomass_estimate: float
    confidence: float

@dataclass
class SatelliteLayer:
    layer_id: str
    name: str
    description: str
    image_url: str
    data_type: str  # ndvi, true_color, false_color, moisture
    acquisition_date: datetime
    cloud_coverage: float
    resolution: float  # meters per pixel

@dataclass
class FieldBoundary:
    coordinates: List[Tuple[float, float]]  # lat, lon pairs
    area_hectares: float
    perimeter_meters: float
    centroid: Tuple[float, float]

@dataclass
class ZoneAnalysis:
    zone_id: str
    zone_type: str  # high_vigor, moderate_vigor, stress, water_logged
    area_percentage: float
    avg_ndvi: float
    recommendations: List[str]
    coordinates: List[Tuple[float, float]]

class SatelliteService:
    def __init__(self):
        self.sentinel_endpoint = "https://services.sentinel-hub.com/api/v1/"
        self.mapbox_token = "demo_token"  # Replace with actual token
        
    async def get_latest_imagery(
        self,
        latitude: float,
        longitude: float,
        field_boundary: Optional[List[Tuple[float, float]]] = None,
        source: SatelliteSource = SatelliteSource.SENTINEL2
    ) -> List[SatelliteLayer]:
        """Get latest satellite imagery layers for a field"""
        
        # In production, this would query actual satellite APIs
        # For demo, return simulated layers with realistic data
        
        base_date = datetime.now() - timedelta(days=3)  # Latest clear image from 3 days ago
        
        layers = [
            SatelliteLayer(
                layer_id="true_color_latest",
                name="True Color",
                description="Natural color composite (RGB)",
                image_url=self._generate_mapbox_url(latitude, longitude, "satellite"),
                data_type="true_color",
                acquisition_date=base_date,
                cloud_coverage=5.2,
                resolution=10.0
            ),
            SatelliteLayer(
                layer_id="ndvi_latest", 
                name="NDVI Vegetation",
                description="Normalized Difference Vegetation Index",
                image_url=self._generate_mapbox_url(latitude, longitude, "ndvi"),
                data_type="ndvi",
                acquisition_date=base_date,
                cloud_coverage=5.2,
                resolution=10.0
            ),
            SatelliteLayer(
                layer_id="false_color_latest",
                name="False Color IR",
                description="Near-infrared composite for vegetation analysis", 
                image_url=self._generate_mapbox_url(latitude, longitude, "false_color"),
                data_type="false_color",
                acquisition_date=base_date,
                cloud_coverage=5.2,
                resolution=10.0
            ),
            SatelliteLayer(
                layer_id="moisture_latest",
                name="Soil Moisture",
                description="Moisture content analysis",
                image_url=self._generate_mapbox_url(latitude, longitude, "moisture"), 
                data_type="moisture",
                acquisition_date=base_date,
                cloud_coverage=5.2,
                resolution=20.0
            ),
            SatelliteLayer(
                layer_id="terrain_latest",
                name="Terrain",
                description="Digital elevation model",
                image_url=self._generate_mapbox_url(latitude, longitude, "terrain"),
                data_type="terrain", 
                acquisition_date=base_date,
                cloud_coverage=0.0,
                resolution=30.0
            )
        ]
        
        return layers
        
    async def analyze_crop_health(
        self,
        latitude: float,
        longitude: float,
        field_boundary: Optional[List[Tuple[float, float]]] = None,
        crop_type: str = "rice"
    ) -> CropHealthAnalysis:
        """Analyze crop health from satellite imagery"""
        
        # Get vegetation indices
        indices = await self.get_vegetation_indices(latitude, longitude, field_boundary)
        
        # Simulate health analysis based on NDVI
        ndvi = indices.ndvi
        
        # Determine health level
        if ndvi > 0.7:
            health_level = CropHealthLevel.EXCELLENT
            health_score = 85 + (ndvi - 0.7) * 50
        elif ndvi > 0.5:
            health_level = CropHealthLevel.GOOD
            health_score = 70 + (ndvi - 0.5) * 75
        elif ndvi > 0.3:
            health_level = CropHealthLevel.MODERATE
            health_score = 50 + (ndvi - 0.3) * 100
        elif ndvi > 0.1:
            health_level = CropHealthLevel.POOR
            health_score = 25 + (ndvi - 0.1) * 125
        else:
            health_level = CropHealthLevel.STRESSED
            health_score = ndvi * 250
            
        # Generate stress indicators
        stress_indicators = []
        if ndvi < 0.4:
            stress_indicators.append("Low vegetation vigor detected")
        if indices.evi < 0.3:
            stress_indicators.append("Possible nutrient deficiency")
        if indices.savi < 0.25:
            stress_indicators.append("Soil background interference")
            
        # Simulate growth rate (would be calculated from time series)
        growth_rate = 2.5 if ndvi > 0.5 else -1.2 if ndvi < 0.3 else 0.8
        
        return CropHealthAnalysis(
            health_level=health_level,
            health_score=min(100, max(0, health_score)),
            vigor_index=ndvi * 100,
            stress_indicators=stress_indicators,
            growth_rate=growth_rate,
            canopy_coverage=min(95, ndvi * 120),
            biomass_estimate=ndvi * 8.5,  # tons per hectare estimate
            confidence=0.82
        )
        
    async def get_vegetation_indices(
        self,
        latitude: float,
        longitude: float,
        field_boundary: Optional[List[Tuple[float, float]]] = None
    ) -> VegetationIndex:
        """Calculate vegetation indices for a field"""
        
        # In production, this would process actual satellite imagery
        # For demo, simulate realistic values based on location and season
        
        # Simulate NDVI based on latitude (tropical regions higher)
        base_ndvi = 0.45 + (abs(latitude) / 90) * 0.3
        
        # Add seasonal variation (northern hemisphere)
        month = datetime.now().month
        if latitude > 0:  # Northern hemisphere
            seasonal_factor = 0.2 * np.cos(2 * np.pi * (month - 6) / 12)
        else:  # Southern hemisphere  
            seasonal_factor = 0.2 * np.cos(2 * np.pi * (month - 12) / 12)
            
        ndvi = base_ndvi + seasonal_factor + np.random.normal(0, 0.05)
        ndvi = max(-1, min(1, ndvi))  # Clamp to valid range
        
        # Calculate other indices based on NDVI
        evi = ndvi * 0.8 + 0.1  # EVI typically lower than NDVI
        savi = ndvi * 0.9  # SAVI accounts for soil background
        msavi = ndvi * 0.85 + 0.05  # Modified SAVI
        
        return VegetationIndex(
            ndvi=round(ndvi, 3),
            evi=round(evi, 3),
            savi=round(savi, 3),
            msavi=round(msavi, 3),
            timestamp=datetime.now()
        )
        
    async def analyze_field_zones(
        self,
        field_boundary: List[Tuple[float, float]],
        crop_type: str = "rice"
    ) -> List[ZoneAnalysis]:
        """Analyze different management zones within a field"""
        
        # Simulate zone analysis
        zones = []
        
        # High vigor zone
        zones.append(ZoneAnalysis(
            zone_id="zone_1",
            zone_type="high_vigor",
            area_percentage=35.8,
            avg_ndvi=0.72,
            recommendations=[
                "Maintain current management practices",
                "Consider reducing nitrogen application",
                "Monitor for pest activity due to lush growth"
            ],
            coordinates=field_boundary[:len(field_boundary)//3]  # Simulate zone boundary
        ))
        
        # Moderate vigor zone
        zones.append(ZoneAnalysis(
            zone_id="zone_2", 
            zone_type="moderate_vigor",
            area_percentage=48.5,
            avg_ndvi=0.55,
            recommendations=[
                "Standard fertilizer application",
                "Continue regular irrigation schedule",
                "Monitor soil moisture levels"
            ],
            coordinates=field_boundary[len(field_boundary)//3:2*len(field_boundary)//3]
        ))
        
        # Stress zone
        zones.append(ZoneAnalysis(
            zone_id="zone_3",
            zone_type="stress",
            area_percentage=15.7,
            avg_ndvi=0.32,
            recommendations=[
                "Increase irrigation frequency",
                "Apply additional nitrogen fertilizer",
                "Check for pest/disease issues",
                "Test soil pH and nutrient levels"
            ],
            coordinates=field_boundary[2*len(field_boundary)//3:]
        ))
        
        return zones
        
    async def get_historical_ndvi_trend(
        self,
        latitude: float,
        longitude: float,
        days_back: int = 90
    ) -> List[Dict[str, Any]]:
        """Get historical NDVI trend for time series analysis"""
        
        trend_data = []
        end_date = datetime.now()
        
        # Simulate historical data points every 5 days
        for i in range(0, days_back, 5):
            date = end_date - timedelta(days=i)
            
            # Simulate seasonal growth curve
            day_of_year = date.timetuple().tm_yday
            seasonal_ndvi = 0.4 + 0.3 * np.sin(2 * np.pi * (day_of_year - 60) / 365)
            
            # Add some noise and growth trend
            ndvi = seasonal_ndvi + np.random.normal(0, 0.03)
            ndvi = max(0, min(1, ndvi))
            
            trend_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "ndvi": round(ndvi, 3),
                "evi": round(ndvi * 0.8, 3),
                "cloud_cover": np.random.randint(0, 30),
                "data_quality": "good" if np.random.random() > 0.1 else "fair"
            })
            
        return list(reversed(trend_data))  # Return chronological order
        
    async def detect_field_boundary(
        self,
        latitude: float,
        longitude: float,
        approximate_area: float  # hectares
    ) -> FieldBoundary:
        """Automatically detect field boundaries from satellite imagery"""
        
        # In production, this would use ML models to detect field edges
        # For demo, create a rectangular boundary around the center point
        
        # Rough conversion: 1 hectare ≈ 100m x 100m
        side_length_km = np.sqrt(approximate_area) / 10  # Convert to km
        
        # Create rectangle around center point
        lat_offset = side_length_km / 111  # 1 degree lat ≈ 111 km
        lon_offset = side_length_km / (111 * np.cos(np.radians(latitude)))
        
        coordinates = [
            (latitude - lat_offset/2, longitude - lon_offset/2),  # SW
            (latitude - lat_offset/2, longitude + lon_offset/2),  # SE
            (latitude + lat_offset/2, longitude + lon_offset/2),  # NE
            (latitude + lat_offset/2, longitude - lon_offset/2),  # NW
            (latitude - lat_offset/2, longitude - lon_offset/2)   # Close polygon
        ]
        
        return FieldBoundary(
            coordinates=coordinates,
            area_hectares=approximate_area,
            perimeter_meters=4 * side_length_km * 1000,  # Rectangle perimeter
            centroid=(latitude, longitude)
        )
        
    def _generate_mapbox_url(
        self,
        latitude: float,
        longitude: float,
        style: str,
        zoom: int = 16,
        width: int = 512,
        height: int = 512
    ) -> str:
        """Generate Mapbox static API URL for satellite imagery"""
        
        # Mapbox style mappings for different layer types
        style_map = {
            "satellite": "mapbox/satellite-v9",
            "ndvi": "mapbox/satellite-v9",  # Would be custom NDVI style
            "false_color": "mapbox/satellite-v9",
            "moisture": "mapbox/satellite-v9", 
            "terrain": "mapbox/satellite-v9"
        }
        
        mapbox_style = style_map.get(style, "mapbox/satellite-v9")
        
        return (f"https://api.mapbox.com/styles/v1/{mapbox_style}/static/"
                f"{longitude},{latitude},{zoom}/{width}x{height}"
                f"?access_token={self.mapbox_token}")
        
    async def get_field_statistics(
        self,
        field_boundary: List[Tuple[float, float]]
    ) -> Dict[str, Any]:
        """Calculate comprehensive field statistics"""
        
        # Calculate field area (simplified polygon area calculation)
        def polygon_area(coords):
            n = len(coords)
            area = 0.0
            for i in range(n):
                j = (i + 1) % n
                area += coords[i][0] * coords[j][1]
                area -= coords[j][0] * coords[i][1]
            return abs(area) / 2.0
            
        area_deg_sq = polygon_area(field_boundary)
        area_hectares = area_deg_sq * 111 * 111 / 10000  # Rough conversion
        
        # Get vegetation analysis
        centroid_lat = sum(coord[0] for coord in field_boundary) / len(field_boundary)
        centroid_lon = sum(coord[1] for coord in field_boundary) / len(field_boundary)
        
        indices = await self.get_vegetation_indices(centroid_lat, centroid_lon)
        health = await self.analyze_crop_health(centroid_lat, centroid_lon, field_boundary)
        
        return {
            "area_hectares": round(area_hectares, 2),
            "perimeter_km": round(len(field_boundary) * 0.1, 2),  # Simplified
            "centroid": {"lat": centroid_lat, "lon": centroid_lon},
            "vegetation_indices": {
                "ndvi": indices.ndvi,
                "evi": indices.evi,
                "savi": indices.savi,
                "msavi": indices.msavi
            },
            "crop_health": {
                "score": health.health_score,
                "level": health.health_level,
                "vigor_index": health.vigor_index,
                "canopy_coverage": health.canopy_coverage,
                "biomass_estimate": health.biomass_estimate
            },
            "last_updated": datetime.now().isoformat()
        }