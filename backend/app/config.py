import os
from dotenv import load_dotenv

load_dotenv()

GCP_PROJECT_ID = os.getenv("GCP_PROJECT_ID", "")
if not GCP_PROJECT_ID:
    raise RuntimeError(
        "GCP_PROJECT_ID environment variable is required. "
        "Set it via: export GCP_PROJECT_ID=your-gcp-project-id"
    )
BIGQUERY_DATASET = os.getenv("BIGQUERY_DATASET", "election_data")
BIGQUERY_TABLE = os.getenv("BIGQUERY_TABLE", "lok_sabha_results")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

# Full table reference
FULL_TABLE_ID = f"{GCP_PROJECT_ID}.{BIGQUERY_DATASET}.{BIGQUERY_TABLE}"

# CORS origins
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:8080").split(",")
