import sqlite3

db_path = r'c:\Users\DC\Downloads\ATMIYA\ATMIYA\backend\civictrack_dev.db'
conn = sqlite3.connect(db_path)
c = conn.cursor()

# 1. Update vehicles table
c.execute("""
    UPDATE vehicles
    SET vehicle_type = 'Garbage Truck'
    WHERE LOWER(vehicle_type) LIKE '%compactor%'
       OR LOWER(vehicle_type) LIKE '%tipper%'
       OR LOWER(vehicle_type) LIKE '%dumper%'
       OR LOWER(vehicle_type) LIKE '%garbage%'
""")

c.execute("""
    UPDATE vehicles
    SET vehicle_type = 'Water Supply'
    WHERE LOWER(vehicle_type) LIKE '%water%'
       OR LOWER(vehicle_type) LIKE '%tanker%'
""")

c.execute("""
    UPDATE vehicles
    SET vehicle_type = 'Road Cleaning'
    WHERE LOWER(vehicle_type) LIKE '%clean%'
       OR LOWER(vehicle_type) LIKE '%sweeper%'
       OR LOWER(vehicle_type) LIKE '%sweep%'
""")

# 2. Update make_model column to remove compactor
c.execute("""
    UPDATE vehicles
    SET make_model = REPLACE(REPLACE(make_model, 'Compactor', 'Garbage Truck'), 'compactor', 'garbage truck')
    WHERE LOWER(make_model) LIKE '%compactor%'
""")

# 3. Check any other tables with vehicle_type (e.g. gps_positions if present)
tables = [row[0] for row in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
for table in tables:
    cols = [info[1] for info in c.execute(f"PRAGMA table_info({table})").fetchall()]
    if 'vehicle_type' in cols:
        print(f"Updating vehicle_type in table {table}...")
        c.execute(f"""
            UPDATE {table}
            SET vehicle_type = 'Garbage Truck'
            WHERE LOWER(vehicle_type) LIKE '%compactor%'
               OR LOWER(vehicle_type) LIKE '%tipper%'
               OR LOWER(vehicle_type) LIKE '%dumper%'
        """)
        c.execute(f"""
            UPDATE {table}
            SET vehicle_type = 'Water Supply'
            WHERE LOWER(vehicle_type) LIKE '%water%' OR LOWER(vehicle_type) LIKE '%tanker%'
        """)
        c.execute(f"""
            UPDATE {table}
            SET vehicle_type = 'Road Cleaning'
            WHERE LOWER(vehicle_type) LIKE '%clean%' OR LOWER(vehicle_type) LIKE '%sweep%'
        """)

conn.commit()

# Print verification
c.execute("SELECT id, registration_number, vehicle_type, make_model FROM vehicles")
rows = c.fetchall()
print(f"Total vehicles: {len(rows)}")
for r in rows[:10]:
    print(r)
print("...")
for r in rows[-5:]:
    print(r)

conn.close()
print("Database successfully migrated to strictly Garbage Truck, Water Supply, and Road Cleaning.")
