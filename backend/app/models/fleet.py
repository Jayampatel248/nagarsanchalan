from datetime import datetime, date, time
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Time, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Ward(Base):
    """
    Municipal Ward boundary and division in Anand Municipal Corporation.
    """
    __tablename__ = "wards"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    ward_number = Column(String(20), unique=True, index=True, nullable=False)
    ward_name = Column(String(100), nullable=False)
    zone = Column(String(50), nullable=True, default="Central Zone")
    description = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="active")  # 'active', 'inactive'
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    service_points = relationship("ServicePoint", back_populates="ward", cascade="all, delete-orphan")
    vehicles = relationship("Vehicle", back_populates="ward")
    routes = relationship("Route", back_populates="ward")


class ServicePoint(Base):
    """
    Service point, collection bin, transfer station, or checkpoint in a ward.
    """
    __tablename__ = "service_points"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    ward_id = Column(Integer, ForeignKey("wards.id"), nullable=False, index=True)
    address = Column(String(255), nullable=True)
    point_type = Column(String(50), nullable=False, default="waste_collection")  # 'waste_collection', 'depot', 'landfill', 'transfer_station'
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geofence_radius = Column(Integer, nullable=False, default=50)  # meters
    status = Column(String(20), nullable=False, default="active")  # 'active', 'inactive'
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    ward = relationship("Ward", back_populates="service_points")
    route_points = relationship("RouteServicePoint", back_populates="service_point")


class Vehicle(Base):
    """
    Municipal vehicle entity for Anand Municipal Corporation fleet.
    """
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    registration_number = Column(String(50), unique=True, index=True, nullable=False)
    vehicle_type = Column(String(50), nullable=False)  # 'Garbage Tipper', 'Compactor', 'Water Tanker', 'Dumper Placer', 'Street Sweeper'
    make_model = Column(String(100), nullable=False)
    fuel_type = Column(String(30), nullable=False, default="Diesel")  # 'Diesel', 'CNG', 'Electric', 'Petrol'
    capacity = Column(String(50), nullable=True)
    assigned_ward_id = Column(Integer, ForeignKey("wards.id"), nullable=True)
    status = Column(String(30), nullable=False, default="available")  # 'available', 'on_duty', 'maintenance', 'inactive'
    active_driver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    ward = relationship("Ward", back_populates="vehicles")
    active_driver = relationship("User", foreign_keys=[active_driver_id])
    assignments = relationship("DutyAssignment", back_populates="vehicle")
    trips = relationship("Trip", back_populates="vehicle")


class DriverProfile(Base):
    """
    Driver-specific details linked to a User account with driver role.
    """
    __tablename__ = "driver_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False, index=True)
    license_number = Column(String(50), unique=True, index=True, nullable=False)
    license_type = Column(String(50), nullable=False, default="HMV / Commercial")
    license_expiry = Column(Date, nullable=False)
    availability_status = Column(String(30), nullable=False, default="available")  # 'available', 'on_duty', 'off_duty'
    assigned_vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", foreign_keys=[user_id])
    assigned_vehicle = relationship("Vehicle", foreign_keys=[assigned_vehicle_id])


class Route(Base):
    """
    Scheduled municipal operational route containing ordered checkpoints.
    """
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    route_name = Column(String(150), nullable=False)
    route_code = Column(String(50), unique=True, index=True, nullable=False)
    ward_id = Column(Integer, ForeignKey("wards.id"), nullable=False, index=True)
    description = Column(Text, nullable=True)
    estimated_distance_km = Column(Float, nullable=True, default=0.0)
    estimated_duration_min = Column(Integer, nullable=True, default=60)
    corridor_buffer_meters = Column(Integer, nullable=False, default=100)  # geofence corridor
    status = Column(String(20), nullable=False, default="active")  # 'active', 'inactive'
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    ward = relationship("Ward", back_populates="routes")
    route_service_points = relationship("RouteServicePoint", back_populates="route", order_by="RouteServicePoint.order_index", cascade="all, delete-orphan")
    assignments = relationship("DutyAssignment", back_populates="route")


class RouteServicePoint(Base):
    """
    Association table defining ordered checkpoint sequence along a Route.
    """
    __tablename__ = "route_service_points"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    route_id = Column(Integer, ForeignKey("routes.id"), nullable=False, index=True)
    service_point_id = Column(Integer, ForeignKey("service_points.id"), nullable=False, index=True)
    order_index = Column(Integer, nullable=False, default=0)

    route = relationship("Route", back_populates="route_service_points")
    service_point = relationship("ServicePoint", back_populates="route_points")


class DutyAssignment(Base):
    """
    Assignment of vehicle, driver, and route for a scheduled date and shift.
    """
    __tablename__ = "duty_assignments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    route_id = Column(Integer, ForeignKey("routes.id"), nullable=False, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    duty_date = Column(Date, nullable=False, index=True)
    shift_name = Column(String(50), nullable=False, default="Morning Shift")  # 'Morning Shift', 'Afternoon Shift', 'Night Shift'
    planned_start_time = Column(Time, nullable=False)
    planned_end_time = Column(Time, nullable=False)
    status = Column(String(30), nullable=False, default="scheduled")  # 'scheduled', 'assigned', 'in_progress', 'completed', 'cancelled'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    route = relationship("Route", back_populates="assignments")
    vehicle = relationship("Vehicle", back_populates="assignments")
    driver = relationship("User", foreign_keys=[driver_id])
    trips = relationship("Trip", back_populates="assignment")


class Trip(Base):
    """
    Execution run of a DutyAssignment, with start/stop times and tracking telemetry.
    """
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    assignment_id = Column(Integer, ForeignKey("duty_assignments.id"), nullable=False, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    start_time = Column(DateTime(timezone=True), nullable=True)
    end_time = Column(DateTime(timezone=True), nullable=True)
    start_lat = Column(Float, nullable=True)
    start_lng = Column(Float, nullable=True)
    end_lat = Column(Float, nullable=True)
    end_lng = Column(Float, nullable=True)
    distance_km = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="not_started")  # 'not_started', 'in_progress', 'completed', 'cancelled'
    tracking_status = Column(String(30), nullable=False, default="active")  # 'active', 'paused', 'completed'
    is_simulated = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    assignment = relationship("DutyAssignment", back_populates="trips")
    vehicle = relationship("Vehicle", back_populates="trips")
    driver = relationship("User", foreign_keys=[driver_id])
    gps_points = relationship("GPSPoint", back_populates="trip", cascade="all, delete-orphan")
    checkpoint_visits = relationship("CheckpointVisit", back_populates="trip", cascade="all, delete-orphan")
    deviation_alerts = relationship("RouteDeviationAlert", back_populates="trip", cascade="all, delete-orphan")


class GPSPoint(Base):
    """
    High-frequency breadcrumb location point streamed from vehicle device or simulator.
    """
    __tablename__ = "gps_points"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=False, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    speed_kmh = Column(Float, nullable=True, default=0.0)
    heading_deg = Column(Float, nullable=True, default=0.0)
    accuracy_m = Column(Float, nullable=True, default=5.0)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    is_simulated = Column(Boolean, nullable=False, default=False)

    trip = relationship("Trip", back_populates="gps_points")


class CheckpointVisit(Base):
    """
    Record of whether and when a vehicle entered the geofence radius of a service point on a trip.
    """
    __tablename__ = "checkpoint_visits"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=False, index=True)
    service_point_id = Column(Integer, ForeignKey("service_points.id"), nullable=False, index=True)
    arrival_time = Column(DateTime(timezone=True), nullable=True)
    departure_time = Column(DateTime(timezone=True), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    accuracy_m = Column(Float, nullable=True)
    status = Column(String(30), nullable=False, default="pending")  # 'pending', 'reached', 'missed'

    trip = relationship("Trip", back_populates="checkpoint_visits")
    service_point = relationship("ServicePoint")


class RouteDeviationAlert(Base):
    """
    Alert triggered when vehicle travels outside the configured route corridor buffer.
    """
    __tablename__ = "route_deviation_alerts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=False, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    deviation_distance_meters = Column(Float, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    status = Column(String(30), nullable=False, default="unacknowledged")  # 'unacknowledged', 'acknowledged', 'resolved'
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)

    trip = relationship("Trip", back_populates="deviation_alerts")
    vehicle = relationship("Vehicle")
    driver = relationship("User", foreign_keys=[driver_id])
    resolver = relationship("User", foreign_keys=[resolved_by])

