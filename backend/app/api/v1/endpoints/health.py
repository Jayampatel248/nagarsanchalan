from fastapi import APIRouter
from app.core.config import settings

router = APIRouter()


@router.get("/health", summary="Health Check Endpoint")
def health_check():
    """
    Returns API health status and service identification.
    Compatible with requirements specified in master prompt.
    """
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "tagline": settings.PROJECT_TAGLINE,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "municipality": "Anand Municipal Corporation",
        "team": "ATMIYA",
        "challenge": "SFIC Gujarat 2026",
    }

