import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import get_password_hash
from app.database.session import SessionLocal, init_db
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("civictrack.seed")


def seed_database():
    """Initializes the database schema and creates primary municipal accounts."""
    logger.info("Initializing CivicTrack database tables...")
    init_db()

    db: Session = SessionLocal()
    try:
        # 1. Administrator Account
        admin = db.query(User).filter(User.email == settings.FIRST_ADMIN_EMAIL).first()
        if not admin:
            admin = User(
                full_name=settings.FIRST_ADMIN_FULL_NAME,
                email=settings.FIRST_ADMIN_EMAIL,
                hashed_password=get_password_hash(settings.FIRST_ADMIN_PASSWORD),
                role="admin",
                department="AMC Central Administration",
                employee_id="AMC-ADM-001",
                phone="+91 98250 11001",
                approval_status="approved",
                is_active=True,
                approved_at=datetime.now(timezone.utc),
            )
            db.add(admin)
            logger.info("Created Admin Account: %s (%s)", admin.full_name, admin.email)
        else:
            admin.approval_status = "approved"
            admin.is_active = True
            logger.info("Admin account verified: %s", admin.email)

        # 2. Fleet Operations Officer Account
        officer = db.query(User).filter(User.email == settings.FIRST_OFFICER_EMAIL).first()
        if not officer:
            officer = User(
                full_name=settings.FIRST_OFFICER_FULL_NAME,
                email=settings.FIRST_OFFICER_EMAIL,
                hashed_password=get_password_hash(settings.FIRST_OFFICER_PASSWORD),
                role="officer",
                department="Ward 4 – Anand Fleet Division",
                employee_id="AMC-FLT-102",
                phone="+91 98251 22002",
                approval_status="approved",
                is_active=True,
                approved_at=datetime.now(timezone.utc),
            )
            db.add(officer)
            logger.info("Created Officer Account: %s (%s)", officer.full_name, officer.email)
        else:
            officer.approval_status = "approved"
            officer.is_active = True
            logger.info("Officer account verified: %s", officer.email)

        # 3. Senior Municipal Driver Account
        driver_email = "driver@civictrack.amc.gov.in"
        driver = db.query(User).filter(User.email == driver_email).first()
        if not driver:
            driver = User(
                full_name="Mahesh V. Parmar",
                email=driver_email,
                hashed_password=get_password_hash("Driver@2026"),
                role="driver",
                department="Solid Waste Management Fleet",
                employee_id="AMC-DRV-304",
                phone="+91 98252 33003",
                approval_status="approved",
                is_active=True,
                approved_at=datetime.now(timezone.utc),
            )
            db.add(driver)
            logger.info("Created Driver Account: %s (%s)", driver.full_name, driver.email)
        else:
            driver.approval_status = "approved"
            driver.is_active = True

        # 4. Sample Pending Officer Registration (for demonstration)
        pending_officer_email = "kirit.joshi@anandmunicipal.org"
        pending_user = db.query(User).filter(User.email == pending_officer_email).first()
        if not pending_user:
            pending_user = User(
                full_name="Kiritbhai R. Joshi",
                email=pending_officer_email,
                hashed_password=get_password_hash("Pending@2026"),
                role="officer",
                department="Zone 2 Health & Sanitation",
                employee_id="AMC-FLT-108",
                phone="+91 98253 44004",
                approval_status="pending",
                is_active=True,
            )
            db.add(pending_user)
            logger.info("Created Pending Officer Registration Demo: %s", pending_user.email)
        else:
            pending_user.approval_status = "pending"

        # 5. Sample Pending Driver Registration (for demonstration)
        pending_driver_email = "suresh.solanki@anandmunicipal.org"
        pending_drv = db.query(User).filter(User.email == pending_driver_email).first()
        if not pending_drv:
            pending_drv = User(
                full_name="Suresh K. Solanki",
                email=pending_driver_email,
                hashed_password=get_password_hash("Pending@2026"),
                role="driver",
                department="Water Supply & Drainage Division",
                employee_id="AMC-DRV-312",
                phone="+91 98254 55005",
                approval_status="pending",
                is_active=True,
            )
            db.add(pending_drv)
            logger.info("Created Pending Driver Registration Demo: %s", pending_drv.email)
        else:
            pending_drv.approval_status = "pending"

        # 6. Sample Rejected Driver Registration (for demonstration)
        rejected_driver_email = "vijay.makwana@anandmunicipal.org"
        rejected_drv = db.query(User).filter(User.email == rejected_driver_email).first()
        if not rejected_drv:
            rejected_drv = User(
                full_name="Vijay M. Makwana",
                email=rejected_driver_email,
                hashed_password=get_password_hash("Driver@2026"),
                role="driver",
                department="Roads & Bridges Fleet",
                employee_id="AMC-DRV-320",
                phone="+91 98255 66006",
                approval_status="rejected",
                rejection_reason="Incomplete municipal commercial vehicle driving license verification.",
                is_active=True,
            )
            db.add(rejected_drv)
            logger.info("Created Rejected Driver Registration Demo: %s", rejected_drv.email)

        db.commit()
        logger.info("Database seeding completed successfully.")
    except Exception as e:
        logger.error("Error during database seed: %s", e)
        db.rollback()
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
