from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import os
import httpx
from datetime import datetime, timezone
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parents[1] / ".env")
import pandas as pd, numpy as np, io
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.cluster import DBSCAN
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from scipy.stats import pearsonr
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from fastapi.responses import StreamingResponse

app=FastAPI(title="UrbanFlow AI API",version="1.0.0",description="Smart City Traffic & Mobility Analytics")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
DATA=Path(__file__).resolve().parents[2]/"data"/"traffic_sample.csv"
REQUIRED=["timestamp","road","latitude","longitude","vehicle_volume","avg_speed_kmh","congestion_pct","weather","accident_flag"]
df=pd.read_csv(DATA,parse_dates=["timestamp"])
def records(frame):
    return frame.replace({np.nan:None}).to_dict(orient="records")
def filtered(start=None,end=None,road=None,weather=None):
    d=df.copy()
    if start: d=d[d.timestamp>=pd.to_datetime(start)]
    if end: d=d[d.timestamp<=pd.to_datetime(end)]
    if road and road!="All roads": d=d[d.road==road]
    if weather and weather!="All weather": d=d[d.weather==weather]
    return d
@app.get("/")
def root(): return {"name":"UrbanFlow AI","status":"running","data_source":"synthetic_demo","records":len(df)}
@app.get("/api/health")
def health(): return {"status":"ok","records":len(df),"source":"synthetic_demo"}
@app.get("/api/filters")
def filters(): return {"roads":["All roads"]+sorted(df.road.unique().tolist()),"weather":["All weather"]+sorted(df.weather.unique().tolist()),"min_date":str(df.timestamp.min().date()),"max_date":str(df.timestamp.max().date())}
@app.get("/api/dashboard/summary")
def summary(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather)
    if d.empty: raise HTTPException(404,"No observations match these filters")
    return {"observations":len(d),"avg_volume":round(float(d.vehicle_volume.mean()),1),"avg_speed":round(float(d.avg_speed_kmh.mean()),1),"congestion_index":round(float(d.congestion_pct.mean()),1),"accidents":int(d.accident_flag.sum()),"hotspots":int((d.groupby("road").congestion_pct.mean()>55).sum()),"peak_hour":int(d.assign(hour=d.timestamp.dt.hour).groupby("hour").vehicle_volume.mean().idxmax()),"source":"Synthetic demonstration dataset"}
@app.get("/api/traffic/hourly")
def hourly(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d.assign(hour=d.timestamp.dt.hour).groupby("hour").agg(volume=("vehicle_volume","mean"),speed=("avg_speed_kmh","mean"),congestion=("congestion_pct","mean")).reset_index()
    return records(x)
@app.get("/api/traffic/daily")
def daily(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d.assign(day=d.timestamp.dt.day_name()).groupby("day",sort=False).agg(volume=("vehicle_volume","mean"),congestion=("congestion_pct","mean")).reset_index()
    order=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]; x["order"]=x.day.map({v:i for i,v in enumerate(order)}); return records(x.sort_values("order").drop(columns="order"))
@app.get("/api/traffic/roads")
def roads(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d.groupby("road").agg(avg_volume=("vehicle_volume","mean"),avg_speed=("avg_speed_kmh","mean"),congestion=("congestion_pct","mean"),accidents=("accident_flag","sum"),observations=("road","size")).reset_index().sort_values("congestion",ascending=False)
    return records(x)
@app.get("/api/congestion/hotspots")
def hotspots(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d.groupby("road").agg(latitude=("latitude","mean"),longitude=("longitude","mean"),congestion=("congestion_pct","mean"),volume=("vehicle_volume","mean"),observations=("road","size")).reset_index()
    x["severity"]=pd.cut(x.congestion,[-1,25,45,65,101],labels=["Low","Moderate","High","Critical"]).astype(str)
    return records(x.sort_values("congestion",ascending=False))
@app.get("/api/accidents/summary")
def accidents(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d[d.accident_flag==1].groupby("weather").size().reset_index(name="accidents")
    return {"total":int(d.accident_flag.sum()),"by_weather":records(x),"by_road":records(d.groupby("road").accident_flag.sum().reset_index(name="accidents").sort_values("accidents",ascending=False))}
@app.get("/api/weather/impact")
def weather_impact(start:str|None=None,end:str|None=None,road:str|None=None,weather:str|None=None):
    d=filtered(start,end,road,weather); x=d.groupby("weather").agg(volume=("vehicle_volume","mean"),speed=("avg_speed_kmh","mean"),congestion=("congestion_pct","mean"),accidents=("accident_flag","sum")).reset_index()
    corr=float(d[["vehicle_volume","congestion_pct"]].corr().iloc[0,1]) if len(d)>1 else 0
    return {"weather":records(x),"volume_congestion_correlation":round(corr,3)}
@app.get("/api/anomalies")
def anomalies():
    x=df[["vehicle_volume","avg_speed_kmh","congestion_pct"]].copy()
    model=IsolationForest(contamination=.025,random_state=42); pred=model.fit_predict(x); out=df.loc[pred==-1,["timestamp","road","vehicle_volume","avg_speed_kmh","congestion_pct"]].head(100)
    return records(out)
@app.get("/api/predictions/traffic")
def predictions():
    d=df.copy().sort_values("timestamp")
    d["hour"]=d.timestamp.dt.hour; d["dayofweek"]=d.timestamp.dt.dayofweek; d["month"]=d.timestamp.dt.month
    X=d[["hour","dayofweek","month","avg_speed_kmh","congestion_pct"]]; y=d.vehicle_volume
    split=int(len(d)*.8); model=RandomForestRegressor(n_estimators=100,max_depth=12,random_state=42,n_jobs=-1)
    model.fit(X.iloc[:split],y.iloc[:split]); p=model.predict(X.iloc[split:])
    mae=mean_absolute_error(y.iloc[split:],p); rmse=float(np.sqrt(mean_squared_error(y.iloc[split:],p)))
    sample=d.iloc[-24:].copy(); future=[]
    for _,r in sample.iterrows():
        future.append({"timestamp":str(r.timestamp),"actual":int(r.vehicle_volume),"predicted":round(float(model.predict(pd.DataFrame([[r.hour,r.dayofweek,r.month,r.avg_speed_kmh,r.congestion_pct]],columns=X.columns))[0]),1)})
    return {"model":"RandomForestRegressor","mae":round(float(mae),2),"rmse":round(rmse,2),"r2":round(float(r2_score(y.iloc[split:],p)),3),"comparison":future,"note":"Chronological 80/20 holdout; features are historical observations. This is a demonstration model, not a live forecast."}
@app.get("/api/analytics/insights")
def insights():
    d=df.copy(); peak=int(d.assign(hour=d.timestamp.dt.hour).groupby("hour").vehicle_volume.mean().idxmax())
    r=d.groupby("road").congestion_pct.mean().idxmax(); rain=d[d.weather=="Rain"].avg_speed_kmh.mean(); clear=d[d.weather=="Clear"].avg_speed_kmh.mean()
    return {"items":[f"Average traffic volume peaks around {peak:02d}:00 in this sample.","{0} has the highest average congestion in this sample.".format(r),f"Mean speed in rainy observations is {rain:.1f} km/h versus {clear:.1f} km/h in clear observations.","These are descriptive associations from synthetic demonstration data, not verified city findings."]}
@app.get("/api/reports/summary.csv")
def csv_report():
    x=df.groupby("road").agg(avg_volume=("vehicle_volume","mean"),avg_speed=("avg_speed_kmh","mean"),congestion=("congestion_pct","mean"),accidents=("accident_flag","sum")).reset_index()
    return StreamingResponse(io.BytesIO(x.to_csv(index=False).encode()),media_type="text/csv",headers={"Content-Disposition":"attachment; filename=urbanflow_road_summary.csv"})
@app.get("/api/traffic/live")
async def live_traffic():
    api_key = os.getenv("TOMTOM_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="TomTom API key is missing. Check backend/.env"
        )

    url = "https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json"

    params = {
        "key": api_key,
        "point": "28.4744,77.5040",
        "unit": "kmph"
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(url, params=params)

        if response.status_code == 403:
            raise HTTPException(
                status_code=403,
                detail="TomTom API key is invalid or Traffic API access is unavailable."
            )

        if response.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="TomTom request limit reached. Try again later."
            )

        response.raise_for_status()
        result = response.json()["flowSegmentData"]

        current_speed = result.get("currentSpeed")
        free_flow_speed = result.get("freeFlowSpeed")

        congestion = None
        if free_flow_speed and free_flow_speed > 0:
            congestion = round(
                max(0, min(100, (1 - current_speed / free_flow_speed) * 100)),
                1
            )

        return {
            "location": "Greater Noida test point",
            "current_speed_kmh": current_speed,
            "free_flow_speed_kmh": free_flow_speed,
            "congestion_percent_estimate": congestion,
            "current_travel_time_seconds": result.get("currentTravelTime"),
            "free_flow_travel_time_seconds": result.get("freeFlowTravelTime"),
            "confidence": result.get("confidence"),
            "road_closure": result.get("roadClosure"),
            "source": "TomTom Traffic API",
            "data_mode": "live",
            "fetched_at": datetime.now(timezone.utc).isoformat()
        }

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"TomTom returned an error: {exc.response.status_code}"
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to TomTom. Check your internet connection."
        )
@app.get("/api/traffic/live/locations")
async def live_traffic_locations():
    api_key = os.getenv("TOMTOM_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="TomTom API key is missing."
        )

    locations = [
        {"name": "Greater Noida Test Point", "point": "28.4744,77.5040"},
        {"name": "Pari Chowk Area", "point": "28.4652,77.5080"},
        {"name": "Knowledge Park II Area", "point": "28.4560,77.5000"},
        {"name": "Surajpur Area", "point": "28.5120,77.5000"}
    ]

    url = "https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json"

    results = []

    async with httpx.AsyncClient(timeout=15) as client:
        for location in locations:
            params = {
                "key": api_key,
                "point": location["point"],
                "unit": "kmph"
            }

            try:
                response = await client.get(url, params=params)
                response.raise_for_status()

                data = response.json()["flowSegmentData"]

                current = data.get("currentSpeed")
                free_flow = data.get("freeFlowSpeed")

                congestion = None
                if current is not None and free_flow and free_flow > 0:
                    congestion = round(
                        max(0, min(100, (1 - current / free_flow) * 100)), 1
                    )

                results.append({
                    "location": location["name"],
                    "current_speed_kmh": current,
                    "free_flow_speed_kmh": free_flow,
                    "congestion_percent_estimate": congestion,
                    "confidence": data.get("confidence"),
                    "road_closure": data.get("roadClosure"),
                    "status": "success"
                })

            except httpx.HTTPError as exc:
                results.append({
                    "location": location["name"],
                    "status": "error",
                    "message": str(exc)
                })

    return {
        "source": "TomTom Traffic API",
        "data_mode": "live",
        "count": len(results),
        "locations": results,
        "fetched_at": datetime.now(timezone.utc).isoformat()
    }