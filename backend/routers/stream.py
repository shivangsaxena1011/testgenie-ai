import json
from fastapi import APIRouter, Body
from fastapi.responses import StreamingResponse
from agent.service import stream_ai_generation, stream_chat_response

router = APIRouter(prefix="/api/stream", tags=["streaming"])

@router.post("/generate")
async def stream_generate(
    input_content: str = Body(..., embed=True),
    input_type: str = Body(..., embed=True),
    template_key: str = Body(None, embed=True)
):
    """
    Unified SSE streaming endpoint for test case generation.
    """
    return StreamingResponse(
        stream_ai_generation(input_content, input_type, template_key),
        media_type="text/event-stream"
    )

@router.post("/chat")
async def stream_chat(
    history: list = Body(..., embed=True),
    new_message: str = Body(..., embed=True),
    requirement_context: str = Body("", embed=True)
):
    """
    Unified SSE streaming endpoint for QA chat chatbot messages.
    """
    return StreamingResponse(
        stream_chat_response(history, new_message, requirement_context),
        media_type="text/event-stream"
    )
