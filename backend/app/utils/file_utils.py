"""Utilities for parsing and validating uploaded CSV/Excel files."""

from __future__ import annotations

import io
from typing import Any, Dict, List, Tuple
import pandas as pd
from fastapi import HTTPException, UploadFile

ALLOWED_EXTENSIONS = {"csv", "xlsx", "xls"}
PREVIEW_ROWS = 10


def _get_extension(filename: str) -> str:
    if "." not in filename:
        return ""
    return filename.rsplit(".", 1)[-1].lower()


def validate_upload_file(file: UploadFile, max_bytes: int) -> None:
    """Raise HTTPException for invalid file type or missing filename."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    ext = _get_extension(file.filename)
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '.{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )


async def parse_upload_file(
    file: UploadFile, max_bytes: int
) -> Tuple[pd.DataFrame, str]:
    """Read and parse an uploaded CSV or Excel file into a DataFrame.

    Returns (df, filename). Raises HTTPException on parse failure or size limit.
    """
    contents = await file.read()
    filename = file.filename or "upload"

    if len(contents) > max_bytes:
        mb = max_bytes // (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size is {mb} MB.",
        )

    ext = _get_extension(filename)
    buf = io.BytesIO(contents)

    try:
        if ext == "csv":
            df = pd.read_csv(buf)
        else:
            df = pd.read_excel(buf)
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Failed to parse file: {exc}",
        )

    if df.empty:
        raise HTTPException(status_code=400, detail="Uploaded file contains no data rows.")

    return df, filename


def build_preview(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Return the first PREVIEW_ROWS rows as a JSON-serialisable list of dicts."""
    # Replace NaN with None for clean JSON output
    preview_df = df.head(PREVIEW_ROWS).where(pd.notnull(df.head(PREVIEW_ROWS)), None)
    return preview_df.to_dict(orient="records")
