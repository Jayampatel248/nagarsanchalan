import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

d1_id = 3

# 1. Complete trip 79 so that Driver 1 has NO in_progress trip
c.execute("UPDATE trips SET status = 'completed', end_time = CURRENT_TIMESTAMP WHERE driver_id = ? AND status = 'in_progress'", (d1_id,))

# 2. Reset assignment 48 to 'scheduled'
c.execute("UPDATE duty_assignments SET status = 'scheduled' WHERE driver_id = ? AND id = 48", (d1_id,))

# 3. Mark vehicle 2 as available
c.execute("UPDATE vehicles SET status = 'available' WHERE id = 2")

conn.commit()

print("Trips in progress for Driver 1:")
print(c.execute("SELECT id, status FROM trips WHERE driver_id = ? AND status = 'in_progress'", (d1_id,)).fetchall())

print("\nAssignments scheduled for Driver 1:")
print(c.execute("SELECT id, status, shift_name, duty_date FROM duty_assignments WHERE driver_id = ? AND status = 'scheduled'", (d1_id,)).fetchall())

