from datetime import datetime, timezone

from fastapi import APIRouter

from app.services.model_service import model_service

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    summary="API and model health check",
    description="Returns the status of the API server and the loaded ML model.",
)
async def health() -> dict:
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "model": {
            "loaded": model_service.is_loaded,
            "type": model_service.model_type,
        },
        "version": "1.0.0",
        "service": "DrukFlow AI API",
    }
