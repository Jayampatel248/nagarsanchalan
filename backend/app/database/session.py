import logging
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings
from app.database.base import Base

logger = logging.getLogger("civictrack.database")

import socket

# Attempt primary PostgreSQL connection
database_url = settings.DATABASE_URL
engine = None

if database_url and not database_url.startswith("sqlite"):
    # Instant non-blocking check if port 5432 is open before invoking heavy psycopg2
    postgres_available = False
    try:
        with socket.create_connection(("127.0.0.1", 5432), timeout=0.2):
            postgres_available = True
    except Exception:
        postgres_available = False

    if postgres_available:
        try:
            test_engine = create_engine(database_url, pool_pre_ping=True, echo=False)
            with test_engine.connect() as conn:
                pass
            engine = test_engine
            logger.info("Successfully connected to primary PostgreSQL database.")
        except Exception as e:
            logger.warning("PostgreSQL connection failed (%s). Falling back to SQLite.", e)
    else:
        logger.info("PostgreSQL service not detected on localhost:5432. Using SQLite dev database.")

if engine is None:
    # Use SQLite fallback with robust multi-thread timeout
    engine = create_engine(
        settings.SQLITE_DB_PATH,
        connect_args={"check_same_thread": False, "timeout": 20},
        echo=False,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db() -> None:
    """Creates all database tables and verifies schema migrations."""
    from sqlalchemy import text
    Base.metadata.create_all(bind=engine)

    # Automatic schema migration for existing SQLite / Postgres tables
    with engine.connect() as conn:
        try:
            # Check existing columns in users table
            columns = []
            if engine.url.drivername.startswith("sqlite"):
                result = conn.execute(text("PRAGMA table_info(users)"))
                columns = [row[1] for row in result.fetchall()]
            else:
                result = conn.execute(text(
                    "SELECT column_name FROM information_schema.columns WHERE table_name = 'users'"
                ))
                columns = [row[0] for row in result.fetchall()]

            if "approval_status" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN approval_status VARCHAR(20) DEFAULT 'approved'"))
                conn.commit()
                logger.info("Migrated schema: added 'approval_status' column to users table.")

            if "rejection_reason" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN rejection_reason TEXT"))
                conn.commit()
                logger.info("Migrated schema: added 'rejection_reason' column to users table.")

            if "approved_by" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN approved_by INTEGER"))
                conn.commit()
                logger.info("Migrated schema: added 'approved_by' column to users table.")

            if "approved_at" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN approved_at DATETIME"))
                conn.commit()
                logger.info("Migrated schema: added 'approved_at' column to users table.")

            if "status" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT 'approved'"))
                conn.commit()
                logger.info("Migrated schema: added 'status' column to users table.")

            if "phone" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN phone VARCHAR(20)"))
                conn.commit()
                logger.info("Migrated schema: added 'phone' column to users table.")

            if "employee_id" not in columns:
                conn.execute(text("ALTER TABLE users ADD COLUMN employee_id VARCHAR(50)"))
                conn.commit()
                logger.info("Migrated schema: added 'employee_id' column to users table.")

            # Sync approval_status from status if status existed, and ensure admin/seed users are approved
            conn.execute(text("UPDATE users SET approval_status = status WHERE (approval_status IS NULL OR approval_status = '') AND status IS NOT NULL AND status != ''"))
            conn.execute(text("UPDATE users SET approval_status = 'approved' WHERE approval_status IS NULL OR approval_status = ''"))
            conn.execute(text("UPDATE users SET status = approval_status WHERE status IS NULL OR status = ''"))
            conn.commit()
        except Exception as err:
            logger.warning("Schema auto-migration notice: %s", err)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency for yielding database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
