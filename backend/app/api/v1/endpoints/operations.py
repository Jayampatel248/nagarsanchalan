from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.operations import FuelRecord, MaintenanceRecord, BreakdownRecord
from app.models.fleet import Vehicle, DriverProfile, Trip, RouteDeviationAlert
from app.models.user import User
from app.schemas.operations import (
    FuelRecordCreate, FuelRecordOut,
    MaintenanceRecordCreate, MaintenanceRecordUpdate, MaintenanceRecordOut,
    BreakdownRecordCreate, BreakdownResolveRequest, BreakdownRecordOut,
    FleetReportSummary
)
from app.api.deps import get_current_active_user, get_current_active_officer

router = APIRouter()


# ============================================================================
# 1. FUEL MANAGEMENT & ANOMALY DETECTION
# ============================================================================

@router.get("/fuel", response_model=List[FuelRecordOut])
def get_fuel_records(
    vehicle_id: Optional[int] = None,
    anomalies_only: Optional[bool] = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    List municipal vehicle fuel refills.
    """
    query = db.query(FuelRecord)
    if vehicle_id:
        query = query.filter(FuelRecord.vehicle_id == vehicle_id)
    if anomalies_only:
        query = query.filter(FuelRecord.is_anomaly == True)

    records = query.order_by(FuelRecord.fuel_date.desc(), FuelRecord.id.desc()).all()
    km_by_veh = dict(
        db.query(Trip.vehicle_id, func.sum(Trip.distance_km))
        .group_by(Trip.vehicle_id)
        .all()
    )
    results = []
    for r in records:
        v = r.vehicle
        d = r.driver
        km_moved = round(float(km_by_veh.get(r.vehicle_id, 0.0) or 0.0), 1)
        results.append(
            FuelRecordOut(
                id=r.id,
                vehicle_id=r.vehicle_id,
                driver_id=r.driver_id,
                fuel_date=r.fuel_date,
                fuel_type=r.fuel_type,
                liters_or_kg=r.liters_or_kg,
                cost_inr=r.cost_inr,
                cost_per_unit=r.cost_per_unit,
                total_km_moved=km_moved,
                odometer_km=r.odometer_km,
                receipt_number=r.receipt_number,
                petrol_pump_name=r.petrol_pump_name,
                notes=r.notes,
                is_anomaly=r.is_anomaly,
                anomaly_reason=r.anomaly_reason,
                vehicle_reg=v.registration_number if v else None,
                driver_name=d.full_name if d else None,
                is_demo=r.is_demo,
                created_at=r.created_at,
            )
        )
    return results


@router.post("/fuel", response_model=FuelRecordOut, status_code=status.HTTP_201_CREATED)
def create_fuel_record(
    payload: FuelRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Add fuel entry with transparent rules-based anomaly detection:
    - Liters > 80 for tippers / light vehicles
    - Abrupt odometer regression (< previous reading)
    - Unusual cost per liter (< 70 or > 120 INR)
    """
    vehicle = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    if payload.liters_or_kg <= 0 or payload.cost_inr <= 0:
        raise HTTPException(status_code=400, detail="Volume and cost must be positive numbers.")

    cost_per_unit = round(payload.cost_inr / payload.liters_or_kg, 2)
    driver_id = payload.driver_id or (current_user.id if current_user.role == "driver" else None)

    # Anomaly checks
    is_anomaly = False
    anomaly_reasons = []

    if cost_per_unit < 70.0 or cost_per_unit > 130.0:
        is_anomaly = True
        anomaly_reasons.append(f"Price anomaly: ₹{cost_per_unit}/unit outside standard range.")

    if payload.liters_or_kg > 120.0:
        is_anomaly = True
        anomaly_reasons.append(f"High volume: {payload.liters_or_kg}L exceeds standard single tank refill.")

    # Check previous odometer if provided
    if payload.odometer_km and payload.odometer_km > 0:
        prev = db.query(FuelRecord).filter(FuelRecord.vehicle_id == vehicle.id).order_by(FuelRecord.fuel_date.desc(), FuelRecord.id.desc()).first()
        if prev and prev.odometer_km and payload.odometer_km < prev.odometer_km:
            is_anomaly = True
            anomaly_reasons.append(f"Odometer rollback: {payload.odometer_km} km is less than previous {prev.odometer_km} km.")

    rec = FuelRecord(
        vehicle_id=payload.vehicle_id,
        driver_id=driver_id,
        fuel_date=payload.fuel_date,
        fuel_type=payload.fuel_type or vehicle.fuel_type or "Diesel",
        liters_or_kg=payload.liters_or_kg,
        cost_inr=payload.cost_inr, 
        cost_per_unit=cost_per_unit,
        odometer_km=payload.odometer_km or 0.0,
        receipt_number=payload.receipt_number,
        petrol_pump_name=payload.petrol_pump_name,
        notes=payload.notes,
        is_anomaly=is_anomaly,
        anomaly_reason="; ".join(anomaly_reasons) if anomaly_reasons else None,
        is_demo=False,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)

    km_moved = round(float(db.query(func.sum(Trip.distance_km)).filter(Trip.vehicle_id == rec.vehicle_id).scalar() or 0.0), 1)
    return FuelRecordOut(
        id=rec.id,
        vehicle_id=rec.vehicle_id,
        driver_id=rec.driver_id,
        fuel_date=rec.fuel_date,
        fuel_type=rec.fuel_type,
        liters_or_kg=rec.liters_or_kg,
        cost_inr=rec.cost_inr,
        cost_per_unit=rec.cost_per_unit,
        total_km_moved=km_moved,
        odometer_km=rec.odometer_km,
        receipt_number=rec.receipt_number,
        petrol_pump_name=rec.petrol_pump_name,
        notes=rec.notes,
        is_anomaly=rec.is_anomaly,
        anomaly_reason=rec.anomaly_reason,
        vehicle_reg=vehicle.registration_number,
        driver_name=current_user.full_name,
        is_demo=rec.is_demo,
        created_at=rec.created_at,
    )


# ============================================================================
# 2. MAINTENANCE MANAGEMENT
# ============================================================================

@router.get("/maintenance", response_model=List[MaintenanceRecordOut])
def get_maintenance_records(
    vehicle_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    List municipal workshop service and maintenance records.
    """
    query = db.query(MaintenanceRecord)
    if vehicle_id:
        query = query.filter(MaintenanceRecord.vehicle_id == vehicle_id)

    records = query.order_by(MaintenanceRecord.service_date.desc(), MaintenanceRecord.id.desc()).all()
    results = []
    for r in records:
        v = r.vehicle
        results.append(
            MaintenanceRecordOut(
                id=r.id,
                vehicle_id=r.vehicle_id,
                service_type=r.service_type,
                service_date=r.service_date,
                odometer_km=r.odometer_km,
                cost_inr=r.cost_inr,
                service_center=r.service_center,
                next_service_date=r.next_service_date,
                next_service_odometer=r.next_service_odometer,
                status=r.status,
                notes=r.notes,
                vehicle_reg=v.registration_number if v else None,
                is_demo=r.is_demo,
                created_at=r.created_at,
            )
        )
    return results


@router.post("/maintenance", response_model=MaintenanceRecordOut, status_code=status.HTTP_201_CREATED)
def create_maintenance_record(
    payload: MaintenanceRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Log workshop service or schedule routine maintenance.
    """
    vehicle = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    rec = MaintenanceRecord(
        vehicle_id=payload.vehicle_id,
        service_type=payload.service_type,
        service_date=payload.service_date,
        odometer_km=payload.odometer_km or 0.0,
        cost_inr=payload.cost_inr or 0.0,
        service_center=payload.service_center or "AMC Central Workshop, Chikhodra",
        next_service_date=payload.next_service_date,
        next_service_odometer=payload.next_service_odometer,
        status=payload.status or "completed",
        notes=payload.notes,
        is_demo=False,
    )
    db.add(rec)

    # If status is in_progress, mark vehicle under maintenance
    if payload.status == "in_progress":
        vehicle.status = "maintenance"

    db.commit()
    db.refresh(rec)

    return MaintenanceRecordOut(
        id=rec.id,
        vehicle_id=rec.vehicle_id,
        service_type=rec.service_type,
        service_date=rec.service_date,
        odometer_km=rec.odometer_km or 0.0,
        cost_inr=rec.cost_inr,
        service_center=rec.service_center,
        next_service_date=rec.next_service_date,
        next_service_odometer=rec.next_service_odometer,
        status=rec.status,
        notes=rec.notes,
        vehicle_reg=vehicle.registration_number,
        is_demo=rec.is_demo,
        created_at=rec.created_at,
    )


@router.put("/maintenance/{record_id}", response_model=MaintenanceRecordOut)
def update_maintenance_record(
    record_id: int,
    payload: MaintenanceRecordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Update an existing maintenance record (e.g. status, cost, service type, notes).
    """
    rec = db.query(MaintenanceRecord).filter(MaintenanceRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Maintenance record not found.")

    if payload.vehicle_id is not None:
        rec.vehicle_id = payload.vehicle_id
    if payload.service_type is not None:
        rec.service_type = payload.service_type
    if payload.service_date is not None:
        rec.service_date = payload.service_date
    if payload.cost_inr is not None:
        rec.cost_inr = payload.cost_inr
    if payload.service_center is not None:
        rec.service_center = payload.service_center
    if payload.status is not None:
        rec.status = payload.status
        if payload.status == "completed" and rec.vehicle and rec.vehicle.status == "maintenance":
            rec.vehicle.status = "available"
        elif payload.status == "in_progress" and rec.vehicle:
            rec.vehicle.status = "maintenance"
    if payload.notes is not None:
        rec.notes = payload.notes

    db.commit()
    db.refresh(rec)
    v = rec.vehicle
    return MaintenanceRecordOut(
        id=rec.id,
        vehicle_id=rec.vehicle_id,
        service_type=rec.service_type,
        service_date=rec.service_date,
        odometer_km=rec.odometer_km or 0.0,
        cost_inr=rec.cost_inr,
        service_center=rec.service_center,
        next_service_date=rec.next_service_date,
        next_service_odometer=rec.next_service_odometer,
        status=rec.status,
        notes=rec.notes,
        vehicle_reg=v.registration_number if v else None,
        is_demo=rec.is_demo,
        created_at=rec.created_at,
    )


# ============================================================================
# 3. BREAKDOWN & REPLACEMENT MANAGEMENT
# ============================================================================

@router.get("/breakdowns", response_model=List[BreakdownRecordOut])
def get_breakdowns(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List road breakdown incidents.
    """
    query = db.query(BreakdownRecord)
    if current_user.role == "driver":
        query = query.filter(BreakdownRecord.driver_id == current_user.id)
    elif status and status != "all":
        query = query.filter(BreakdownRecord.status == status)

    records = query.order_by(BreakdownRecord.reported_at.desc(), BreakdownRecord.id.desc()).all()
    results = []
    for b in records:
        v = b.vehicle
        d = b.driver
        rep_v = b.replacement_vehicle
        results.append(
            BreakdownRecordOut(
                id=b.id,
                vehicle_id=b.vehicle_id,
                driver_id=b.driver_id,
                breakdown_location=b.breakdown_location,
                breakdown_type=b.breakdown_type,
                description=b.description,
                severity=b.severity,
                latitude=b.latitude,
                longitude=b.longitude,
                driver_name=d.full_name if d else None,
                vehicle_reg=v.registration_number if v else None,
                reported_at=b.reported_at,
                status=b.status,
                replacement_vehicle_id=b.replacement_vehicle_id,
                replacement_vehicle_reg=rep_v.registration_number if rep_v else None,
                resolved_at=b.resolved_at,
                resolution_notes=b.resolution_notes,
                is_demo=b.is_demo,
            )
        )
    return results


@router.post("/breakdowns", response_model=BreakdownRecordOut, status_code=status.HTTP_201_CREATED)
def report_breakdown(
    payload: BreakdownRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Report an emergency breakdown from the field.
    Sets vehicle status to 'maintenance'.
    """
    vehicle = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    driver_id = payload.driver_id or current_user.id

    rec = BreakdownRecord(
        vehicle_id=payload.vehicle_id,
        driver_id=driver_id,
        breakdown_location=payload.breakdown_location,
        breakdown_type=payload.breakdown_type,
        description=payload.description,
        severity=payload.severity or "medium",
        latitude=payload.latitude,
        longitude=payload.longitude,
        status="reported",
        is_demo=False,
    )
    vehicle.status = "maintenance"
    db.add(rec)
    db.commit()
    db.refresh(rec)

    return BreakdownRecordOut(
        id=rec.id,
        vehicle_id=rec.vehicle_id,
        driver_id=rec.driver_id,
        breakdown_location=rec.breakdown_location,
        breakdown_type=rec.breakdown_type,
        description=rec.description,
        severity=rec.severity,
        latitude=rec.latitude,
        longitude=rec.longitude,
        driver_name=current_user.full_name,
        vehicle_reg=vehicle.registration_number,
        reported_at=rec.reported_at,
        status=rec.status,
        replacement_vehicle_id=None,
        replacement_vehicle_reg=None,
        resolved_at=None,
        resolution_notes=None,
        is_demo=rec.is_demo,
    )


@router.post("/breakdowns/{breakdown_id}/resolve", response_model=BreakdownRecordOut)
def resolve_breakdown(
    breakdown_id: int,
    payload: BreakdownResolveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Resolve breakdown and optionally assign a replacement vehicle to the driver.
    """
    b = db.query(BreakdownRecord).filter(BreakdownRecord.id == breakdown_id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Breakdown record not found.")

    b.status = "resolved"
    b.resolved_at = datetime.utcnow()
    b.resolution_notes = payload.resolution_notes
    if payload.replacement_vehicle_id:
        b.replacement_vehicle_id = payload.replacement_vehicle_id
        # Mark replacement vehicle as on duty
        rep_v = db.query(Vehicle).filter(Vehicle.id == payload.replacement_vehicle_id).first()
        if rep_v:
            rep_v.status = "on_duty"
            rep_v.active_driver_id = b.driver_id

    # Restore broken vehicle to available
    v = db.query(Vehicle).filter(Vehicle.id == b.vehicle_id).first()
    if v:
        v.status = "available"

    db.commit()
    db.refresh(b)

    return BreakdownRecordOut(
        id=b.id,
        vehicle_id=b.vehicle_id,
        driver_id=b.driver_id,
        breakdown_location=b.breakdown_location,
        breakdown_type=b.breakdown_type,
        description=b.description,
        severity=b.severity,
        latitude=b.latitude,
        longitude=b.longitude,
        driver_name=b.driver.full_name if b.driver else None,
        vehicle_reg=v.registration_number if v else None,
        reported_at=b.reported_at,
        status=b.status,
        replacement_vehicle_id=b.replacement_vehicle_id,
        replacement_vehicle_reg=b.replacement_vehicle.registration_number if b.replacement_vehicle else None,
        resolved_at=b.resolved_at,
        resolution_notes=b.resolution_notes,
        is_demo=b.is_demo,
    )


# ============================================================================
# 4. COMPREHENSIVE MUNICIPAL REPORTS & ANALYTICS
# ============================================================================

@router.get("/reports/summary", response_model=FleetReportSummary)
def get_reports_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_officer),
):
    """
    Dynamic analytics calculated strictly from real database tables.
    """
    total_vehicles = db.query(Vehicle).count()
    active_vehicles = db.query(Vehicle).filter(Vehicle.status == "on_duty").count()
    available_vehicles = db.query(Vehicle).filter(Vehicle.status == "available").count()
    maintenance_vehicles = db.query(Vehicle).filter(Vehicle.status == "maintenance").count()

    total_drivers = db.query(DriverProfile).count()
    active_drivers = db.query(DriverProfile).filter(DriverProfile.availability_status == "on_duty").count()

    trips_completed = db.query(Trip).filter(Trip.status == "completed").count()
    trips_in_progress = db.query(Trip).filter(Trip.status == "in_progress").count()

    dist_sum = db.query(func.sum(Trip.distance_km)).scalar() or 0.0
    fuel_liters = db.query(func.sum(FuelRecord.liters_or_kg)).scalar() or 0.0
    fuel_cost = db.query(func.sum(FuelRecord.cost_inr)).scalar() or 0.0
    maint_cost = db.query(func.sum(MaintenanceRecord.cost_inr)).scalar() or 0.0

    total_alerts = db.query(RouteDeviationAlert).count()
    unresolved_alerts = db.query(RouteDeviationAlert).filter(RouteDeviationAlert.status != "resolved").count()

    utilization = round((active_vehicles / max(1, total_vehicles)) * 100, 1)

    return FleetReportSummary(
        total_vehicles=total_vehicles,
        active_vehicles=active_vehicles,
        available_vehicles=available_vehicles,
        maintenance_vehicles=maintenance_vehicles,
        total_drivers=total_drivers,
        active_drivers=active_drivers,
        trips_completed=trips_completed,
        trips_in_progress=trips_in_progress,
        total_distance_km=round(float(dist_sum), 2),
        total_fuel_liters=round(float(fuel_liters), 2),
        total_fuel_expenditure_inr=round(float(fuel_cost), 2),
        total_maintenance_expenditure_inr=round(float(maint_cost), 2),
        total_alerts_count=total_alerts,
        unresolved_alerts_count=unresolved_alerts,
        fleet_utilization_percent=utilization,
    )

