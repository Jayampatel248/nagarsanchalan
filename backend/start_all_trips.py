import sqlite3
import datetime
import random

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

now_str = datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')

# 1. Fetch available vehicles (up to 30)
vehicles = c.execute("SELECT id, registration_number FROM vehicles WHERE status != 'maintenance'").fetchall()
print(f"Total operational vehicles: {len(vehicles)}")

# 2. Fetch approved drivers
drivers = c.execute("SELECT id, full_name FROM users WHERE role = 'driver' AND approval_status = 'approved'").fetchall()
print(f"Total approved drivers: {len(drivers)}")

# 3. Fetch routes
routes = c.execute("SELECT id, route_name FROM routes").fetchall()
print(f"Total routes: {len(routes)}")

# Let's ensure at least 25-30 vehicles are on_duty with active in_progress trips and assignments
target_count = min(len(vehicles), len(drivers), 30)
print(f"Setting up {target_count} active started trips...")

for i in range(target_count):
    v_id, v_reg = vehicles[i]
    d_id, d_name = drivers[i]
    r_id, r_name = routes[i % len(routes)]
    
    # Mark vehicle as on_duty
    c.execute("UPDATE vehicles SET status = 'on_duty', active_driver_id = ? WHERE id = ?", (d_id, v_id))
    
    # Check if driver or vehicle already has an in_progress duty assignment
    existing_assign = c.execute("SELECT id FROM duty_assignments WHERE vehicle_id = ? AND status = 'in_progress'", (v_id,)).fetchone()
    if existing_assign:
        assign_id = existing_assign[0]
    else:
        c.execute("""
            INSERT INTO duty_assignments (route_id, vehicle_id, driver_id, duty_date, shift_name, planned_start_time, planned_end_time, status, notes, created_at)
            VALUES (?, ?, ?, '2026-11-20', 'Regular Shift', '07:00:00.000000', '15:30:00.000000', 'in_progress', 'Daily Municipal Corridor Patrol', ?)
        """, (r_id, v_id, d_id, now_str))
        assign_id = c.lastrowid
        
    # Check if in_progress trip exists for this assignment or vehicle
    existing_trip = c.execute("SELECT id FROM trips WHERE vehicle_id = ? AND status = 'in_progress'", (v_id,)).fetchone()
    if not existing_trip:
        lat = 22.5450 + random.uniform(0.005, 0.035)
        lng = 72.9450 + random.uniform(0.005, 0.035)
        dist = round(random.uniform(2.5, 12.8), 1)
        c.execute("""
            INSERT INTO trips (assignment_id, vehicle_id, driver_id, start_time, start_lat, start_lng, distance_km, status, tracking_status, is_simulated, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'in_progress', 'live_tracking', 0, ?)
        """, (assign_id, v_id, d_id, now_str, lat, lng, dist, now_str))

conn.commit()

# Print updated counts
print("\n--- UPDATED COUNTS ---")
print("Vehicles by status:", c.execute("SELECT status, count(*) FROM vehicles GROUP BY status").fetchall())
print("Trips by status:", c.execute("SELECT status, count(*) FROM trips GROUP BY status").fetchall())
print("Assignments by status:", c.execute("SELECT status, count(*) FROM duty_assignments GROUP BY status").fetchall())

