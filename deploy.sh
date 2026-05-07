#!/bin/bash
set -e

# Configuration — override via environment or CLI argument
# Usage: ./deploy.sh                        (uses GCP_PROJECT_ID env var)
#        ./deploy.sh my-gcp-project-id      (uses CLI argument)
#        GCP_PROJECT_ID=my-proj ./deploy.sh  (uses env var)

PROJECT_ID="${1:-${GCP_PROJECT_ID:-}}"
REGION="${GCP_REGION:-us-central1}"

if [ -z "$PROJECT_ID" ]; then
  echo "❌ Error: GCP Project ID is required."
  echo ""
  echo "Usage:"
  echo "  ./deploy.sh <PROJECT_ID>                  # pass as argument"
  echo "  GCP_PROJECT_ID=my-proj ./deploy.sh        # pass as env var"
  echo "  cp .env.example .env && source .env && ./deploy.sh  # use .env file"
  exit 1
fi

echo "Using GCP Project: ${PROJECT_ID}"
echo "Using Region:      ${REGION}"
BACKEND_SERVICE="electionlens-backend"
FRONTEND_SERVICE="electionlens-frontend"
BACKEND_IMAGE="gcr.io/${PROJECT_ID}/${BACKEND_SERVICE}"
FRONTEND_IMAGE="gcr.io/${PROJECT_ID}/${FRONTEND_SERVICE}"

echo "🗳️  ElectionLens - Deploying to Google Cloud Run"
echo "================================================"

# Set project
gcloud config set project ${PROJECT_ID}

# Enable required APIs
echo "📦 Enabling required APIs..."
gcloud services enable run.googleapis.com containerregistry.googleapis.com bigquery.googleapis.com aiplatform.googleapis.com 2>/dev/null || true

# ---- Deploy Backend ----
echo ""
echo "🔧 Building and deploying Backend..."
cd backend

gcloud builds submit --tag ${BACKEND_IMAGE} --timeout=600

gcloud run deploy ${BACKEND_SERVICE} \
  --image ${BACKEND_IMAGE} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --set-env-vars "GCP_PROJECT_ID=${PROJECT_ID},BIGQUERY_DATASET=election_data,BIGQUERY_TABLE=lok_sabha_results,CORS_ORIGINS=*" \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3 \
  --port 8080

# Get backend URL
BACKEND_URL=$(gcloud run services describe ${BACKEND_SERVICE} --region ${REGION} --format 'value(status.url)')
echo "✅ Backend deployed at: ${BACKEND_URL}"

cd ..

# ---- Deploy Frontend ----
echo ""
echo "🎨 Building and deploying Frontend..."
cd frontend

gcloud builds submit --tag ${FRONTEND_IMAGE} --timeout=600 \
  --build-arg NEXT_PUBLIC_API_URL=${BACKEND_URL}

gcloud run deploy ${FRONTEND_SERVICE} \
  --image ${FRONTEND_IMAGE} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --set-env-vars "NEXT_PUBLIC_API_URL=${BACKEND_URL}" \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3 \
  --port 3000

FRONTEND_URL=$(gcloud run services describe ${FRONTEND_SERVICE} --region ${REGION} --format 'value(status.url)')
echo "✅ Frontend deployed at: ${FRONTEND_URL}"

cd ..

# Update backend CORS with frontend URL
echo ""
echo "🔄 Updating backend CORS..."
gcloud run services update ${BACKEND_SERVICE} \
  --region ${REGION} \
  --set-env-vars "GCP_PROJECT_ID=${PROJECT_ID},BIGQUERY_DATASET=election_data,BIGQUERY_TABLE=lok_sabha_results,CORS_ORIGINS=${FRONTEND_URL},http://localhost:3000"

echo ""
echo "================================================"
echo "🎉 Deployment Complete!"
echo "================================================"
echo "Frontend: ${FRONTEND_URL}"
echo "Backend:  ${BACKEND_URL}"
echo "API Docs: ${BACKEND_URL}/docs"
echo "================================================"
