import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

# Remove fuel records 32 and 33
deleted = c.execute("DELETE FROM fuel_records WHERE id IN (32, 33)").rowcount
conn.commit()

print(f"Successfully deleted {deleted} records.")

print("\nRemaining fuel records for GJ-23-GA-1125:")
for r in c.execute("""
    SELECT f.id, f.fuel_date, f.liters_or_kg, f.cost_inr, f.cost_per_unit, f.odometer_km, f.receipt_number, v.registration_number 
    FROM fuel_records f 
    LEFT JOIN vehicles v ON f.vehicle_id = v.id 
    WHERE v.registration_number = 'GJ-23-GA-1125'
""").fetchall():
    print(r)

