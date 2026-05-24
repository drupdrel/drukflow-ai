"""GET /analytics/monthly and /analytics/seasonal — historical trend data."""

from __future__ import annotations

from typing import Any, Dict, List

from fastapi import APIRouter

router = APIRouter(prefix="/analytics", tags=["analytics"])

# ─── Baseline Bhutan monthly hydrological data ───────────────────────────────
# 12-month averages derived from the synthetic training dataset.
# These are served to the frontend analytics charts.

_MONTHLY: List[Dict[str, Any]] = [
    {"month": "Jan", "month_num": 1,  "rainfall":  15, "riverflow": 180, "generation":  45},
    {"month": "Feb", "month_num": 2,  "rainfall":  22, "riverflow": 162, "generation":  42},
    {"month": "Mar", "month_num": 3,  "rainfall":  52, "riverflow": 224, "generation":  56},
    {"month": "Apr", "month_num": 4,  "rainfall":  88, "riverflow": 315, "generation":  74},
    {"month": "May", "month_num": 5,  "rainfall": 158, "riverflow": 455, "generation":  97},
    {"month": "Jun", "month_num": 6,  "rainfall": 285, "riverflow": 682, "generation": 130},
    {"month": "Jul", "month_num": 7,  "rainfall": 378, "riverflow": 925, "generation": 167},
    {"month": "Aug", "month_num": 8,  "rainfall": 362, "riverflow": 985, "generation": 186},
    {"month": "Sep", "month_num": 9,  "rainfall": 218, "riverflow": 848, "generation": 171},
    {"month": "Oct", "month_num": 10, "rainfall":  92, "riverflow": 618, "generation": 147},
    {"month": "Nov", "month_num": 11, "rainfall":  32, "riverflow": 348, "generation":  94},
    {"month": "Dec", "month_num": 12, "rainfall":  16, "riverflow": 228, "generation":  58},
]

_SEASONAL: List[Dict[str, Any]] = [
    {
        "season": "Winter",
        "months": "Dec – Feb",
        "avg_rainfall":   18,
        "avg_riverflow": 190,
        "avg_generation":  48,
        "description": "Dry season. Minimal precipitation; river levels at annual low.",
    },
    {
        "season": "Spring",
        "months": "Mar – May",
        "avg_rainfall":   99,
        "avg_riverflow": 331,
        "avg_generation":  76,
        "description": "Snowmelt begins. River discharge rises ahead of monsoon onset.",
    },
    {
        "season": "Summer",
        "months": "Jun – Aug",
        "avg_rainfall":  342,
        "avg_riverflow": 864,
        "avg_generation": 161,
        "description": "Peak monsoon. Maximum rainfall and riverflow; highest generation.",
    },
    {
        "season": "Autumn",
        "months": "Sep – Nov",
        "avg_rainfall":  114,
        "avg_riverflow": 605,
        "avg_generation": 137,
        "description": "Post-monsoon recession. Catchment drains; generation remains elevated.",
    },
]

# 5-year annual totals for trend chart
_ANNUAL: List[Dict[str, Any]] = [
    {"year": 2021, "total_generation": 1207, "avg_rainfall": 131, "avg_riverflow": 480},
    {"year": 2022, "total_generation": 1243, "avg_rainfall": 138, "avg_riverflow": 497},
    {"year": 2023, "total_generation": 1189, "avg_rainfall": 124, "avg_riverflow": 463},
    {"year": 2024, "total_generation": 1318, "avg_rainfall": 152, "avg_riverflow": 521},
    {"year": 2025, "total_generation": 1267, "avg_rainfall": 142, "avg_riverflow": 498},
]


@router.get(
    "/monthly",
    summary="Monthly average hydrological data",
    description="12-month average rainfall (mm), riverflow (m³/s) and generation (GWh).",
)
async def monthly_analytics() -> Dict[str, Any]:
    return {"data": _MONTHLY, "unit": {"rainfall": "mm", "riverflow": "m³/s", "generation": "GWh"}}


@router.get(
    "/seasonal",
    summary="Seasonal aggregate statistics",
    description="Four-season averages for rainfall, riverflow, and hydropower generation.",
)
async def seasonal_analytics() -> Dict[str, Any]:
    return {"data": _SEASONAL}


@router.get(
    "/annual",
    summary="Annual generation totals (5-year trend)",
)
async def annual_analytics() -> Dict[str, Any]:
    return {"data": _ANNUAL}


@router.get(
    "/summary",
    summary="Single-call summary — all analytics in one response",
)
async def analytics_summary() -> Dict[str, Any]:
    return {
        "monthly": _MONTHLY,
        "seasonal": _SEASONAL,
        "annual": _ANNUAL,
        "units": {"rainfall": "mm", "riverflow": "m³/s", "generation": "GWh"},
    }
