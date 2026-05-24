import json
import logging

logger = logging.getLogger(__name__)

def parse_swagger(swagger_str: str) -> dict:
    """
    Parses a Swagger / OpenAPI JSON string and extracts structured info.
    Returns:
        dict: {
            "title": str,
            "version": str,
            "endpoints": [
                {
                    "path": str,
                    "method": str,
                    "summary": str,
                    "description": str,
                    "parameters": [...],
                    "request_body": schema_dict,
                    "responses": [...]
                }
            ]
        }
    """
    try:
        data = json.loads(swagger_str)
    except Exception as e:
        logger.error(f"Failed to parse Swagger JSON: {e}")
        return {"error": "Invalid JSON format. Please verify Swagger structure."}

    info = data.get("info", {})
    title = info.get("title", "API Specification")
    version = info.get("version", "1.0.0")
    
    endpoints = []
    paths = data.get("paths", {})
    
    for path, methods in paths.items():
        for method, details in methods.items():
            if method.lower() not in ["get", "post", "put", "delete", "patch", "options", "head"]:
                continue
                
            parameters = []
            for param in details.get("parameters", []):
                parameters.append({
                    "name": param.get("name"),
                    "in": param.get("in"), # path, query, header, cookie
                    "required": param.get("required", False),
                    "type": param.get("schema", {}).get("type", "string") if "schema" in param else param.get("type", "string"),
                    "description": param.get("description", "")
                })
                
            request_body = {}
            body = details.get("requestBody", {})
            content = body.get("content", {})
            json_content = content.get("application/json", {})
            if "schema" in json_content:
                request_body = json_content.get("schema", {})
                
            responses = []
            for code, resp_details in details.get("responses", {}).items():
                responses.append({
                    "code": code,
                    "description": resp_details.get("description", "")
                })
                
            endpoints.append({
                "path": path,
                "method": method.upper(),
                "summary": details.get("summary", ""),
                "description": details.get("description", ""),
                "parameters": parameters,
                "request_body": request_body,
                "responses": responses
            })
            
    return {
        "title": title,
        "version": version,
        "endpoints": endpoints
    }
