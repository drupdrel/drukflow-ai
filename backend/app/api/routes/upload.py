import logging

from fastapi import APIRouter, File, UploadFile

from app.core.config import get_settings
from app.schemas.upload import UploadResponse
from app.utils.file_utils import (
    build_preview,
    parse_upload_file,
    validate_upload_file,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/upload", tags=["upload"])


@router.post(
    "",
    response_model=UploadResponse,
    summary="Upload a CSV or Excel hydrological dataset",
    description=(
        "Accepts .csv, .xlsx, or .xls files up to the configured size limit. "
        "Returns row count, column names, and a preview of the first 10 rows."
    ),
)
async def upload_file(file: UploadFile = File(...)) -> UploadResponse:
    settings = get_settings()

    # Validate extension before reading bytes
    validate_upload_file(file, settings.max_upload_bytes)

    df, filename = await parse_upload_file(file, settings.max_upload_bytes)

    logger.info(
        "Uploaded '%s': %d rows × %d columns",
        filename,
        len(df),
        len(df.columns),
    )

    return UploadResponse(
        rowCount=len(df),
        columns=list(df.columns),
        preview=build_preview(df),
        fileName=filename,
    )
