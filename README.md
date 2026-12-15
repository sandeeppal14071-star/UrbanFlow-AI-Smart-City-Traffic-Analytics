UrbanFlow AI – Smart City Traffic Analytics

An AI-powered smart city traffic analytics dashboard that combines traffic data analysis, congestion monitoring, accident insights, and live traffic information for Greater Noida.

Project Overview

UrbanFlow AI is a smart city traffic analytics system designed to help users understand traffic patterns and monitor road conditions through an interactive dashboard.

The project combines Python-based analytics with a React frontend and TomTom Traffic API integration to display traffic information.

Key Features

- Live Traffic Monitoring: Fetches current road speed information using the TomTom Traffic API.
- Multi-Location Monitoring: Displays live traffic information for four Greater Noida locations.
- Interactive Traffic Map: Displays monitored locations using OpenStreetMap and Leaflet.
- Traffic Analytics: Visualizes hourly and daily traffic patterns.
- Congestion Analysis: Identifies traffic congestion hotspots.
- Accident Analytics: Displays accident-related statistics.
- Weather Impact: Provides weather-related traffic analysis.
- AI-Based Predictions: Uses a Random Forest model for traffic volume prediction.
- Anomaly Detection: Identifies unusual traffic patterns.
- Data Visualization: Interactive charts and tables for traffic insights.
- Automatic Refresh: Refreshes live traffic information every 60 seconds.

Technologies Used

Category| Technology
Frontend| React, TypeScript
Styling| CSS
Charts| Recharts
Icons| Lucide React
Maps| Leaflet, React Leaflet, OpenStreetMap
Backend| Python, FastAPI
Server| Uvicorn
Machine Learning| Scikit-learn, Random Forest
Data Processing| Pandas
Live Traffic API| TomTom Traffic API
Version Control| Git and GitHub

Project Structure

UrbanFlow_AI/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
│
├── data/
│   ├── traffic_sample.csv
│   └── DATA_DICTIONARY.md
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── style.css
│   ├── package.json
│   └── index.html
│
├── tests/
│   └── smoke_test.py
│
├── run_backend.bat
├── run_frontend.bat
├── .gitignore
├── LICENSE
└── README.md

Installation and Setup

Prerequisites

Install the following software:

- Python
- Node.js and npm
- Git
- Visual Studio Code

1. Clone the Repository

git clone https://github.com/sandeeppal14071-star/UrbanFlow-AI-Smart-City-Traffic-Analytics.git

2. Open the Project

cd UrbanFlow-AI-Smart-City-Traffic-Analytics

3. Backend Setup

Open a terminal:

cd backend
python -m venv .venv

Activate the virtual environment on Windows:

.venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Create a ".env" file in the backend folder and add your TomTom API key:

TOMTOM_API_KEY=your_tomtom_api_key

Start the backend:

python -m uvicorn app.main:app --host 127.0.0.1 --port 8002 --reload

Backend URL:

http://127.0.0.1:8002

API documentation:

http://127.0.0.1:8002/docs

4. Frontend Setup

Open a second terminal:

cd frontend
npm install
npm run dev

Open the Vite URL displayed in your terminal. It will usually be:

http://localhost:5174

Live Traffic Locations

The dashboard monitors these Greater Noida test locations:

1. Greater Noida Test Point
2. Pari Chowk Area
3. Knowledge Park II Area
4. Surajpur Area

Live traffic information is retrieved from the TomTom Traffic API.

Data Sources and Limitations

- Live road speed information comes from the TomTom Traffic API.
- Traffic analytics and historical charts use the supplied sample dataset.
- Sample analytics are demonstration data and should not be interpreted as official city-wide traffic statistics.
- Congestion percentage is an estimate calculated from current speed and free-flow speed.
- Live traffic availability depends on API connectivity and usage limits.

Security

- Never upload your ".env" file or API keys to GitHub.
- Keep API credentials private.
- Use environment variables for sensitive configuration.

Future Enhancements

- Expand live traffic monitoring to more locations.
- Improve traffic prediction accuracy.
- Add an advanced traffic forecasting module.
- Develop a mobile-friendly dashboard.
- Add more smart city analytics features.

Author

Sandeep Pal

GitHub Repository

"UrbanFlow AI – Smart City Traffic Analytics" (https://github.com/sandeeppal14071-star/UrbanFlow-AI-Smart-City-Traffic-Analytics)

---

UrbanFlow AI – Making Smart Cities Smarter Through Traffic Analytics.