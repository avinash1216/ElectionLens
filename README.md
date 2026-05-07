# 🗳️ ElectionLens - India Election Insights Platform

> Transform election-related data into simple, intuitive insights for better understanding and monitoring.

![Google Cloud](https://img.shields.io/badge/Google%20Cloud-4285F4?style=flat&logo=google-cloud&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![BigQuery](https://img.shields.io/badge/BigQuery-4285F4?style=flat&logo=google-cloud&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini%20AI-8E75B2?style=flat&logo=google&logoColor=white)

## 🎯 What is ElectionLens?

ElectionLens is an AI-powered election insights platform that transforms India's Lok Sabha election data into interactive visualizations and natural language insights. Users can explore historical election results, compare party performance across years, and ask questions about elections in plain English — powered by Google's Gemini AI.

## ✨ Key Features

### 📊 Interactive Dashboard
- **Metric Cards**: Total seats, winning party, voter turnout, candidate count
- **Seat Distribution**: Bar chart showing seats won by each party
- **Vote Share**: Pie chart with vote share percentages
- **Top Victory Margins**: Leaderboard of biggest wins
- **State-wise Results**: Tabular view of all states

### 🗺️ State Analysis
- Browse all 29 states with seat counts and winning parties
- Drill down into constituency-level results
- See winner, runner-up, party, and margin for each constituency
- Interactive bar chart of seats by state

### 📈 Historical Trends
- Multi-year line charts tracking party performance (2009-2024)
- Toggle between seats won and vote share views
- Seat change comparison (latest vs previous election)
- Party performance summary cards with gain/loss indicators

### 🤖 AI-Powered Insights (Gemini)
- **Natural language Q&A**: Ask questions like "Which party won the most seats in UP in 2019?"
- **Suggested questions**: Pre-built prompts for quick insights
- **Year filtering**: Focus AI analysis on specific election years
- **Data-driven answers**: Responses backed by actual election data from BigQuery

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                    Users                         │
│              (Web Browser)                       │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│           Next.js Frontend                       │
│     (Tailwind CSS + Recharts)                    │
│         Cloud Run / Port 3000                    │
└──────────────────┬──────────────────────────────┘
                   │ REST API
┌──────────────────▼──────────────────────────────┐
│           FastAPI Backend                        │
│         Cloud Run / Port 8080                    │
├──────────────┬───────────────────────────────────┤
│  BigQuery    │        Gemini API                 │
│  (Election   │    (AI Insights)                  │
│   Data)      │                                   │
└──────────────┴───────────────────────────────────┘
```

### GCP Services Used

| Service | Purpose |
|---------|---------|
| **BigQuery** | Store and query 21,000+ election records |
| **Gemini API** | Natural language Q&A about elections |
| **Cloud Run** | Host both frontend and backend containers |
| **Cloud Storage** | Raw data and static assets |

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS, Recharts |
| Backend | Python, FastAPI, Pydantic |
| Database | Google BigQuery |
| AI | Google Gemini API (gemini-2.0-flash) |
| Deployment | Docker, Google Cloud Run |

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Google Cloud SDK (authenticated)
- GCP project with BigQuery enabled

### 1. Load Election Data into BigQuery

```bash
cd backend
pip install -r requirements.txt

# Generate sample data and load into BigQuery
python -m pipeline.ingest --generate

# Or load from CSV
python -m pipeline.ingest --csv data/raw/election_results.csv
```

### 2. Start Backend

```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8081
```

API docs available at: http://localhost:8081/docs

### 3. Start Frontend

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8081 npm run dev
```

Open http://localhost:3000

### 4. (Optional) Set Gemini API Key

```bash
export GEMINI_API_KEY=your-api-key-here
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/elections/years` | Available election years |
| GET | `/api/elections/summary?year=2019` | National summary |
| GET | `/api/elections/states?year=2019` | State-wise results |
| GET | `/api/elections/state/{name}?year=2019` | Constituency details |
| GET | `/api/elections/party/{name}` | Party performance |
| GET | `/api/elections/trends` | Multi-year trends |
| GET | `/api/elections/top-margins?year=2019` | Top victory margins |
| GET | `/api/elections/seat-distribution?year=2019` | Seat distribution |
| GET | `/api/elections/vote-share?year=2019` | Vote share |
| POST | `/api/ai/chat` | AI-powered Q&A |

## 🐳 Docker Deployment

### Local with Docker Compose

```bash
docker-compose up --build
```

### Deploy to Cloud Run

```bash
chmod +x deploy.sh
./deploy.sh your-gcp-project-id
```

## 🔄 Running in Another GCP Project

This project is fully portable across GCP projects. Follow these steps to run it in your own project:

### Step 1 — Configure Environment

```bash
# Copy the example env file and fill in your project ID
cp .env.example .env

# Edit .env and set at minimum:
#   GCP_PROJECT_ID=your-gcp-project-id
```

### Step 2 — Enable Required GCP APIs

```bash
gcloud config set project your-gcp-project-id

gcloud services enable \
  bigquery.googleapis.com \
  run.googleapis.com \
  containerregistry.googleapis.com \
  aiplatform.googleapis.com
```

### Step 3 — Authenticate

```bash
# For local development — use Application Default Credentials
gcloud auth application-default login

# For Cloud Run — the default service account is used automatically.
# Ensure it has these roles:
#   - BigQuery Data Viewer
#   - BigQuery Job User
```

### Step 4 — Create the BigQuery Dataset & Load Data

```bash
# Create the dataset (one-time)
bq --project_id=your-gcp-project-id mk --dataset election_data

# Load election data (see pipeline/ingest.py)
cd backend
python -m pipeline.ingest --generate
```

### Step 5 — Run Locally

```bash
source .env

# Option A: Docker Compose
docker-compose up --build

# Option B: Run services directly
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8081 &
cd frontend && NEXT_PUBLIC_API_URL=http://localhost:8081 npm run dev
```

### Step 6 — Deploy to Cloud Run

```bash
source .env
./deploy.sh $GCP_PROJECT_ID

# Or pass the project ID directly
./deploy.sh your-gcp-project-id
```

### Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GCP_PROJECT_ID` | ✅ Yes | — | Your Google Cloud project ID |
| `BIGQUERY_DATASET` | No | `election_data` | BigQuery dataset name |
| `BIGQUERY_TABLE` | No | `lok_sabha_results` | BigQuery table name |
| `GEMINI_API_KEY` | No | — | Gemini API key (for AI Insights) |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model name |
| `GCP_REGION` | No | `us-central1` | Cloud Run deployment region |
| `CORS_ORIGINS` | No | `http://localhost:3000` | Allowed CORS origins (comma-separated) |

## 📁 Project Structure

```
Google_APL/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Configuration
│   │   ├── routers/
│   │   │   ├── elections.py     # Election data endpoints
│   │   │   └── ai_insights.py  # Gemini AI chat
│   │   ├── services/
│   │   │   ├── bigquery_service.py  # BigQuery queries
│   │   │   └── gemini_service.py    # Gemini integration
│   │   └── models/
│   │       └── schemas.py       # Pydantic models
│   ├── pipeline/
│   │   └── ingest.py            # Data pipeline
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Dashboard
│   │   │   ├── states/          # State analysis
│   │   │   ├── trends/          # Historical trends
│   │   │   └── ai-insights/     # AI chat
│   │   ├── components/
│   │   │   ├── dashboard/       # Chart components
│   │   │   └── layout/          # Sidebar, header
│   │   └── lib/
│   │       ├── api.ts           # API client
│   │       └── utils.ts         # Utilities
│   ├── Dockerfile
│   └── package.json
├── deploy.sh                    # Cloud Run deployment
├── docker-compose.yml           # Local development
└── plans/
    └── architecture.md          # Architecture document
```

## 🏆 Unique Edge

1. **AI Chatbot with Gemini** — Ask election questions in plain English
2. **Professional Next.js UI** — Dark theme dashboard with India flag colors
3. **Interactive Recharts** — Publication-quality interactive visualizations
4. **GCP-Native** — Full BigQuery + Gemini + Cloud Run architecture
5. **Real-time Data** — Query 21,000+ records from BigQuery in milliseconds

## 📄 License

Built for Google Cloud Hackathon 2026
