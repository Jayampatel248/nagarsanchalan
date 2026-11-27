import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.config import settings
from app.api.v1.api import api_router
from app.database.session import init_db, SessionLocal
from app.services.seed_master import seed_master_demo_data

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("civictrack.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database schema is initialized and Master Demo data seeded
    logger.info("Starting %s (%s)", settings.PROJECT_NAME, settings.VERSION)
    try:
        init_db()
        logger.info("Database schema validated successfully.")
        db = SessionLocal()
        try:
            seed_master_demo_data(db)
        finally:
            db.close()
    except Exception as e:
        logger.warning("Database initialization notice: %s", e)
    yield
    # Shutdown
    logger.info("Shutting down %s", settings.PROJECT_NAME)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=f"{settings.PROJECT_TAGLINE} | Municipal Fleet Management System for Anand Municipal Corporation. SFIC Gujarat 2026 PS000169.",
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root and Direct Health Endpoints as required in Master Prompt Section 9
@app.get("/api/health", tags=["Health"], summary="Master Health Check")
def root_health():
    """
    Direct health endpoint matching prompt requirement:
    GET /api/health
    """
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
    }


@app.get("/", tags=["Root"])
def root_index():
    return {
        "project": "CivicTrack",
        "tagline": "Smarter Tracking. Smarter Cities.",
        "target_organization": "Anand Municipal Corporation",
        "team": "ATMIYA",
        "status": "running",
        "docs_url": "/docs",
        "health_url": "/api/health",
    }


from fastapi.encoders import jsonable_encoder

# Centralized Exception Handling
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Extract friendly human-readable validation error messages
    error_msgs = []
    for err in exc.errors():
        field = " -> ".join(str(loc) for loc in err.get("loc", []))
        msg = err.get("msg", "Invalid value")
        error_msgs.append(f"{field}: {msg}")
    
    friendly_msg = " | ".join(error_msgs) if error_msgs else "Validation error in request parameters"

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=jsonable_encoder({
            "status": "error",
            "message": friendly_msg,
            "detail": friendly_msg,
            "details": exc.errors(),
        }),
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled server exception at %s: %s", request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status": "error",
            "message": "Internal server error occurred. Please contact AMC tech support.",
        },
    )


# Include Versioned API Routes (/api/v1/...)
app.include_router(api_router, prefix=settings.API_V1_STR)

