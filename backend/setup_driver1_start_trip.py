import sqlite3
import datetime

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

d1_id = 3
now_str = datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')
today_str = datetime.datetime.utcnow().strftime('%Y-%m-%d')

# 1. Ensure any old trips for Driver 1 are not in_progress
c.execute("UPDATE trips SET status = 'completed' WHERE driver_id = ? AND status = 'in_progress'", (d1_id,))

# 2. Pick a vehicle for Driver 1 (e.g., vehicle 1: GJ-23-GA-1011 or vehicle 2: GJ-23-GA-1022)
vehicle_row = c.execute("SELECT id, registration_number FROM vehicles WHERE id = 2").fetchone()
v_id = vehicle_row[0]

# Mark vehicle as available or assigned
c.execute("UPDATE vehicles SET status = 'available', active_driver_id = ? WHERE id = ?", (d1_id, v_id))

# 3. Create or update an assigned shift duty with status = 'scheduled' (or 'assigned')
# Let's delete any prior scheduled assignment to keep it clean
c.execute("DELETE FROM duty_assignments WHERE driver_id = ? AND status IN ('scheduled', 'assigned')", (d1_id,))

# Insert a fresh scheduled duty ready to be started
c.execute("""
    INSERT INTO duty_assignments (
        route_id, vehicle_id, driver_id, duty_date, shift_name,
        planned_start_time, planned_end_time, status, notes, created_at
    ) VALUES (
        1, ?, ?, ?, 'Morning Shift',
        '07:00:00.000000', '15:30:00.000000', 'scheduled',
        'Morning Anand Town Hall Route - Ready to Start', ?
    )
""", (v_id, d1_id, today_str, now_str))

assign_id = c.lastrowid
conn.commit()

print(f"Created scheduled duty #{assign_id} for Driver 1 (Vehicle {vehicle_row[1]}).")

# Verify what /api/v1/routes/assignments will return for Driver 1
rows = c.execute("""
    SELECT da.id, da.status, v.registration_number, r.route_name
    FROM duty_assignments da
    JOIN vehicles v ON da.vehicle_id = v.id
    JOIN routes r ON da.route_id = r.id
    WHERE da.driver_id = ? AND da.status IN ('scheduled', 'assigned')
""", (d1_id,)).fetchall()
print("Driver 1 Scheduled Duty:", rows)

