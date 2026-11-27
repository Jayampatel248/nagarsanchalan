import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

print("Vehicles count by status:")
for r in c.execute("SELECT status, count(*) FROM vehicles GROUP BY status").fetchall():
    print(r)

print("\nTrips count by status:")
for r in c.execute("SELECT status, count(*) FROM trips GROUP BY status").fetchall():
    print(r)

print("\nDuty assignments count by status:")
for r in c.execute("SELECT status, count(*) FROM duty_assignments GROUP BY status").fetchall():
    print(r)

print("\nTotal drivers:")
print(c.execute("SELECT count(*) FROM users WHERE role = 'driver'").fetchone())

