"""DrukFlow AI — FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from app.core.config import get_settings
from app.core.logging_config import setup_logging
from app.api.routes import forecast, upload, health, model_info, analytics
from app.services.model_service import model_service

# ── Logging ───────────────────────────────────────────────────────────────────

settings = get_settings()
setup_logging(settings.log_level)
logger = logging.getLogger(__name__)

# ── Lifespan ──────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML model on startup; clean up on shutdown."""
    logger.info("Starting DrukFlow AI API…")
    model_service.load()
    logger.info(
        "Model ready — type=%s loaded=%s",
        model_service.model_type,
        model_service.is_loaded,
    )
    yield
    logger.info("DrukFlow AI API shutting down.")


# ── Application ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="DrukFlow AI API",
    description=(
        "AI-Powered Hydropower Forecasting for Bhutan.\n\n"
        "Predicts monthly hydropower generation (GWh) from rainfall, "
        "riverflow, and seasonal inputs using a trained Random Forest model."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Middleware ─────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Exception handlers ────────────────────────────────────────────────────────


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    logger.warning("Validation error on %s: %s", request.url.path, exc.errors())
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
    )


@app.exception_handler(Exception)
async def generic_error_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error(
        "Unhandled exception on %s: %s", request.url.path, exc, exc_info=True
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please check the server logs."},
    )


# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(health.router)
app.include_router(forecast.router)
app.include_router(upload.router)
app.include_router(model_info.router)
app.include_router(analytics.router)


# ── Root redirect ─────────────────────────────────────────────────────────────


@app.get("/", include_in_schema=False)
async def root() -> dict:
    return {"message": "DrukFlow AI API — visit /docs for the interactive API reference."}
