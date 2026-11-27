from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import Trip, DutyAssignment, Vehicle, CheckpointVisit
from app.models.user import User
from app.schemas.fleet import TripStartRequest, TripEndRequest, TripOut, CheckpointVisitOut
from app.api.deps import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[TripOut])
def get_trips(
    status: Optional[str] = None,
    driver_id: Optional[int] = None,
    vehicle_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List municipal trips. Drivers see their trips by default.
    """
    query = db.query(Trip)
    if current_user.role == "driver":
        query = query.filter(Trip.driver_id == current_user.id)
    elif driver_id:
        query = query.filter(Trip.driver_id == driver_id)

    if vehicle_id:
        query = query.filter(Trip.vehicle_id == vehicle_id)
    if status and status != "all":
        query = query.filter(Trip.status == status)

    trips = query.order_by(Trip.id.desc()).all()
    results = []
    for t in trips:
        results.append(
            TripOut(
                id=t.id,
                assignment_id=t.assignment_id,
                vehicle_id=t.vehicle_id,
                vehicle_reg=t.vehicle.registration_number if t.vehicle else None,
                driver_id=t.driver_id,
                driver_name=t.driver.full_name if t.driver else None,
                route_name=t.assignment.route.route_name if (t.assignment and t.assignment.route) else None,
                start_time=t.start_time,
                end_time=t.end_time,
                start_lat=t.start_lat,
                start_lng=t.start_lng,
                end_lat=t.end_lat,
                end_lng=t.end_lng,
                distance_km=t.distance_km,
                status=t.status,
                tracking_status=t.tracking_status,
                is_simulated=t.is_simulated,
                created_at=t.created_at,
            )
        )
    return results


@router.post("/start", response_model=TripOut, status_code=status.HTTP_201_CREATED)
def start_trip(
    payload: TripStartRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Start a trip for a DutyAssignment.
    Rules:
    - Drivers can only start their own assigned trips.
    - Assignment status changes to 'in_progress'.
    - Vehicle status changes to 'on_duty'.
    - Initializes CheckpointVisits for all checkpoints on the route.
    """
    assignment = db.query(DutyAssignment).filter(DutyAssignment.id == payload.assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Duty assignment not found.")

    if current_user.role == "driver" and assignment.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only start trips assigned to you.")

    # Check if there is already an active trip for this assignment
    active_trip = db.query(Trip).filter(Trip.assignment_id == assignment.id, Trip.status == "in_progress").first()
    if active_trip:
        raise HTTPException(status_code=400, detail="Trip is already in progress.")

    trip = Trip(
        assignment_id=assignment.id,
        vehicle_id=assignment.vehicle_id,
        driver_id=assignment.driver_id,
        start_time=datetime.utcnow(),
        start_lat=payload.start_lat,
        start_lng=payload.start_lng,
        distance_km=0.0,
        status="in_progress",
        tracking_status="active",
        is_simulated=payload.is_simulated or False,
    )
    db.add(trip)

    # Update assignment and vehicle status
    assignment.status = "in_progress"
    vehicle = db.query(Vehicle).filter(Vehicle.id == assignment.vehicle_id).first()
    if vehicle:
        vehicle.status = "on_duty"
        vehicle.active_driver_id = assignment.driver_id

    # Initialize checkpoint visits if route has service points
    if assignment.route and assignment.route.route_service_points:
        for rsp in assignment.route.route_service_points:
            cv = CheckpointVisit(
                trip=trip,
                service_point_id=rsp.service_point_id,
                status="pending"
            )
            db.add(cv)

    db.commit()
    db.refresh(trip)

    return TripOut(
        id=trip.id,
        assignment_id=trip.assignment_id,
        vehicle_id=trip.vehicle_id,
        vehicle_reg=vehicle.registration_number if vehicle else None,
        driver_id=trip.driver_id,
        driver_name=current_user.full_name,
        route_name=assignment.route.route_name if assignment.route else None,
        start_time=trip.start_time,
        end_time=trip.end_time,
        start_lat=trip.start_lat,
        start_lng=trip.start_lng,
        end_lat=trip.end_lat,
        end_lng=trip.end_lng,
        distance_km=trip.distance_km,
        status=trip.status,
        tracking_status=trip.tracking_status,
        is_simulated=trip.is_simulated,
        created_at=trip.created_at,
    )


@router.post("/{trip_id}/end", response_model=TripOut)
def end_trip(
    trip_id: int,
    payload: TripEndRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    End an active trip. Releases vehicle back to available status.
    """
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found.")

    if current_user.role == "driver" and trip.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    if trip.status != "in_progress":
        raise HTTPException(status_code=400, detail="Trip is not in progress.")

    trip.end_time = datetime.utcnow()
    trip.end_lat = payload.end_lat
    trip.end_lng = payload.end_lng
    if payload.distance_km and payload.distance_km > 0:
        trip.distance_km = payload.distance_km
    trip.status = "completed"
    trip.tracking_status = "completed"

    if trip.assignment:
        trip.assignment.status = "completed"

    vehicle = db.query(Vehicle).filter(Vehicle.id == trip.vehicle_id).first()
    if vehicle:
        vehicle.status = "available"
        vehicle.active_driver_id = None

    db.commit()
    db.refresh(trip)

    return TripOut(
        id=trip.id,
        assignment_id=trip.assignment_id,
        vehicle_id=trip.vehicle_id,
        vehicle_reg=vehicle.registration_number if vehicle else None,
        driver_id=trip.driver_id,
        driver_name=trip.driver.full_name if trip.driver else None,
        route_name=trip.assignment.route.route_name if (trip.assignment and trip.assignment.route) else None,
        start_time=trip.start_time,
        end_time=trip.end_time,
        start_lat=trip.start_lat,
        start_lng=trip.start_lng,
        end_lat=trip.end_lat,
        end_lng=trip.end_lng,
        distance_km=trip.distance_km,
        status=trip.status,
        tracking_status=trip.tracking_status,
        is_simulated=trip.is_simulated,
        created_at=trip.created_at,
    )


@router.get("/{trip_id}/checkpoints", response_model=List[CheckpointVisitOut])
def get_trip_checkpoints(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List status of checkpoints (pending/reached/missed) for a trip.
    """
    visits = db.query(CheckpointVisit).filter(CheckpointVisit.trip_id == trip_id).all()
    results = []
    for v in visits:
        results.append(
            CheckpointVisitOut(
                id=v.id,
                trip_id=v.trip_id,
                service_point_id=v.service_point_id,
                service_point_name=v.service_point.name if v.service_point else None,
                arrival_time=v.arrival_time,
                latitude=v.latitude,
                longitude=v.longitude,
                status=v.status,
            )
        )
    return results
