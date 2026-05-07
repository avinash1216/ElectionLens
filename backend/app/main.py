from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import CORS_ORIGINS
from app.routers import elections, ai_insights

app = FastAPI(
    title="ElectionLens API",
    description="India Election Insights Platform - Transform election data into intuitive insights",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(elections.router)
app.include_router(ai_insights.router)


@app.get("/")
async def root():
    return {
        "name": "ElectionLens API",
        "version": "1.0.0",
        "description": "India Election Insights Platform",
        "endpoints": {
            "elections": "/api/elections",
            "ai_chat": "/api/ai/chat",
            "docs": "/docs",
        },
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
