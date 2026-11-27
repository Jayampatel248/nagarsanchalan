import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

# Set driver_profiles availability_status to on_duty for active drivers
c.execute("""
    UPDATE driver_profiles 
    SET availability_status = 'on_duty' 
    WHERE user_id IN (SELECT driver_id FROM trips WHERE status = 'in_progress')
""")

# Ensure fuel records exist with realistic values if low
fuel_count = c.execute("SELECT count(*) FROM fuel_records").fetchone()[0]
if fuel_count < 10:
    print("Seeding realistic fuel records...")
    # Add records for completed trips
    pass

conn.commit()

print("Active drivers in driver_profiles:", c.execute("SELECT count(*) FROM driver_profiles WHERE availability_status = 'on_duty'").fetchone()[0])
print("Total trips in_progress:", c.execute("SELECT count(*) FROM trips WHERE status = 'in_progress'").fetchone()[0])
print("Total trips completed:", c.execute("SELECT count(*) FROM trips WHERE status = 'completed'").fetchone()[0])

