"""Application configuration.

Loads settings from environment variables and an optional `.env` file using
pydantic-settings. A single `settings` instance is exported for use across the
backend. Defaults are chosen so the app runs locally with zero external
services (SQLite + demo browser provider).
"""

from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Strongly-typed application settings.

    All fields have safe local defaults. Override any of them via the
    environment or a `.env` file (see `.env.example`).
    """

    # --- Database -----------------------------------------------------------
    # SQLite by default so the app runs without any external service.
    # Postgres is opt-in via env, e.g.
    #   postgresql+psycopg://commander:commander@localhost:5432/commander
    DATABASE_URL: str = "sqlite:///./ai_browser_commander.db"

    # --- Security / JWT -----------------------------------------------------
    SECRET_KEY: str = "change-me-in-production-please-0123456789"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # --- CORS ---------------------------------------------------------------
    # Comma-separated list of allowed origins. Use the `cors_origins` property
    # to obtain a parsed list[str].
    BACKEND_CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # --- Behaviour ----------------------------------------------------------
    AUTO_SEED: bool = True
    BROWSER_PROVIDER: str = "demo"

    # --- Demo credentials ---------------------------------------------------
    DEMO_EMAIL: str = "demo@aibrowser.dev"
    DEMO_PASSWORD: str = "password123"

    # --- App metadata -------------------------------------------------------
    APP_NAME: str = "AI Browser Commander"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        case_sensitive=False,
    )

    @property
    def cors_origins(self) -> list[str]:
        """Return the configured CORS origins as a clean list of strings."""
        return [
            origin.strip()
            for origin in self.BACKEND_CORS_ORIGINS.split(",")
            if origin.strip()
        ]


# Exported singleton used throughout the backend.
settings = Settings()
