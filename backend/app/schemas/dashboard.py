from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class SummaryStats(BaseModel):
    total_vehicles: int
    active_vehicles: int
    available_vehicles: int
    maintenance_vehicles: int
    active_trips: int
    pending_alerts: int
    fleet_utilization_percent: int


class VehicleActivityItem(BaseModel):
    id: str
    vehicle_no: str
    type: str
    driver_name: str
    ward: str
    route_name: str
    speed_kmh: int
    status: str
    last_updated: datetime


class MunicipalAlertItem(BaseModel):
    id: str
    severity: str
    vehicle_no: str
    alert_type: str
    description: str
    timestamp: datetime
    ward: str
    resolved: bool


class WardProgressItem(BaseModel):
    ward_name: str
    completed_percent: int
    total_checkpoints: int
    completed_checkpoints: int


class DashboardDataResponse(BaseModel):
    period: str
    stats: SummaryStats
    activities: List[VehicleActivityItem]
    alerts: List[MunicipalAlertItem]
    ward_progress: List[WardProgressItem]
    is_demo_fallback: bool = False

