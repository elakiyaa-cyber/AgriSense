# AgriSense Datasets

## Structure
```
datasets/
  weather/       # IMD / OpenWeather historical data (CSV)
  satellite/     # Sentinel-2 NDVI/NDWI time-series (GeoTIFF)
  pests/         # ICAR pest incidence records
  diseases/      # PlantVillage + ICAR disease library
  market/        # AGMARKNET / eNAM price history
  crop_calendar/ # TNAU crop calendar (sowing/harvest windows)
```

## Data Sources
- Weather: IMD, OpenWeather API
- Satellite: Google Earth Engine, ISRO Bhuvan, ESA Sentinel Hub
- Pests: ICAR, State Agriculture Departments
- Diseases: PlantVillage (54,000+ leaf images), ICAR Pathology Division
- Market: AGMARKNET, eNAM, State APMC records
- Crop calendar: TNAU, ICAR Crop Production Guide

## Replacing Mock Data
1. Download real datasets from above sources
2. Place CSVs in the respective subdirectory
3. Update `preprocessing/feature_engineering.py` to load from files
4. Retrain models using `scripts/train_models.py` (coming soon)
