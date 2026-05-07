import google.generativeai as genai
from app.config import GEMINI_API_KEY, GEMINI_MODEL
from app.services.bigquery_service import get_election_data_for_ai

# Configure Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

SYSTEM_PROMPT = """You are ElectionLens AI, an expert analyst on Indian Lok Sabha (parliamentary) elections.
You have access to historical election data and provide clear, insightful, and accurate analysis.

Guidelines:
- Always base your answers on the provided election data context
- Use specific numbers and statistics when available
- Be concise but informative
- If asked about data you don't have, say so clearly
- Format responses with bullet points and bold text for readability
- Compare across years when relevant
- Highlight interesting patterns and anomalies
- Use Indian political terminology correctly (Lok Sabha, constituencies, etc.)

You are helping users understand Indian election results in a simple, intuitive way.
"""


async def chat_with_gemini(question: str, year: int = None) -> dict:
    """Send a question to Gemini with election data context."""
    try:
        # Get election data context
        data_context = get_election_data_for_ai(year)

        # Build the prompt
        prompt = f"""{SYSTEM_PROMPT}

Here is the election data context:
{data_context}

User Question: {question}

Please provide a clear, data-driven answer. Use specific numbers from the data when possible.
Format your response with markdown for readability."""

        # Call Gemini
        model = genai.GenerativeModel(GEMINI_MODEL)
        response = model.generate_content(prompt)

        return {
            "answer": response.text,
            "data_context": {"year_filter": year, "data_available": True}
        }
    except Exception as e:
        return {
            "answer": f"I apologize, but I encountered an error processing your question: {str(e)}. Please try again.",
            "data_context": {"error": str(e)}
        }
