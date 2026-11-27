from app.database.session import SessionLocal
from app.models.fleet import DutyAssignment, Trip, Vehicle, Route
from app.models.user import User

db = SessionLocal()
print("USERS:")
for u in db.query(User).all():
    print(f"  ID={u.id}, email={u.email}, role={u.role}, approval={u.approval_status}")

print("\nDUTY ASSIGNMENTS:")
for d in db.query(DutyAssignment).all():
    print(f"  ID={d.id}, driver_id={d.driver_id}, vehicle_id={d.vehicle_id}, route_id={d.route_id}, date={d.duty_date}, status={d.status}")

print("\nTRIPS:")
for t in db.query(Trip).all():
    print(f"  ID={t.id}, assignment_id={t.assignment_id}, driver_id={t.driver_id}, vehicle_id={t.vehicle_id}, status={t.status}")

db.close()
