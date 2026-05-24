from __future__ import annotations

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Paths to serialised artefacts
    model_path: str = "ml/models/random_forest.pkl"
    pipeline_path: str = "ml/pipelines/preprocessor.pkl"

    # CORS — comma-separated list of allowed origins
    cors_origins: str = "http://localhost:3000"

    # Upload limits
    max_upload_size_mb: int = 10

    # Logging
    log_level: str = "INFO"

    # Debug / dev toggle
    debug: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=False,
        protected_namespaces=("settings_",),
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
