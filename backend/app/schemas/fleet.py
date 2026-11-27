from typing import Optional, List
from datetime import datetime, date, time
from pydantic import BaseModel, Field


# --- Ward Schemas ---
class WardBase(BaseModel):
    ward_number: str
    ward_name: str
    zone: Optional[str] = "Central Zone"
    description: Optional[str] = None
    status: Optional[str] = "active"


class WardCreate(WardBase):
    pass


class WardUpdate(BaseModel):
    ward_name: Optional[str] = None
    zone: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class WardOut(WardBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- Service Point Schemas ---
class ServicePointBase(BaseModel):
    name: str
    ward_id: int
    address: Optional[str] = None
    point_type: Optional[str] = "waste_collection"
    latitude: float
    longitude: float
    geofence_radius: Optional[int] = 50
    status: Optional[str] = "active"


class ServicePointCreate(ServicePointBase):
    pass


class ServicePointUpdate(BaseModel):
    name: Optional[str] = None
    ward_id: Optional[int] = None
    address: Optional[str] = None
    point_type: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    geofence_radius: Optional[int] = None
    status: Optional[str] = None


class ServicePointOut(ServicePointBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- Vehicle Schemas ---
class VehicleBase(BaseModel):
    registration_number: str
    vehicle_type: str
    make_model: str
    fuel_type: Optional[str] = "Diesel"
    capacity: Optional[str] = None
    assigned_ward_id: Optional[int] = None
    status: Optional[str] = "available"


class VehicleCreate(VehicleBase):
    active_driver_id: Optional[int] = None


class VehicleUpdate(BaseModel):
    registration_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    make_model: Optional[str] = None
    fuel_type: Optional[str] = None
    capacity: Optional[str] = None
    assigned_ward_id: Optional[int] = None
    status: Optional[str] = None
    active_driver_id: Optional[int] = None


class VehicleOut(VehicleBase):
    id: int
    active_driver_id: Optional[int] = None
    active_driver_name: Optional[str] = None
    ward_name: Optional[str] = None
    total_km_moved: Optional[float] = 0.0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Driver Profile Schemas ---
class DriverProfileBase(BaseModel):
    license_number: str
    license_type: Optional[str] = "HMV / Commercial"
    license_expiry: date
    availability_status: Optional[str] = "available"
    assigned_vehicle_id: Optional[int] = None


class DriverProfileCreate(DriverProfileBase):
    user_id: int


class DriverProfileUpdate(BaseModel):
    license_number: Optional[str] = None
    license_type: Optional[str] = None
    license_expiry: Optional[date] = None
    availability_status: Optional[str] = None
    assigned_vehicle_id: Optional[int] = None


class DriverProfileOut(DriverProfileBase):
    id: int
    user_id: int
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    assigned_vehicle_reg: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- Route Schemas ---
class RouteCheckpointInput(BaseModel):
    service_point_id: int
    order_index: int


class RouteBase(BaseModel):
    route_name: str
    route_code: str
    ward_id: int
    description: Optional[str] = None
    estimated_distance_km: Optional[float] = 0.0
    estimated_duration_min: Optional[int] = 60
    corridor_buffer_meters: Optional[int] = 100
    status: Optional[str] = "active"


class RouteCreate(RouteBase):
    checkpoints: Optional[List[int]] = []  # list of service_point_ids in order


class RouteUpdate(BaseModel):
    route_name: Optional[str] = None
    description: Optional[str] = None
    estimated_distance_km: Optional[float] = None
    estimated_duration_min: Optional[int] = None
    corridor_buffer_meters: Optional[int] = None
    status: Optional[str] = None
    checkpoints: Optional[List[int]] = None


class RouteOut(RouteBase):
    id: int
    ward_name: Optional[str] = None
    checkpoints_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


# --- Duty Assignment Schemas ---
class DutyAssignmentBase(BaseModel):
    route_id: int
    vehicle_id: int
    driver_id: int
    duty_date: date
    shift_name: Optional[str] = "Morning Shift"
    planned_start_time: time
    planned_end_time: time
    status: Optional[str] = "scheduled"
    notes: Optional[str] = None


class DutyAssignmentCreate(DutyAssignmentBase):
    pass


class DutyAssignmentUpdate(BaseModel):
    duty_date: Optional[date] = None
    shift_name: Optional[str] = None
    planned_start_time: Optional[time] = None
    planned_end_time: Optional[time] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class DutyAssignmentOut(DutyAssignmentBase):
    id: int
    route_name: Optional[str] = None
    vehicle_reg: Optional[str] = None
    driver_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- Trip & GPS Schemas ---
class TripStartRequest(BaseModel):
    assignment_id: int
    start_lat: float
    start_lng: float
    is_simulated: Optional[bool] = False


class TripEndRequest(BaseModel):
    end_lat: float
    end_lng: float
    distance_km: Optional[float] = 0.0


class TripOut(BaseModel):
    id: int
    assignment_id: int
    vehicle_id: int
    vehicle_reg: Optional[str] = None
    driver_id: int
    driver_name: Optional[str] = None
    route_name: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    start_lat: Optional[float] = None
    start_lng: Optional[float] = None
    end_lat: Optional[float] = None
    end_lng: Optional[float] = None
    distance_km: float = 0.0
    status: str
    tracking_status: str
    is_simulated: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class GPSPointInput(BaseModel):
    trip_id: int
    vehicle_id: int
    latitude: float
    longitude: float
    speed_kmh: Optional[float] = 0.0
    heading_deg: Optional[float] = 0.0
    accuracy_m: Optional[float] = 5.0
    is_simulated: Optional[bool] = False


class GPSPointOut(BaseModel):
    id: int
    trip_id: int
    vehicle_id: int
    vehicle_reg: Optional[str] = None
    vehicle_type: Optional[str] = None
    driver_id: Optional[int] = None
    driver_name: Optional[str] = None
    route_name: Optional[str] = None
    latitude: float
    longitude: float
    speed_kmh: float = 0.0
    heading_deg: float = 0.0
    accuracy_m: float = 5.0
    timestamp: datetime
    is_simulated: bool = False

    class Config:
        from_attributes = True


class CheckpointVisitOut(BaseModel):
    id: int
    trip_id: int
    service_point_id: int
    service_point_name: Optional[str] = None
    arrival_time: Optional[datetime] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str

    class Config:
        from_attributes = True


class RouteDeviationAlertOut(BaseModel):
    id: int
    trip_id: int
    vehicle_id: int
    vehicle_reg: Optional[str] = None
    driver_id: int
    driver_name: Optional[str] = None
    latitude: float
    longitude: float
    deviation_distance_meters: float
    timestamp: datetime
    status: str
    notes: Optional[str] = None

    class Config:
        from_attributes = True

