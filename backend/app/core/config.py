import os
from typing import List, Union
from pydantic import AnyHttpUrl, validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "CivicTrack API"
    PROJECT_TAGLINE: str = "Smarter Tracking. Smarter Cities."
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"

    # Database Configuration (PostgreSQL primary)
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/civictrack_db"
    ENABLE_SQLITE_FALLBACK: bool = True
    SQLITE_DB_PATH: str = "sqlite:///./civictrack_dev.db"

    # JWT Authentication
    JWT_SECRET_KEY: str = "civictrack-sfic-gujarat-2026-super-secret-jwt-key-anand"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    # CORS Configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    # Seed Admin Account
    FIRST_ADMIN_FULL_NAME: str = "Dr. Rajesh Patel"
    FIRST_ADMIN_EMAIL: str = "admin@civictrack.amc.gov.in"
    FIRST_ADMIN_PASSWORD: str = "CivicTrack@Admin2026"

    # Seed Fleet Officer Account
    FIRST_OFFICER_FULL_NAME: str = "Alisha Nicholls"
    FIRST_OFFICER_EMAIL: str = "officer@civictrack.amc.gov.in"
    FIRST_OFFICER_PASSWORD: str = "CivicTrack@2026"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="allow",
    )


settings = Settings()

