import sqlite3
import datetime

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

print("duty_assignments columns:")
for col in c.execute("PRAGMA table_info(duty_assignments)").fetchall():
    print(col)

print("\ntrips columns:")
for col in c.execute("PRAGMA table_info(trips)").fetchall():
    print(col)

print("\nAll assignments for Driver 1 (id=3):")
for row in c.execute("SELECT * FROM duty_assignments WHERE driver_id = 3").fetchall():
    print(row)
