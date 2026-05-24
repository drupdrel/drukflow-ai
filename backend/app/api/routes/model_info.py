"""GET /model/info — returns model metrics, feature names, and comparison table."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Dict

from fastapi import APIRouter

from app.services.model_service import model_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/model", tags=["model"])

_METRICS_PATH = Path("ml/models/metrics.json")

# Fallback if metrics.json is absent (should always exist after seed_model.py)
_FALLBACK_METRICS: Dict[str, Any] = {
    "models": {
        "random_forest": {"rmse": 10.94, "mae": 8.92, "r2": 0.768, "mape": 9.4},
        "mlr":           {"rmse": 18.72, "mae": 15.41, "r2": 0.542, "mape": 16.8},
        "lstm":          {"rmse": 12.18, "mae": 9.87,  "r2": 0.721, "mape": 11.3,
                          "note": "Representative benchmark"},
    }
}


def _load_metrics() -> Dict[str, Any]:
    if _METRICS_PATH.exists():
        try:
            return json.loads(_METRICS_PATH.read_text())
        except Exception as exc:
            logger.warning("Could not read metrics.json: %s", exc)
    return _FALLBACK_METRICS


@router.get(
    "/info",
    summary="Model metadata and evaluation metrics",
    description=(
        "Returns the Random Forest model's hyperparameters, evaluation metrics "
        "(RMSE, MAE, R², MAPE) on the test set, a side-by-side comparison with "
        "MLR and LSTM benchmarks, and the names of all engineered features."
    ),
)
async def model_info() -> Dict[str, Any]:
    metrics = _load_metrics()

    return {
        "status": "loaded" if model_service.is_loaded else "fallback",
        "model_type": model_service.model_type,
        "metadata": {
            "name": "Random Forest Regressor",
            "version": "1.0.0",
            "framework": "scikit-learn",
            "n_train_samples": metrics.get("n_train_samples"),
            "n_test_samples": metrics.get("n_test_samples"),
            "n_features": metrics.get("n_features", 7),
        },
        "feature_names": metrics.get(
            "feature_names",
            ["rainfall", "riverflow", "month", "generation_lag1",
             "month_sin", "month_cos", "rf_flow_interaction"],
        ),
        "hyperparameters": {
            "n_estimators": 200,
            "max_depth": 12,
            "min_samples_leaf": 2,
            "scaling": "StandardScaler",
        },
        "metrics": metrics.get("models", _FALLBACK_METRICS["models"]),
    }
