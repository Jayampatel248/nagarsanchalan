from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel


# --- Fuel Schemas ---
class FuelRecordBase(BaseModel):
    vehicle_id: int
    driver_id: Optional[int] = None
    fuel_date: date
    fuel_type: Optional[str] = "Diesel"
    liters_or_kg: float
    cost_inr: float
    odometer_km: Optional[float] = 0.0
    receipt_number: Optional[str] = None
    petrol_pump_name: Optional[str] = "AMC Municipal Fuel Depot, Anand"
    notes: Optional[str] = None


class FuelRecordCreate(FuelRecordBase):
    pass


class FuelRecordOut(FuelRecordBase):
    id: int
    cost_per_unit: float
    total_km_moved: Optional[float] = 0.0
    is_anomaly: bool = False
    anomaly_reason: Optional[str] = None
    vehicle_reg: Optional[str] = None
    driver_name: Optional[str] = None
    is_demo: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# --- Maintenance Schemas ---
class MaintenanceRecordBase(BaseModel):
    vehicle_id: int
    service_type: str
    service_date: date
    odometer_km: Optional[float] = 0.0
    cost_inr: float = 0.0
    service_center: Optional[str] = "AMC Central Workshop, Chikhodra"
    next_service_date: Optional[date] = None
    next_service_odometer: Optional[float] = None
    status: Optional[str] = "completed"
    notes: Optional[str] = None


class MaintenanceRecordCreate(MaintenanceRecordBase):
    pass


class MaintenanceRecordUpdate(BaseModel):
    vehicle_id: Optional[int] = None
    service_type: Optional[str] = None
    service_date: Optional[date] = None
    cost_inr: Optional[float] = None
    service_center: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class MaintenanceRecordOut(MaintenanceRecordBase):
    id: int
    vehicle_reg: Optional[str] = None
    is_demo: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# --- Breakdown Schemas ---
class BreakdownRecordBase(BaseModel):
    vehicle_id: int
    breakdown_location: str
    breakdown_type: str
    description: str
    severity: Optional[str] = "medium"
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class BreakdownRecordCreate(BreakdownRecordBase):
    driver_id: Optional[int] = None


class BreakdownResolveRequest(BaseModel):
    resolution_notes: str
    replacement_vehicle_id: Optional[int] = None


class BreakdownRecordOut(BreakdownRecordBase):
    id: int
    driver_id: int
    driver_name: Optional[str] = None
    vehicle_reg: Optional[str] = None
    reported_at: datetime
    status: str
    replacement_vehicle_id: Optional[int] = None
    replacement_vehicle_reg: Optional[str] = None
    resolved_at: Optional[datetime] = None
    resolution_notes: Optional[str] = None
    is_demo: bool = False

    class Config:
        from_attributes = True


# --- Reports Summary Schema ---
class FleetReportSummary(BaseModel):
    total_vehicles: int
    active_vehicles: int
    available_vehicles: int
    maintenance_vehicles: int
    total_drivers: int
    active_drivers: int
    trips_completed: int
    trips_in_progress: int
    total_distance_km: float
    total_fuel_liters: float
    total_fuel_expenditure_inr: float
    total_maintenance_expenditure_inr: float
    total_alerts_count: int
    unresolved_alerts_count: int
    fleet_utilization_percent: float

