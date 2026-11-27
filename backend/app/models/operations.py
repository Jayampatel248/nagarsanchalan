from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class FuelRecord(Base):
    """
    Municipal vehicle fuel refill log with odometer and cost tracking.
    Includes rules-based anomaly detection fields.
    """
    __tablename__ = "fuel_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    fuel_date = Column(Date, nullable=False, index=True)
    fuel_type = Column(String(30), nullable=False, default="Diesel")  # 'Diesel', 'CNG', 'Petrol', 'Electric'
    liters_or_kg = Column(Float, nullable=False)
    cost_inr = Column(Float, nullable=False)
    cost_per_unit = Column(Float, nullable=False)
    odometer_km = Column(Float, nullable=False)
    receipt_number = Column(String(100), nullable=True)
    petrol_pump_name = Column(String(150), nullable=True, default="AMC Municipal Fuel Depot, Anand")
    notes = Column(Text, nullable=True)
    
    # Anomaly detection review flags
    is_anomaly = Column(Boolean, nullable=False, default=False)
    anomaly_reason = Column(String(255), nullable=True)  # e.g. 'Unusually high volume', 'Price outlier'
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    vehicle = relationship("Vehicle")
    driver = relationship("User", foreign_keys=[driver_id])
    reviewer = relationship("User", foreign_keys=[reviewed_by])


class MaintenanceRecord(Base):
    """
    Scheduled workshop maintenance, oil changes, tire replacement, and inspections.
    """
    __tablename__ = "maintenance_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    service_type = Column(String(100), nullable=False)  # 'Routine Service', 'Engine Oil Change', 'Brake Pad Replacement', 'Hydraulic System Overhaul'
    service_date = Column(Date, nullable=False, index=True)
    odometer_km = Column(Float, nullable=False)
    cost_inr = Column(Float, nullable=False, default=0.0)
    service_center = Column(String(150), nullable=False, default="AMC Central Workshop, Chikhodra")
    next_service_date = Column(Date, nullable=True)
    next_service_odometer = Column(Float, nullable=True)
    status = Column(String(30), nullable=False, default="completed")  # 'completed', 'scheduled', 'in_progress'
    notes = Column(Text, nullable=True)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    vehicle = relationship("Vehicle")


class BreakdownRecord(Base):
    """
    SOS Road breakdown incident log with replacement vehicle dispatch.
    """
    __tablename__ = "breakdown_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    reported_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    breakdown_location = Column(String(255), nullable=False)  # e.g. 'Near Anand Railway Station Circle'
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    breakdown_type = Column(String(100), nullable=False)  # 'Engine Overheat', 'Flat Tire', 'Hydraulic Failure', 'Electrical Issue'
    description = Column(Text, nullable=False)
    severity = Column(String(30), nullable=False, default="medium")  # 'low', 'medium', 'high', 'critical'
    status = Column(String(30), nullable=False, default="reported")  # 'reported', 'assigned_mechanic', 'under_repair', 'resolved'
    
    replacement_vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    vehicle = relationship("Vehicle", foreign_keys=[vehicle_id])
    driver = relationship("User", foreign_keys=[driver_id])
    replacement_vehicle = relationship("Vehicle", foreign_keys=[replacement_vehicle_id])

