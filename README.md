# UrbanFlow AI — Smart City Traffic & Mobility Intelligence

A full-stack academic demonstration project with a FastAPI analytics backend and React dashboard.

## Important data disclosure
The included `data/traffic_sample.csv` contains **5,000 synthetic demonstration observations** generated for reproducible local testing. The coordinates are illustrative Delhi-area points. They are **not official traffic counts, verified road conditions, or actual accident records**. Accident flags are simulated. Do not present these figures as real-world findings.

## Requirements (Windows)
- Python 3.10 or 3.11 recommended
- Node.js 20 LTS (includes npm)
- Internet connection for first-time package installation

## Run using Command Prompt

Open CMD in the extracted `UrbanFlow_AI` folder.

### 1. Start backend
```bat
cd backend
py -m venv .venv
.venv\Scripts\activate
py -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Keep this CMD window open. Backend:
- API root: http://127.0.0.1:8000
- Interactive API docs: http://127.0.0.1:8000/docs

### 2. Start frontend
Open a **second** CMD window and go to the extracted project folder:
```bat
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, normally http://localhost:5174.

## Features included
- KPI dashboard with live API-backed filters
- Hourly and weekly traffic analytics
- Road-wise congestion ranking
- Congestion hotspot severity classification
- Accident-flag summaries
- Weather comparison analytics
- Random Forest traffic-volume model with chronological holdout metrics
- Isolation Forest anomaly detection
- CSV road-summary export
- Automatically generated descriptive insights
- Responsive React dashboard

## Dataset
`data/traffic_sample.csv` is loaded by the backend. To use another dataset, keep the required columns:
`timestamp, road, latitude, longitude, vehicle_volume, avg_speed_kmh, congestion_pct, weather, accident_flag`.
Use ISO timestamps, numeric coordinates and numeric measures. Keep a `data_source` field to identify provenance. The sample is synthetic.

## API endpoints
- `/api/health`
- `/api/filters`
- `/api/dashboard/summary`
- `/api/traffic/hourly`
- `/api/traffic/daily`
- `/api/traffic/roads`
- `/api/congestion/hotspots`
- `/api/accidents/summary`
- `/api/weather/impact`
- `/api/predictions/traffic`
- `/api/anomalies`
- `/api/analytics/insights`
- `/api/reports/summary.csv`

## Notes
The current version is a runnable academic baseline, not a production traffic-control system. It does not connect to live sensors, municipal feeds, PostGIS, or official crash databases. Prediction metrics describe the supplied synthetic sample only. Add verified datasets, licensing details, model validation and city-specific calibration before making operational claims.
