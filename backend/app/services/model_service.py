"""Random Forest model service — loads a trained sklearn RandomForestRegressor
(.pkl) and exposes a single `predict` method. Falls back to a calibrated
heuristic when no model file is present so the API remains functional during
development."""

from __future__ import annotations

import logging
from datetime import date
from pathlib import Path
from typing import Dict

import joblib
import numpy as np
import pandas as pd

from app.core.config import get_settings
from app.schemas.forecast import ForecastInput, ForecastOutput

logger = logging.getLogger(__name__)

# Exact feature names and order the trained model expects.
# Verified from model.feature_names_in_ on the real .pkl.
FEATURE_NAMES = [
    "Riverflow_cumecs",
    "Rainfall_Chapcha_mm",
    "Rainfall_Chukha_mm",
    "Month",
    "Generation_lag1",
    "Riverflow_lag1",
    "Rainfall_Chapcha_lag1",
    "Rainfall_Chukha_lag1",
    "Riverflow_roll7",
    "Rainfall_Chapcha_roll7",
    "Rainfall_Chukha_roll7",
]

# Realistic monthly generation factors derived from Bhutan monsoon patterns
_MONTH_FACTORS: Dict[int, float] = {
    1: 0.43, 2: 0.40, 3: 0.53, 4: 0.70, 5: 0.92,
    6: 1.23, 7: 1.58, 8: 1.76, 9: 1.62, 10: 1.39,
    11: 0.89, 12: 0.55,
}


class ModelService:
    """Singleton service that wraps the trained Random Forest model."""

    def __init__(self) -> None:
        self._model = None          # RandomForestRegressor or None
        self._model_type = "none"   # "random_forest" | "heuristic"

    # ── Lifecycle ──────────────────────────────────────────────────────────────

    def load(self) -> None:
        """Load model artefact from disk. Called once on application startup."""
        settings = get_settings()
        model_path = Path(settings.model_path)

        if model_path.exists():
            try:
                self._model = joblib.load(model_path)
                self._model_type = "random_forest"
                logger.info("Random Forest model loaded from %s", model_path)
            except Exception as exc:
                logger.error("Failed to load model from %s: %s", model_path, exc)
                self._model = None
                self._model_type = "heuristic"
        else:
            logger.warning(
                "Model file not found at '%s'. Falling back to heuristic predictor. "
                "Run `python scripts/seed_model.py` to generate a demo model.",
                model_path,
            )
            self._model_type = "heuristic"

    # ── Properties ─────────────────────────────────────────────────────────────

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def model_type(self) -> str:
        return self._model_type

    # ── Prediction ─────────────────────────────────────────────────────────────

    def predict(self, payload: ForecastInput) -> ForecastOutput:
        """Run inference and return a ForecastOutput."""
        df = self._engineer_features(payload)

        if self._model is not None:
            raw = float(self._model.predict(df)[0])
            confidence = self._estimate_confidence(payload)
            model_used = "random_forest"
        else:
            raw = self._heuristic_predict(payload)
            confidence = 0.72
            model_used = "heuristic"

        prediction = round(max(0.0, raw), 2)
        return ForecastOutput(
            prediction=prediction,
            confidence=round(confidence, 3),
            model_used=model_used,
        )

    # ── Private helpers ────────────────────────────────────────────────────────

    @staticmethod
    def _engineer_features(data: ForecastInput) -> pd.DataFrame:
        """Build the 11-feature DataFrame expected by the trained model.

        Month is taken from today's date — the user only supplies the four
        hydrological inputs. Lag and rolling-window features are approximated
        by reusing the current-period value (single observation at inference).
        """
        month = date.today().month

        # Lag-1 approximation: use current observation as proxy
        riverflow_lag1         = data.Riverflow_cumecs
        rainfall_chapcha_lag1  = data.Rainfall_Chapcha_mm
        rainfall_chukha_lag1   = data.Rainfall_Chukha_mm

        # Rolling-7 approximation: same as current value at single-point inference
        riverflow_roll7        = data.Riverflow_cumecs
        rainfall_chapcha_roll7 = data.Rainfall_Chapcha_mm
        rainfall_chukha_roll7  = data.Rainfall_Chukha_mm

        return pd.DataFrame([{
            "Riverflow_cumecs":        data.Riverflow_cumecs,
            "Rainfall_Chapcha_mm":     data.Rainfall_Chapcha_mm,
            "Rainfall_Chukha_mm":      data.Rainfall_Chukha_mm,
            "Month":                   month,
            "Generation_lag1":         data.Generation_lag1,
            "Riverflow_lag1":          riverflow_lag1,
            "Rainfall_Chapcha_lag1":   rainfall_chapcha_lag1,
            "Rainfall_Chukha_lag1":    rainfall_chukha_lag1,
            "Riverflow_roll7":         riverflow_roll7,
            "Rainfall_Chapcha_roll7":  rainfall_chapcha_roll7,
            "Rainfall_Chukha_roll7":   rainfall_chukha_roll7,
        }])

    @staticmethod
    def _estimate_confidence(data: ForecastInput) -> float:
        """Heuristic confidence based on how well rainfall correlates with flow."""
        total_rainfall = data.Rainfall_Chapcha_mm + data.Rainfall_Chukha_mm
        rf_norm   = min(total_rainfall / 400.0, 1.0)
        flow_norm = min(data.Riverflow_cumecs / 1000.0, 1.0)
        correlation = 1.0 - abs(rf_norm - flow_norm)
        return float(np.clip(0.70 + correlation * 0.22, 0.55, 0.96))

    @staticmethod
    def _heuristic_predict(data: ForecastInput) -> float:
        """Simple linear heuristic used when no .pkl is present."""
        total_rainfall = data.Rainfall_Chapcha_mm + data.Rainfall_Chukha_mm
        base = (
            0.045 * total_rainfall
            + 0.12  * data.Riverflow_cumecs
            + 0.18  * data.Generation_lag1
        )
        seasonal = _MONTH_FACTORS.get(date.today().month, 1.0)
        return round(base * seasonal * 0.11, 2)


# Module-level singleton — imported by route handlers
model_service = ModelService()
