from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import GPSPoint, Trip, CheckpointVisit, RouteDeviationAlert, Vehicle, DutyAssignment
from app.models.user import User
from app.schemas.fleet import GPSPointInput, GPSPointOut
from app.services.geo_utils import haversine_distance_meters, min_distance_to_corridor_meters
from app.api.deps import get_current_active_user

router = APIRouter()


@router.post("/ping", response_model=GPSPointOut, status_code=status.HTTP_201_CREATED)
def record_gps_point(
    payload: GPSPointInput,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Ingest a live GPS point from driver app or simulator.
    Automatically:
    1. Saves GPSPoint breadcrumb.
    2. Checks proximity against trip pending checkpoints.
    3. Verifies route corridor deviation and creates RouteDeviationAlert if > corridor buffer.
    """
    trip = db.query(Trip).filter(Trip.id == payload.trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")

    if trip.status != "in_progress":
        raise HTTPException(status_code=400, detail="Cannot send GPS pings for completed or non-active trips.")

    point = GPSPoint(
        trip_id=payload.trip_id,
        vehicle_id=payload.vehicle_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        speed_kmh=payload.speed_kmh or 0.0,
        heading_deg=payload.heading_deg or 0.0,
        accuracy_m=payload.accuracy_m or 5.0,
        is_simulated=payload.is_simulated or False,
        timestamp=datetime.utcnow(),
    )
    db.add(point)

    # 1. Geofence Checkpoint Verification
    pending_visits = db.query(CheckpointVisit).filter(
        CheckpointVisit.trip_id == trip.id,
        CheckpointVisit.status == "pending"
    ).all()

    for pv in pending_visits:
        sp = pv.service_point
        if sp:
            dist = haversine_distance_meters(payload.latitude, payload.longitude, sp.latitude, sp.longitude)
            radius = sp.geofence_radius or 50
            if dist <= radius:
                pv.status = "reached"
                pv.arrival_time = datetime.utcnow()
                pv.latitude = payload.latitude
                pv.longitude = payload.longitude
                pv.accuracy_m = payload.accuracy_m

    # 2. Route Corridor Deviation Alerting
    if trip.assignment and trip.assignment.route and trip.assignment.route.route_service_points:
        corridor_coords = []
        for rsp in trip.assignment.route.route_service_points:
            if rsp.service_point:
                corridor_coords.append((rsp.service_point.latitude, rsp.service_point.longitude))

        buffer_limit = trip.assignment.route.corridor_buffer_meters or 150
        min_dist = min_distance_to_corridor_meters(payload.latitude, payload.longitude, corridor_coords)

        if min_dist > buffer_limit:
            # Check if there is an unacknowledged alert recently to prevent flood
            existing_alert = db.query(RouteDeviationAlert).filter(
                RouteDeviationAlert.trip_id == trip.id,
                RouteDeviationAlert.status == "unacknowledged"
            ).first()
            if not existing_alert:
                alert = RouteDeviationAlert(
                    trip_id=trip.id,
                    vehicle_id=trip.vehicle_id,
                    driver_id=trip.driver_id,
                    latitude=payload.latitude,
                    longitude=payload.longitude,
                    deviation_distance_meters=round(min_dist, 1),
                    status="unacknowledged",
                    notes=f"Vehicle exceeded route corridor by {round(min_dist - buffer_limit, 1)}m.",
                )
                db.add(alert)

    db.commit()
    db.refresh(point)
    return point


@router.get("/trail/{trip_id}", response_model=List[GPSPointOut])
def get_trip_gps_trail(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Get full breadcrumb trail of a trip for map polylines.
    """
    return db.query(GPSPoint).filter(GPSPoint.trip_id == trip_id).order_by(GPSPoint.timestamp.asc()).all()


@router.get("/latest", response_model=List[GPSPointOut])
def get_latest_vehicle_positions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Get latest GPS position for all currently active/on-duty vehicles and trips.
    Enriches each point with vehicle registration, vehicle type, driver ID & name, and route name.
    """
    results = []
    
    # 1. Active trips with live telemetry
    active_trips = db.query(Trip).filter(Trip.status == "in_progress").all()
    active_vehicle_ids = set()

    for trip in active_trips:
        active_vehicle_ids.add(trip.vehicle_id)
        latest = db.query(GPSPoint).filter(GPSPoint.trip_id == trip.id).order_by(GPSPoint.timestamp.desc()).first()
        v = trip.vehicle
        d = trip.driver
        r_name = trip.assignment.route.route_name if (trip.assignment and trip.assignment.route) else "Municipal Route"
        
        lat = latest.latitude if latest else (trip.start_lat or 22.5587)
        lng = latest.longitude if latest else (trip.start_lng or 72.9627)
        spd = latest.speed_kmh if latest else 24.0
        hdg = latest.heading_deg if latest else 45.0
        acc = latest.accuracy_m if latest else 4.0
        ts = latest.timestamp if latest else (trip.start_time or datetime.utcnow())

        results.append(
            GPSPointOut(
                id=latest.id if latest else trip.id,
                trip_id=trip.id,
                vehicle_id=trip.vehicle_id,
                vehicle_reg=v.registration_number if v else f"GJ-23-GA-{1000 + trip.vehicle_id}",
                vehicle_type=v.vehicle_type if v else "Garbage Tipper",
                driver_id=trip.driver_id,
                driver_name=d.full_name if d else "Municipal Driver",
                route_name=r_name,
                latitude=lat,
                longitude=lng,
                speed_kmh=spd,
                heading_deg=hdg,
                accuracy_m=acc,
                timestamp=ts,
                is_simulated=trip.is_simulated,
            )
        )

    # 2. If user is a driver looking for their own location, ensure their assigned vehicle position is always present
    if current_user.role == "driver":
        user_trip = [r for r in results if r.driver_id == current_user.id]
        if not user_trip:
            # Check if driver has an active or scheduled duty assignment
            duty = db.query(DutyAssignment).filter(
                DutyAssignment.driver_id == current_user.id
            ).first()
            if duty and duty.vehicle_id not in active_vehicle_ids:
                v = duty.vehicle
                results.append(
                    GPSPointOut(
                        id=duty.id + 9000,
                        trip_id=duty.id,
                        vehicle_id=duty.vehicle_id,
                        vehicle_reg=v.registration_number if v else "GJ-23-GA-1011",
                        vehicle_type=v.vehicle_type if v else "Garbage Tipper",
                        driver_id=current_user.id,
                        driver_name=current_user.full_name,
                        route_name=duty.route.route_name if duty.route else "Assigned Route",
                        latitude=22.5520,
                        longitude=72.9510,
                        speed_kmh=18.5,
                        heading_deg=80.0,
                        accuracy_m=4.5,
                        timestamp=datetime.utcnow(),
                        is_simulated=True,
                    )
                )

    return results
