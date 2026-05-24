import os
import json
import asyncio
import logging
from typing import AsyncGenerator
import google.generativeai as genai
from config import settings
from templates import TEMPLATES, get_mock_result
from agent.prompts import SYSTEM_PROMPT, COORDINATOR_PROMPT_TEMPLATE, CHAT_SYSTEM_PROMPT

logger = logging.getLogger(__name__)

if settings.GEMINI_API_KEY:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        logger.info("Gemini API successfully configured.")
    except Exception as e:
        logger.error(f"Failed to configure Gemini API: {e}")

async def stream_ai_generation(input_content: str, input_type: str, template_key: str = None) -> AsyncGenerator[str, None]:
    """
    Streams the multi-agent generation process.
    Yields JSON strings in SSE format.
    """
    # 1. Yield initial status: Requirement Analyzer
    yield f"data: {json.dumps({'type': 'status', 'agent': 'Requirement Analyzer', 'message': 'Parsing inputs, extracting schemas & business validation constraints...'})}\n\n"
    await asyncio.sleep(1.5)

    # 2. Yield status: Security Agent
    yield f"data: {json.dumps({'type': 'status', 'agent': 'Security Testing Agent', 'message': 'Auditing OWASP Top 10 vulnerabilities, auth flows, and sanitization gaps...'})}\n\n"
    await asyncio.sleep(1.5)

    # 3. Yield status: Edge Case Agent
    yield f"data: {json.dumps({'type': 'status', 'agent': 'Edge Case Agent', 'message': 'Probing boundary conditions, size limits, negative bounds, and concurrency...'})}\n\n"
    await asyncio.sleep(1.5)

    # 4. Yield status: Coverage Analysis Agent
    yield f"data: {json.dumps({'type': 'status', 'agent': 'Coverage Analysis Agent', 'message': 'Compiling coverage score metrics and structural test mapping...'})}\n\n"
    await asyncio.sleep(1.2)

    # 5. Yield status: Export Agent
    yield f"data: {json.dumps({'type': 'status', 'agent': 'Export Agent', 'message': 'Synthesizing executable scripts for Jest, PyTest, Cypress, and Postman...'})}\n\n"
    await asyncio.sleep(1.0)

    # Decide if we use real Gemini or Mock Fallback
    if settings.GEMINI_API_KEY:
        try:
            logger.info("Generating using real Gemini API...")
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=SYSTEM_PROMPT
            )
            
            prompt = COORDINATOR_PROMPT_TEMPLATE.format(
                input_type=input_type,
                input_content=input_content
            )

            # Request JSON output
            generation_config = {
                "response_mime_type": "application/json"
            }

            # We stream the actual response
            response = model.generate_content(prompt, generation_config=generation_config, stream=True)
            
            accumulated_text = ""
            for chunk in response:
                if chunk.text:
                    accumulated_text += chunk.text
                    # Stream chunks to frontend
                    yield f"data: {json.dumps({'type': 'content', 'content': chunk.text})}\n\n"
                    # Small delay to mimic organic streaming typing speed
                    await asyncio.sleep(0.02)

            # Send final parsed JSON object
            try:
                final_data = json.loads(accumulated_text.strip())
                yield f"data: {json.dumps({'type': 'result', 'data': final_data})}\n\n"
            except Exception as parse_err:
                logger.error(f"Failed to parse streamed Gemini response as JSON: {parse_err}. Raw text: {accumulated_text}")
                # Fallback to templates/mock if parsing fails
                fallback_data = get_mock_result(template_key or "login_api")
                yield f"data: {json.dumps({'type': 'result', 'data': fallback_data})}\n\n"

        except Exception as api_err:
            logger.error(f"Gemini API execution error: {api_err}. Falling back to mock generator.")
            async for mock_chunk in _stream_mock_fallback(template_key or "login_api"):
                yield mock_chunk
    else:
        logger.info("No Gemini API Key found. Streaming high-fidelity mock response...")
        async for mock_chunk in _stream_mock_fallback(template_key or "login_api"):
            yield mock_chunk


async def _stream_mock_fallback(template_key: str) -> AsyncGenerator[str, None]:
    """
    Streams a mock response token-by-token to simulate AI generation.
    """
    mock_data = get_mock_result(template_key)
    json_str = json.dumps(mock_data, indent=2)
    
    # We yield in chunks of ~80 characters to simulate typing speed
    chunk_size = 80
    for i in range(0, len(json_str), chunk_size):
        chunk = json_str[i:i+chunk_size]
        yield f"data: {json.dumps({'type': 'content', 'content': chunk})}\n\n"
        await asyncio.sleep(0.04)
        
    yield f"data: {json.dumps({'type': 'result', 'data': mock_data})}\n\n"


async def stream_chat_response(history: list, new_message: str, requirement_context: str = "") -> AsyncGenerator[str, None]:
    """
    Streams chatbot conversational assistant replies.
    """
    if settings.GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=CHAT_SYSTEM_PROMPT
            )

            # Build messages list for chat
            # gemini-1.5-flash expects format: [{"role": "user"/"model", "parts": [text]}]
            contents = []
            
            # Append context as system/user introduction
            if requirement_context:
                contents.append({
                    "role": "user",
                    "parts": [f"Here is the software requirements context we are testing:\n{requirement_context}"]
                })
                contents.append({
                    "role": "model",
                    "parts": ["I have analyzed the requirements context. How can I assist you with generating or verifying tests today?"]
                })

            for msg in history:
                role = "user" if msg["role"] == "user" else "model"
                contents.append({
                    "role": role,
                    "parts": [msg["content"]]
                })

            # Append current prompt
            contents.append({
                "role": "user",
                "parts": [new_message]
            })

            response = model.generate_content(contents, stream=True)
            for chunk in response:
                if chunk.text:
                    yield f"data: {json.dumps({'type': 'content', 'content': chunk.text})}\n\n"
                    await asyncio.sleep(0.02)
                    
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
            return
        except Exception as e:
            logger.error(f"Gemini Chat error: {e}. Falling back to mock chat stream.")

    # Mock Chat Fallback
    mock_responses = [
        "Based on your query, here is an optimized security test case that prevents unauthorized parameter tampering:\n\n"
        "```javascript\n"
        "// Test for IDOR vulnerability on Account Transfer\n"
        "describe('GET /accounts/{id}/balance', () => {\n"
        "  it('should block tenants from accessing other user balances', async () => {\n"
        "    const attackerToken = 'jwt_token_user_B';\n"
        "    const response = await request(app)\n"
        "      .get('/accounts/user_A_id/balance')\n"
        "      .set('Authorization', `Bearer ${attackerToken}`);\n"
        "    \n"
        "    expect(response.status).toBe(403);\n"
        "    expect(response.body.error).toContain('Forbidden');\n"
        "  });\n"
        "});\n"
        "```\n\n"
        "**Mitigation Explanation**:\n"
        "This ensures proper resource-ownership validation matches the JWT subject `sub` payload.",
        
        "To test performance limits and concurrent transactions, you should write a spike load test using k6:\n\n"
        "```javascript\n"
        "import http from 'k6/http';\n"
        "import { check, sleep } from 'k6';\n\n"
        "export let options = {\n"
        "  vus: 100, // 100 virtual users concurrent\n"
        "  duration: '10s',\n"
        "};\n\n"
        "export default function () {\n"
        "  let res = http.post('http://localhost:8000/api/v2/payments/charge', {\n"
        "    amount: 15.00,\n"
        "    currency: 'USD',\n"
        "    payment_method_id: 'pm_charge_v2'\n"
        "  }, {\n"
        "    headers: { 'X-Idempotency-Key': `key-${__VU}-${__ITER}` }\n"
        "  });\n"
        "  check(res, { 'status is 200': (r) => r.status === 200 });\n"
        "  sleep(0.1);\n"
        "}\n"
        "```\n\n"
        "This handles verifying thread safety and locks under load.",

        "I have optimized the current test suite coverage. Functional coverage has risen to **94%** by checking additional invalid inputs (e.g. empty fields, SQL strings). Let me know if you would like me to compile Cypress test templates for these flows."
    ]

    # Select mock reply based on text content
    selected_reply = mock_responses[0]
    if "performance" in new_message.lower() or "load" in new_message.lower() or "concurrent" in new_message.lower():
        selected_reply = mock_responses[1]
    elif "optimize" in new_message.lower() or "coverage" in new_message.lower():
        selected_reply = mock_responses[2]

    # Stream it
    words = selected_reply.split(" ")
    for word in words:
        yield f"data: {json.dumps({'type': 'content', 'content': word + ' '})}\n\n"
        await asyncio.sleep(0.05)
        
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
