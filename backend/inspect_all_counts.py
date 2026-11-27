from app.database.session import SessionLocal
from app.models.user import User
from app.models.fleet import (
    Vehicle, DriverProfile, Ward, ServicePoint, Route, DutyAssignment,
    Trip, GPSPoint, CheckpointVisit, RouteDeviationAlert
)
from app.models.operations import FuelRecord, MaintenanceRecord, BreakdownRecord

db = SessionLocal()
print("=== DATABASE RECORD COUNTS ===")
print("Drivers (Users):", db.query(User).filter(User.role == "driver").count())
print("Driver Profiles:", db.query(DriverProfile).count())
print("Vehicles:", db.query(Vehicle).count())
print("Wards:", db.query(Ward).count())
print("Service Points:", db.query(ServicePoint).count())
print("Routes:", db.query(Route).count())
print("Duty Assignments:", db.query(DutyAssignment).count())
print("Trips:", db.query(Trip).count())
print("GPS Points:", db.query(GPSPoint).count())
print("Checkpoint Visits:", db.query(CheckpointVisit).count())
print("Deviation Alerts:", db.query(RouteDeviationAlert).count())
print("Fuel Records:", db.query(FuelRecord).count())
print("Maintenance Records:", db.query(MaintenanceRecord).count())
print("Breakdown Records:", db.query(BreakdownRecord).count())

print("\n=== DRIVERS LIST ===")
for dp in db.query(DriverProfile).all():
    u = dp.user
    v = dp.assigned_vehicle
    print(f"ID={dp.id}, UserID={dp.user_id}, Name={u.full_name if u else 'N/A'}, Email={u.email if u else 'N/A'}, License={dp.license_number}, Vehicle={v.registration_number if v else 'None'}, Status={dp.availability_status}")

db.close()

