import sqlite3
import datetime

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

# Set vehicle 2 to on_duty
c.execute("UPDATE vehicles SET status = 'on_duty' WHERE id = 2")

# Set duty assignment 7 to in_progress
c.execute("UPDATE duty_assignments SET status = 'in_progress' WHERE id = 7")

# Find trip
trip = c.execute("SELECT id, status FROM trips WHERE driver_id = 3 AND status = 'in_progress'").fetchone()
now_str = datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')

if not trip:
    c.execute("""
        INSERT INTO trips (assignment_id, vehicle_id, driver_id, start_time, start_lat, start_lng, distance_km, status, tracking_status, is_simulated, created_at)
        VALUES (7, 2, 3, ?, 22.5587, 72.9627, 4.2, 'in_progress', 'live_tracking', 0, ?)
    """, (now_str, now_str))
    trip_id = c.lastrowid
else:
    trip_id = trip[0]

print(f"Driver 1 has active trip #{trip_id}")

# Check checkpoint_visits table
cp_cols = [col[1] for col in c.execute("PRAGMA table_info(checkpoint_visits)").fetchall()]
print("checkpoint_visits columns:", cp_cols)

conn.commit()

# Verify active trip via SQL
row = c.execute("""
    SELECT t.id, t.status, v.registration_number, u.full_name 
    FROM trips t 
    JOIN vehicles v ON t.vehicle_id = v.id 
    JOIN users u ON t.driver_id = u.id 
    WHERE t.id = ?
""", (trip_id,)).fetchone()
print("Driver 1 Active Trip Verified:", row)
