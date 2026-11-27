from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import Route, RouteServicePoint, DutyAssignment, Vehicle, ServicePoint
from app.models.user import User
from app.schemas.fleet import (
    RouteCreate, RouteUpdate, RouteOut,
    DutyAssignmentCreate, DutyAssignmentUpdate, DutyAssignmentOut
)
from app.api.deps import get_current_active_user

router = APIRouter()


# --- ROUTES ---

@router.get("/", response_model=List[RouteOut])
def get_routes(
    ward_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List operational routes with associated checkpoints count.
    """
    query = db.query(Route)
    if ward_id:
        query = query.filter(Route.ward_id == ward_id)

    routes = query.order_by(Route.id.desc()).all()
    results = []
    for r in routes:
        results.append(
            RouteOut(
                id=r.id,
                route_name=r.route_name,
                route_code=r.route_code,
                ward_id=r.ward_id,
                ward_name=r.ward.ward_name if r.ward else None,
                description=r.description,
                estimated_distance_km=r.estimated_distance_km,
                estimated_duration_min=r.estimated_duration_min,
                corridor_buffer_meters=r.corridor_buffer_meters,
                status=r.status,
                checkpoints_count=len(r.route_service_points),
                created_at=r.created_at,
            )
        )
    return results


@router.post("/", response_model=RouteOut, status_code=status.HTTP_201_CREATED)
def create_route(
    payload: RouteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Create a route and link ordered service points.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    existing = db.query(Route).filter(Route.route_code == payload.route_code.strip().upper()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Route code already exists.")

    route = Route(
        route_name=payload.route_name,
        route_code=payload.route_code.strip().upper(),
        ward_id=payload.ward_id,
        description=payload.description,
        estimated_distance_km=payload.estimated_distance_km or 0.0,
        estimated_duration_min=payload.estimated_duration_min or 60,
        corridor_buffer_meters=payload.corridor_buffer_meters or 100,
        status=payload.status or "active",
    )
    db.add(route)
    db.commit()
    db.refresh(route)

    # Attach ordered service points
    if payload.checkpoints:
        for idx, sp_id in enumerate(payload.checkpoints):
            rsp = RouteServicePoint(route_id=route.id, service_point_id=sp_id, order_index=idx)
            db.add(rsp)
        db.commit()
        db.refresh(route)

    return RouteOut(
        id=route.id,
        route_name=route.route_name,
        route_code=route.route_code,
        ward_id=route.ward_id,
        ward_name=route.ward.ward_name if route.ward else None,
        description=route.description,
        estimated_distance_km=route.estimated_distance_km,
        estimated_duration_min=route.estimated_duration_min,
        corridor_buffer_meters=route.corridor_buffer_meters,
        status=route.status,
        checkpoints_count=len(route.route_service_points),
        created_at=route.created_at,
    )


# --- DUTY ASSIGNMENTS ---

@router.get("/assignments", response_model=List[DutyAssignmentOut])
def get_duty_assignments(
    duty_date: Optional[date] = None,
    driver_id: Optional[int] = None,
    vehicle_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List duty assignments. If current user is driver, can filter to own assignments.
    """
    query = db.query(DutyAssignment)
    if current_user.role == "driver":
        query = query.filter(DutyAssignment.driver_id == current_user.id)
    elif driver_id:
        query = query.filter(DutyAssignment.driver_id == driver_id)

    if duty_date:
        query = query.filter(DutyAssignment.duty_date == duty_date)
    if vehicle_id:
        query = query.filter(DutyAssignment.vehicle_id == vehicle_id)
    if status and status != "all":
        query = query.filter(DutyAssignment.status == status)

    assignments = query.order_by(DutyAssignment.duty_date.desc(), DutyAssignment.id.desc()).all()
    results = []
    for a in assignments:
        results.append(
            DutyAssignmentOut(
                id=a.id,
                route_id=a.route_id,
                vehicle_id=a.vehicle_id,
                driver_id=a.driver_id,
                duty_date=a.duty_date,
                shift_name=a.shift_name,
                planned_start_time=a.planned_start_time,
                planned_end_time=a.planned_end_time,
                status=a.status,
                notes=a.notes,
                route_name=a.route.route_name if a.route else None,
                vehicle_reg=a.vehicle.registration_number if a.vehicle else None,
                driver_name=a.driver.full_name if a.driver else None,
                created_at=a.created_at,
            )
        )
    return results


@router.post("/assignments", response_model=DutyAssignmentOut, status_code=status.HTTP_201_CREATED)
def create_duty_assignment(
    payload: DutyAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Assign vehicle and driver to a route for a specific date, enforcing non-overlap rules.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    # Conflict check: Is vehicle already assigned on that date for active status?
    v_conflict = db.query(DutyAssignment).filter(
        DutyAssignment.vehicle_id == payload.vehicle_id,
        DutyAssignment.duty_date == payload.duty_date,
        DutyAssignment.shift_name == payload.shift_name,
        DutyAssignment.status.in_(["scheduled", "assigned", "in_progress"])
    ).first()
    if v_conflict:
        raise HTTPException(
            status_code=400,
            detail=f"Vehicle already assigned to {v_conflict.route.route_name if v_conflict.route else 'another route'} on this date and shift."
        )

    # Conflict check: Is driver already assigned?
    d_conflict = db.query(DutyAssignment).filter(
        DutyAssignment.driver_id == payload.driver_id,
        DutyAssignment.duty_date == payload.duty_date,
        DutyAssignment.shift_name == payload.shift_name,
        DutyAssignment.status.in_(["scheduled", "assigned", "in_progress"])
    ).first()
    if d_conflict:
        raise HTTPException(
            status_code=400,
            detail=f"Driver already assigned on this date and shift."
        )

    assignment = DutyAssignment(
        route_id=payload.route_id,
        vehicle_id=payload.vehicle_id,
        driver_id=payload.driver_id,
        duty_date=payload.duty_date,
        shift_name=payload.shift_name or "Morning Shift",
        planned_start_time=payload.planned_start_time,
        planned_end_time=payload.planned_end_time,
        status=payload.status or "scheduled",
        notes=payload.notes,
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return DutyAssignmentOut(
        id=assignment.id,
        route_id=assignment.route_id,
        vehicle_id=assignment.vehicle_id,
        driver_id=assignment.driver_id,
        duty_date=assignment.duty_date,
        shift_name=assignment.shift_name,
        planned_start_time=assignment.planned_start_time,
        planned_end_time=assignment.planned_end_time,
        status=assignment.status,
        notes=assignment.notes,
        route_name=assignment.route.route_name if assignment.route else None,
        vehicle_reg=assignment.vehicle.registration_number if assignment.vehicle else None,
        driver_name=assignment.driver.full_name if assignment.driver else None,
        created_at=assignment.created_at,
    )


@router.put("/assignments/{assignment_id}", response_model=DutyAssignmentOut)
def update_duty_assignment(
    assignment_id: int,
    payload: DutyAssignmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Update duty assignment status or timing.
    """
    assignment = db.query(DutyAssignment).filter(DutyAssignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Duty assignment not found.")

    if current_user.role == "driver" and assignment.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    if payload.duty_date is not None:
        assignment.duty_date = payload.duty_date
    if payload.shift_name is not None:
        assignment.shift_name = payload.shift_name
    if payload.planned_start_time is not None:
        assignment.planned_start_time = payload.planned_start_time
    if payload.planned_end_time is not None:
        assignment.planned_end_time = payload.planned_end_time
    if payload.status is not None:
        assignment.status = payload.status
    if payload.notes is not None:
        assignment.notes = payload.notes

    db.commit()
    db.refresh(assignment)

    return DutyAssignmentOut(
        id=assignment.id,
        route_id=assignment.route_id,
        vehicle_id=assignment.vehicle_id,
        driver_id=assignment.driver_id,
        duty_date=assignment.duty_date,
        shift_name=assignment.shift_name,
        planned_start_time=assignment.planned_start_time,
        planned_end_time=assignment.planned_end_time,
        status=assignment.status,
        notes=assignment.notes,
        route_name=assignment.route.route_name if assignment.route else None,
        vehicle_reg=assignment.vehicle.registration_number if assignment.vehicle else None,
        driver_name=assignment.driver.full_name if assignment.driver else None,
        created_at=assignment.created_at,
    )
