from typing import Any, Dict, List
from pydantic import BaseModel


class UploadResponse(BaseModel):
    rowCount: int
    columns: List[str]
    preview: List[Dict[str, Any]]
    fileName: str
