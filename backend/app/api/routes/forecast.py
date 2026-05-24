import logging

from fastapi import APIRouter, HTTPException

from app.schemas.forecast import ForecastInput, ForecastOutput
from app.services.model_service import model_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/predict", tags=["forecast"])


@router.post(
    "",
    response_model=ForecastOutput,
    summary="Predict hydropower generation",
    description=(
        "Accepts hydrological inputs and returns a predicted monthly hydropower "
        "generation value (GWh) from the trained Random Forest model."
    ),
)
async def predict(payload: ForecastInput) -> ForecastOutput:
    try:
        result = model_service.predict(payload)
        logger.info(
            "Prediction: %.2f GWh | chapcha=%.1f chukha=%.1f flow=%.1f lag1=%.1f model=%s",
            result.prediction,
            payload.Rainfall_Chapcha_mm,
            payload.Rainfall_Chukha_mm,
            payload.Riverflow_cumecs,
            payload.Generation_lag1,
            result.model_used,
        )
        return result
    except Exception as exc:
        logger.error("Prediction failed: %s", exc, exc_info=True)
        raise HTTPException(status_code=500, detail="Inference failed. Check server logs.")
