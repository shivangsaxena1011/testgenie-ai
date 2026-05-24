from fastapi import APIRouter, Body, Response
from fastapi.responses import StreamingResponse
import io
import json

router = APIRouter(prefix="/api/export", tags=["export"])

@router.post("")
def export_file(
    format_type: str = Body(..., embed=True), # pytest, jest, cypress, postman
    project_name: str = Body("api", embed=True),
    code_content: str = Body(..., embed=True)
):
    """
    Downloads the test cases formatted for PyTest, Jest, Cypress or Postman.
    """
    # Clean up project name for filename
    clean_name = "".join(c for c in project_name if c.isalnum() or c in ("_", "-")).lower()
    
    if format_type == "pytest":
        filename = f"test_{clean_name}.py"
        media_type = "text/x-python"
    elif format_type == "jest":
        filename = f"{clean_name}.test.js"
        media_type = "application/javascript"
    elif format_type == "cypress":
        filename = f"{clean_name}.spec.js"
        media_type = "application/javascript"
    elif format_type == "postman":
        filename = f"{clean_name}_postman_collection.json"
        media_type = "application/json"
    else:
        filename = f"{clean_name}_tests.txt"
        media_type = "text/plain"

    # Standard headers for downloading files
    headers = {
        "Content-Disposition": f"attachment; filename={filename}"
    }

    return Response(content=code_content, media_type=media_type, headers=headers)
