from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field


class ForecastInput(BaseModel):
    """The four values a user provides. All other features are engineered
    automatically from these inputs plus today's date."""

    Rainfall_Chapcha_mm: float = Field(
        ..., ge=0, le=2000,
        description="Monthly total rainfall at Chapcha station (mm)",
        examples=[120],
    )
    Rainfall_Chukha_mm: float = Field(
        ..., ge=0, le=2000,
        description="Monthly total rainfall at Chukha station (mm)",
        examples=[95],
    )
    Riverflow_cumecs: float = Field(
        ..., ge=0, le=10000,
        description="Mean monthly river discharge (m³/s)",
        examples=[540],
    )
    Generation_lag1: float = Field(
        ..., ge=0, le=500,
        description="Previous month's hydropower generation (GWh)",
        examples=[118],
    )

    model_config = {  # type: ignore[assignment]
        "protected_namespaces": (),
        "json_schema_extra": {
            "examples": [
                {
                    "Rainfall_Chapcha_mm": 120,
                    "Rainfall_Chukha_mm": 95,
                    "Riverflow_cumecs": 540,
                    "Generation_lag1": 118,
                }
            ]
        },
    }


class ForecastOutput(BaseModel):
    model_config = {"protected_namespaces": ()}  # type: ignore[assignment]

    prediction: float = Field(
        ...,
        description="Predicted hydropower generation in GWh",
    )
    confidence: Optional[float] = Field(
        None,
        ge=0,
        le=1,
        description="Model confidence score (0–1). Higher = more reliable.",
    )
    model_used: str = Field(
        default="random_forest",
        description="Model that produced the prediction ('random_forest' or 'heuristic')",
    )
