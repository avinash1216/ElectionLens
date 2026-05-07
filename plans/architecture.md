# 🗳️ ElectionLens - India Election Insights Platform

## Challenge: Transform election data into simple, intuitive insights

---

## 🏗️ System Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Frontend - Next.js on Cloud Run
        A[Next.js App] --> B[Dashboard Pages]
        A --> C[AI Chat Interface]
        A --> D[Interactive Charts - Recharts]
        A --> E[India Election Map]
    end
    
    subgraph Backend - FastAPI on Cloud Run
        F[FastAPI Server] --> G[BigQuery Client]
        F --> H[Gemini AI Service]
        F --> I[Analytics Engine]
    end
    
    subgraph Google Cloud Platform
        J[BigQuery - Election Data]
        K[Gemini API - AI Insights]
        L[Cloud Run - Hosting]
        M[Cloud Storage - Assets]
    end
    
    A -->|REST API| F
    G --> J
    H --> K
    L --> A
    L --> F
```

### GCP Services Used

| Service | Purpose |
|---------|---------|
| **BigQuery** | Store and query election datasets at scale |
| **Gemini API** | Natural language Q&A about election data |
| **Cloud Run** | Deploy both frontend and backend as containers |
| **Cloud Storage** | Store raw CSV data and static assets |

---

## 🎯 Core Features - MVP Scope

### 1. 📊 Interactive Election Dashboard
- **National overview** with key metrics cards: total seats, winning party, voter turnout
- **State-wise results** with interactive India choropleth map
- **Party performance** comparison across elections: 2009, 2014, 2019, 2024
- **Constituency-level** drill-down with winner and runner-up details
- **Vote share** visualizations: pie charts, bar graphs, treemaps

### 2. 🤖 AI-Powered Election Insights - Our Unique Edge
- **Natural language chatbot**: Ask questions like "Which party won the most seats in UP in 2019?"
- **Auto-generated summaries**: Key takeaways from any election year
- **Trend analysis**: AI explains patterns and anomalies in the data
- **Comparative insights**: "Compare BJP performance in 2014 vs 2019"

### 3. 📈 Rich Data Visualizations
- Interactive India choropleth map colored by winning party per state
- Seat share treemaps by party and alliance
- Vote margin distribution charts
- Party-wise trend lines across multiple elections
- Top candidates by victory margin leaderboard

---

## 🗂️ Data Model

### Election Results Table - BigQuery Schema

| Column | Type | Description |
|--------|------|-------------|
| election_year | INTEGER | Year of election |
| state | STRING | State name |
| constituency | STRING | Constituency name |
| candidate_name | STRING | Candidate name |
| party | STRING | Party abbreviation |
| votes | INTEGER | Votes received |
| total_votes | INTEGER | Total votes in constituency |
| vote_share | FLOAT | Percentage vote share |
| winner | BOOLEAN | Whether candidate won |
| margin | INTEGER | Victory or defeat margin |

### Data Sources
- **Election Commission of India** historical results
- **Kaggle datasets** for Indian Lok Sabha elections
- Publicly available CSV data for general elections

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | Next.js 14 with App Router | Modern React, SSR, beautiful UI |
| **UI Components** | shadcn/ui + Tailwind CSS | Professional, polished components |
| **Charts** | Recharts | React-native charting, great for dashboards |
| **Maps** | React Simple Maps or Leaflet | India election choropleth maps |
| **Backend** | Python FastAPI | Fast API development, async support |
| **AI** | Google Gemini API via google-genai | Natural language election insights |
| **Database** | BigQuery | Serverless, scalable SQL analytics |
| **Deployment** | Cloud Run with Docker | Containerized, auto-scaling |

---

## 📁 Project Structure

```
Google_APL/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry point
│   │   ├── routers/
│   │   │   ├── elections.py        # Election data endpoints
│   │   │   ├── analytics.py       # Analytics and aggregation endpoints
│   │   │   └── ai_insights.py     # Gemini AI chat endpoints
│   │   ├── services/
│   │   │   ├── bigquery_service.py # BigQuery data access layer
│   │   │   ├── gemini_service.py   # Gemini API integration
│   │   │   └── analytics_service.py# Data analysis logic
│   │   ├── models/
│   │   │   └── schemas.py          # Pydantic models
│   │   └── config.py               # Configuration and env vars
│   ├── pipeline/
│   │   ├── ingest.py               # CSV to BigQuery loader
│   │   └── transform.py            # Data cleaning
│   ├── data/
│   │   └── raw/                    # Raw CSV files
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx          # Root layout with sidebar
│   │   │   ├── page.tsx            # Home / Dashboard
│   │   │   ├── states/
│   │   │   │   └── page.tsx        # State-wise analysis
│   │   │   ├── trends/
│   │   │   │   └── page.tsx        # Historical trends
│   │   │   └── ai-insights/
│   │   │       └── page.tsx        # AI chatbot page
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn components
│   │   │   ├── dashboard/
│   │   │   │   ├── MetricCards.tsx  # Key stats cards
│   │   │   │   ├── SeatChart.tsx   # Seat distribution chart
│   │   │   │   ├── PartyBar.tsx    # Party-wise bar chart
│   │   │   │   └── VoteSharePie.tsx# Vote share pie chart
│   │   │   ├── maps/
│   │   │   │   └── IndiaMap.tsx    # Choropleth India map
│   │   │   ├── chat/
│   │   │   │   └── AIChatBox.tsx   # Gemini chat interface
│   │   │   └── layout/
│   │   │       ├── Sidebar.tsx     # Navigation sidebar
│   │   │       └── Header.tsx      # Top header with filters
│   │   ├── lib/
│   │   │   ├── api.ts              # API client for backend
│   │   │   └── utils.ts            # Utility functions
│   │   └── styles/
│   │       └── globals.css         # Global styles + Tailwind
│   ├── public/
│   │   └── india-topo.json         # India GeoJSON for map
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.js
├── docker-compose.yml              # Local development
├── deploy.sh                       # GCP deployment script
└── README.md
```

---

## 🔌 API Design

### Backend Endpoints

```
GET  /api/elections/summary?year=2019
     → Returns national summary: total seats, party-wise seats, turnout

GET  /api/elections/states?year=2019
     → Returns state-wise results for map visualization

GET  /api/elections/state/{state_name}?year=2019
     → Returns constituency-level results for a state

GET  /api/elections/party/{party_name}
     → Returns party performance across all elections

GET  /api/elections/trends
     → Returns multi-year trend data for all major parties

GET  /api/elections/top-margins?year=2019&limit=10
     → Returns top victory margins

POST /api/ai/chat
     Body: { "question": "Which state had highest BJP vote share in 2019?" }
     → Returns Gemini-generated insight with data context

GET  /api/elections/years
     → Returns available election years
```

---

## 🚀 Deployment Architecture

```mermaid
graph LR
    A[Developer] -->|docker build| B[Container Registry]
    B -->|deploy backend| C[Cloud Run - Backend]
    B -->|deploy frontend| D[Cloud Run - Frontend]
    D -->|API calls| C
    C -->|queries| E[BigQuery]
    C -->|AI| F[Gemini API]
    G[Users] -->|HTTPS| D
```

### Deployment Strategy
1. **Backend**: Python FastAPI container on Cloud Run
2. **Frontend**: Next.js container on Cloud Run  
3. **Data**: BigQuery tables loaded via Python pipeline
4. Environment variables for API keys and project config

---

## 🎨 UI Design Concept

### Theme: Modern dark dashboard with India election colors
- **Background**: Dark slate (#0f172a)
- **Cards**: Elevated dark cards (#1e293b) with subtle borders
- **Primary accent**: Saffron (#FF9933)
- **Secondary**: White (#FFFFFF)  
- **Tertiary**: Green (#138808)
- **Text**: Light gray (#e2e8f0) on dark background

### Page Layout
```
┌─────────────────────────────────────────────────┐
│  🗳️ ElectionLens          [2019 ▼] [Filter ▼]  │
├──────┬──────────────────────────────────────────┤
│      │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│  📊  │  │ 543  │ │ BJP  │ │67.4% │ │ 303  │    │
│ Dash │  │Seats │ │Winner│ │Turnout│ │Margin│    │
│      │  └──────┘ └──────┘ └──────┘ └──────┘    │
│  🗺️  │  ┌─────────────┐ ┌─────────────────┐    │
│States│  │  India Map   │ │  Seat Bar Chart │    │
│      │  │  Choropleth  │ │  by Party       │    │
│  📈  │  └─────────────┘ └─────────────────┘    │
│Trends│  ┌─────────────┐ ┌─────────────────┐    │
│      │  │  Vote Share  │ │  Top Winners    │    │
│  🤖  │  │  Pie Chart   │ │  Leaderboard    │    │
│  AI  │  └─────────────┘ └─────────────────┘    │
├──────┴──────────────────────────────────────────┤
│  Built with ❤️ on Google Cloud                   │
└─────────────────────────────────────────────────┘
```

---

## ⚡ Execution Plan - Priority Order

### Phase 1: Data Foundation
1. Source and download India Lok Sabha election data as CSV
2. Write Python script to clean and standardize the data
3. Load cleaned data into BigQuery tables

### Phase 2: Backend API
4. Set up FastAPI project with BigQuery client
5. Build election data endpoints: summary, states, trends
6. Integrate Gemini API with election-context prompt engineering
7. Build AI chat endpoint

### Phase 3: Frontend Dashboard
8. Initialize Next.js project with shadcn/ui and Tailwind
9. Build layout: sidebar navigation, header with filters
10. Build dashboard page with metric cards and charts using Recharts
11. Build India choropleth map component
12. Build AI chat interface page
13. Build state analysis and trends pages

### Phase 4: Deploy
14. Create Dockerfiles for both frontend and backend
15. Deploy backend to Cloud Run
16. Deploy frontend to Cloud Run
17. Test end-to-end and polish

---

## 🏆 Winning Edge Strategy

1. **AI Chatbot with Gemini** - Most teams will not have natural language election Q&A
2. **Professional Next.js UI** - shadcn/ui components look production-grade
3. **Interactive India Map** - Choropleth map colored by winning party is visually stunning
4. **Speed of Insight** - Users can ask questions in plain English and get data-backed answers
5. **GCP-Native Architecture** - Full use of BigQuery + Gemini + Cloud Run demonstrates cloud expertise
6. **Clean API Design** - Separation of concerns shows engineering maturity
