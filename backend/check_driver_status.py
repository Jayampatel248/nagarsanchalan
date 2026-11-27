import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

print("--- USERS (driver) ---")
for r in c.execute("SELECT id, email, full_name, role FROM users WHERE email LIKE '%driver%'").fetchall():
    print(r)

print("\n--- TRIPS in_progress ---")
for r in c.execute("SELECT id, driver_id, vehicle_id, status FROM trips WHERE status = 'in_progress'").fetchall()[:10]:
    print(r)

print("\n--- DUTY ASSIGNMENTS for driver 1 ---")
driver_id = c.execute("SELECT id FROM users WHERE email = 'driver@civictrack.amc.gov.in'").fetchone()
if driver_id:
    did = driver_id[0]
    print(f"Driver 1 ID = {did}")
    for r in c.execute("SELECT id, driver_id, vehicle_id, status, planned_start_time, planned_end_time FROM duty_assignments WHERE driver_id = ?", (did,)).fetchall():
        print(r)
    print("Trips for Driver 1:")
    for r in c.execute("SELECT id, driver_id, vehicle_id, status FROM trips WHERE driver_id = ?", (did,)).fetchall():
        print(r)

