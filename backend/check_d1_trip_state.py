import sqlite3
import datetime

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

# Driver 1 ID = 3
d1_id = 3

print("--- Current trips for Driver 1 ---")
for r in c.execute("SELECT id, assignment_id, vehicle_id, driver_id, status FROM trips WHERE driver_id = ?", (d1_id,)).fetchall():
    print(r)

print("\n--- Current assignments for Driver 1 ---")
for r in c.execute("SELECT id, route_id, vehicle_id, driver_id, status, shift_name FROM duty_assignments WHERE driver_id = ?", (d1_id,)).fetchall():
    print(r)

