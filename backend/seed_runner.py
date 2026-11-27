from app.database.session import init_db, SessionLocal
from app.services.seed_part2 import seed_part2_data

if __name__ == "__main__":
    print("Initializing database tables...")
    init_db()
    print("Seeding Part 2 data...")
    db = SessionLocal()
    seed_part2_data(db)
    db.close()
    print("Database init and Part 2 seeding succeeded!")

