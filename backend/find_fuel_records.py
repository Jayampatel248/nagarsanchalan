import sqlite3

conn = sqlite3.connect('C:/ATMIYA/backend/civictrack_dev.db')
c = conn.cursor()

print("Searching fuel_records for vehicle GJ-23-GA-1125 or high cost:")
for r in c.execute("""
    SELECT f.id, f.fuel_date, f.liters_or_kg, f.cost_inr, f.cost_per_unit, f.odometer_km, f.receipt_number, v.registration_number 
    FROM fuel_records f 
    LEFT JOIN vehicles v ON f.vehicle_id = v.id 
    WHERE v.registration_number = 'GJ-23-GA-1125' OR f.cost_inr > 50000
""").fetchall():
    print(r)

