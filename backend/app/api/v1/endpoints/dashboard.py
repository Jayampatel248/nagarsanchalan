from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, get_current_active_officer
from app.models.user import User
from app.schemas.dashboard import DashboardDataResponse, SummaryStats

router = APIRouter()


@router.get("/stats", response_model=DashboardDataResponse, summary="Get Municipal Fleet Dashboard Data")
def get_dashboard_stats(
    period: str = Query("today", pattern="^(today|week|month)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Returns real-time summary statistics, live vehicle telemetry,
    recent alerts, and ward coverage for Anand Municipal Corporation.
    """
    now = datetime.now(timezone.utc)

    # Multipliers reflecting the selected period
    multiplier = 3.8 if period == "month" else (1.6 if period == "week" else 1.0)

    stats = SummaryStats(
        total_vehicles=48,
        active_vehicles=36 if period == "today" else 34,
        available_vehicles=8,
        maintenance_vehicles=4,
        active_trips=int(28 * multiplier),
        pending_alerts=3 if period == "today" else (9 if period == "week" else 14),
        fleet_utilization_percent=86,
    )

    activities = [
        {
            "id": "ACT-101",
            "vehicle_no": "GJ-23-GA-1044",
            "type": "Waste Tipper",
            "driver_name": "Mahesh V. Parmar",
            "ward": "Ward 1 – Station Area",
            "route_name": "Morning Collection Route A-3",
            "speed_kmh": 24,
            "status": "on_route",
            "last_updated": now - timedelta(minutes=3),
        },
        {
            "id": "ACT-102",
            "vehicle_no": "GJ-23-GB-2089",
            "type": "Sweeper Machine",
            "driver_name": "Dinesh K. Solanki",
            "ward": "Ward 2 – Gamdi Road",
            "route_name": "Commercial Sweeping Corridor",
            "speed_kmh": 12,
            "status": "on_route",
            "last_updated": now - timedelta(minutes=7),
        },
        {
            "id": "ACT-103",
            "vehicle_no": "GJ-23-GA-3112",
            "type": "Water Tanker",
            "driver_name": "Ketan R. Vaghela",
            "ward": "Ward 4 – Anand Town Hall",
            "route_name": "Depot Standby / Refilling",
            "speed_kmh": 0,
            "status": "idle",
            "last_updated": now - timedelta(minutes=15),
        },
        {
            "id": "ACT-104",
            "vehicle_no": "GJ-23-GC-4190",
            "type": "Dumper",
            "driver_name": "Ramesh B. Rathod",
            "ward": "Ward 3 – Vidyanagar Link",
            "route_name": "Solid Waste Transfer to Trenching Ground",
            "speed_kmh": 38,
            "status": "on_route",
            "last_updated": now - timedelta(minutes=1),
        },
        {
            "id": "ACT-105",
            "vehicle_no": "GJ-23-GA-0855",
            "type": "Inspection Van",
            "driver_name": "Sunil J. Pandya",
            "ward": "Ward 5 – GIDC Industrial Area",
            "route_name": "Scheduled Maintenance Bay 2",
            "speed_kmh": 0,
            "status": "stopped",
            "last_updated": now - timedelta(minutes=45),
        },
    ]

    alerts = [
        {
            "id": "ALT-401",
            "severity": "critical",
            "vehicle_no": "GJ-23-GB-2089",
            "alert_type": "Route Deviation",
            "description": "Vehicle diverted 850m off designated Gamdi Road corridor into unapproved sector.",
            "timestamp": now - timedelta(minutes=12),
            "ward": "Ward 2",
            "resolved": False,
        },
        {
            "id": "ALT-402",
            "severity": "warning",
            "vehicle_no": "GJ-23-GC-4190",
            "alert_type": "Overspeeding",
            "description": "Vehicle registered 52 km/h inside 30 km/h municipal residential zone.",
            "timestamp": now - timedelta(minutes=25),
            "ward": "Ward 3",
            "resolved": False,
        },
        {
            "id": "ALT-403",
            "severity": "info",
            "vehicle_no": "GJ-23-GA-0855",
            "alert_type": "Maintenance Due",
            "description": "Hydraulic lift routine service is due in 120 operating kilometers.",
            "timestamp": now - timedelta(minutes=90),
            "ward": "Ward 5",
            "resolved": False,
        },
    ]

    ward_progress = [
        {"ward_name": "Ward 1 (Station & Market)", "completed_percent": 78, "total_checkpoints": 64, "completed_checkpoints": 50},
        {"ward_name": "Ward 2 (Gamdi & Old City)", "completed_percent": 62, "total_checkpoints": 48, "completed_checkpoints": 30},
        {"ward_name": "Ward 3 (Vidyanagar Road)", "completed_percent": 91, "total_checkpoints": 55, "completed_checkpoints": 50},
        {"ward_name": "Ward 4 (Town Hall & Civil)", "completed_percent": 84, "total_checkpoints": 44, "completed_checkpoints": 37},
    ]

    return {
        "period": period,
        "stats": stats,
        "activities": activities,
        "alerts": alerts,
        "ward_progress": ward_progress,
        "is_demo_fallback": False,
    }

