from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    health,
    dashboard,
    admin_users,
    vehicles,
    drivers,
    wards,
    routes,
    trips,
    gps,
    alerts,
    operations,
)

api_router = APIRouter()

# Authentication routes
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# Health routes
api_router.include_router(health.router, tags=["Health"])

# Dashboard routes
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])

# Central Admin User Management & Approvals
api_router.include_router(admin_users.router, prefix="/admin", tags=["Admin Management"])

# Part 2 Core Fleet Management Modules
api_router.include_router(vehicles.router, prefix="/vehicles", tags=["Vehicles"])
api_router.include_router(drivers.router, prefix="/drivers", tags=["Drivers"])
api_router.include_router(wards.router, prefix="/wards", tags=["Wards & Service Points"])
api_router.include_router(routes.router, prefix="/routes", tags=["Routes & Duty Assignments"])
api_router.include_router(trips.router, prefix="/trips", tags=["Trips & Execution"])
api_router.include_router(gps.router, prefix="/gps", tags=["GPS Telemetry & Geofencing"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["Deviation Alerts"])

# Part 3 Additional Fleet Operations (Fuel, Maintenance, Breakdowns, Reports)
api_router.include_router(operations.router, prefix="/operations", tags=["Operations & Reports"])

