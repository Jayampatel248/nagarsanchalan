from app.database.session import init_db, SessionLocal
from app.services.seed_master import seed_master_demo_data

if __name__ == "__main__":
    print("Validating tables and schema migrations...")
    init_db()
    print("Running master persistent demo data seeder...")
    db = SessionLocal()
    summary = seed_master_demo_data(db)
    db.close()
    print("SEEDING REPORT:")
    for k, v in summary.items():
        print(f"  {k}: {v}")
    print("Completed successfully!")

