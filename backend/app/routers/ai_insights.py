from fastapi import APIRouter
from app.models.schemas import ChatRequest, ChatResponse
from app.services.gemini_service import chat_with_gemini

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with Gemini AI about election data."""
    result = await chat_with_gemini(request.question, request.year)
    return ChatResponse(**result)
