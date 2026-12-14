# AgriSense Risk Intelligence Platform

> AI-Based Agricultural Risk Prediction · Hack Odyssey 4.0 · PRB-SDG2-04 · UN SDG 2: Zero Hunger

A premium full-stack AgriTech platform that predicts drought, flood, pest, disease, weather, and market risks for Indian farmers using a 10-stage ML pipeline.

---

## Quick Start

### Frontend (React + Vite)
```bash
cd agrisense
npm install
npm run dev
# → http://localhost:5173
```

### Backend (FastAPI)
```bash
cd agrisense/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# → API docs: http://localhost:8000/docs
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, CSS Variables |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Routing | React Router DOM v6 |
| Backend | FastAPI, Python 3.11+ |
| ML Models | scikit-learn, XGBoost (placeholders) |
| Fonts | Manrope (headings), Inter (body) |

---

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Landing | Hero, features, stats, testimonials |
| `/dashboard` | Dashboard | Live risk scores, charts, timeline, sensors, India map |
| `/farms` | My Farms | Farm registry, risk cards |
| `/prediction` | AI Prediction | 6-model ML pipeline, XAI, recommendations |
| `/satellite` | Satellite Intel | NDVI/NDWI/Moisture layer visualization |
| `/disease` | Disease Detection | CNN leaf image upload + analysis |
| `/weather` | Weather | 7-day forecast, hourly charts, advisories |
| `/market` | Market Intel | Crop price trends, sell recommendations |
| `/alerts` | Alerts | Push/SMS/WhatsApp notification feed |
| `/assistant` | AgroBot | Multilingual AI chat (EN/Tamil/Hindi) |
| `/ml-monitor` | ML Monitor | Model registry, pipeline telemetry, datasets |

---

## ML Pipeline (10 Stages)

```
Stage 1  → Data Collection (Farm + Weather + Satellite)
Stage 2  → Data Preprocessing (missing values, normalization)
Stage 3  → Feature Engineering (25+ derived features)
Stage 4  → Model Inference (6 independent models)
           - Drought: Random Forest
           - Flood: XGBoost
           - Pest: Random Forest
           - Disease: CNN (placeholder)
           - Weather: Ensemble
           - Market: ARIMA (placeholder)
Stage 5  → Risk Fusion Engine (weighted ensemble)
Stage 6  → Explainable AI (SHAP-style feature importance)
Stage 7  → Smart Recommendation Engine
Stage 8  → Confidence Scoring
Stage 9  → 7-Day Timeline Forecast
Stage 10 → Model Monitoring & Metrics
```

---

## API Endpoints

```
POST /predict-risk       Full ML pipeline
POST /predict-drought    Drought model only
POST /predict-flood      Flood model only
POST /predict-pest       Pest model only
POST /predict-disease    Disease model only
GET  /timeline           7-day risk forecast
GET  /weather            Weather forecast
GET  /market             Crop prices
GET  /satellite          NDVI/satellite data
POST /register-farm      Farm registration
POST /detect-disease     CNN disease detection
```

---

## Color System

```
--green-primary:    #2E7D32   (Forest green — primary actions)
--green-secondary:  #4CAF50   (Emerald — accents, live indicators)
--green-light:      #E8F5E9   (Light green — backgrounds, badges)
--text-dark:        #1F2937   (Headings, primary text)
--text-mid:         #374151   (Body text)
--text-light:       #6B7280   (Labels, secondary text)
--accent:           #F59E0B   (Warnings, highlights)
--bg:               #FAFAF7   (Page background — earthy off-white)
--bg-card:          #FFFFFF   (Card backgrounds)
--border:           #E5E7EB   (Dividers, card borders)
```

Dark mode uses earthy dark tones (`--bg: #111714`) instead of pure black.

---

## Deployment

### Vercel (Frontend)
```bash
npm run build
npx vercel --prod
```

### Render (Backend)
```bash
# In Render dashboard:
# Build Command: pip install -r requirements.txt
# Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## Demo Mode

Toggle **Demo** in the navbar to enable:
- Simulated live ML pipeline updates every 45 seconds
- Realistic mock sensor readings
- Pre-populated farm data (Salem, Coimbatore, Erode, Madurai, Thanjavur)
- All features work fully offline — no internet needed for judges

---

## Hackathon Info

- **Event:** Hack Odyssey 4.0
- **Problem:** PRB-SDG2-04 — AI-Based Agricultural Risk Prediction Platform
- **SDG:** UN Sustainable Development Goal 2: Zero Hunger
- **Team:** AgriSense · Tamil Nadu, India
