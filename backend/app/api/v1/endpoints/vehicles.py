from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.fleet import Vehicle, Ward, DutyAssignment, Trip
from app.models.user import User
from app.schemas.fleet import VehicleCreate, VehicleUpdate, VehicleOut
from app.api.deps import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[VehicleOut])
def get_vehicles(
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    ward_id: Optional[int] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    """
    List municipal vehicles with optional status, ward, or keyword search filter.
    Accessible to all approved users (Admin, Officer, Driver).
    """
    query = db.query(Vehicle)
    if current_user.role == "driver":
        # Drivers may only query vehicles explicitly assigned to them
        assigned_vids = db.query(DutyAssignment.vehicle_id).filter(DutyAssignment.driver_id == current_user.id).subquery()
        query = query.filter((Vehicle.active_driver_id == current_user.id) | (Vehicle.id.in_(assigned_vids)))
    if status and status != "all":
        query = query.filter(Vehicle.status == status)
    if ward_id:
        query = query.filter(Vehicle.assigned_ward_id == ward_id)
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            (Vehicle.registration_number.ilike(search_fmt)) |
            (Vehicle.make_model.ilike(search_fmt)) |
            (Vehicle.vehicle_type.ilike(search_fmt))
        )
    
    vehicles = query.order_by(Vehicle.id.desc()).all()
    km_by_veh = dict(
        db.query(Trip.vehicle_id, func.sum(Trip.distance_km))
        .group_by(Trip.vehicle_id)
        .all()
    )
    results = []
    for v in vehicles:
        ward_name = v.ward.ward_name if v.ward else None
        driver_name = v.active_driver.full_name if v.active_driver else None
        km_moved = round(float(km_by_veh.get(v.id, 0.0) or 0.0), 1)
        results.append(
            VehicleOut(
                id=v.id,
                registration_number=v.registration_number,
                vehicle_type=v.vehicle_type,
                make_model=v.make_model,
                fuel_type=v.fuel_type,
                capacity=v.capacity,
                assigned_ward_id=v.assigned_ward_id,
                status=v.status,
                active_driver_id=v.active_driver_id,
                active_driver_name=driver_name,
                ward_name=ward_name,
                total_km_moved=km_moved,
                created_at=v.created_at,
                updated_at=v.updated_at,
            )
        )
    return results


@router.post("/", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
def create_vehicle(
    payload: VehicleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Register a new vehicle. Restricted to Admin and Fleet Officers.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Only Fleet Officers and Admins can add vehicles.")

    existing = db.query(Vehicle).filter(Vehicle.registration_number == payload.registration_number.strip().upper()).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Vehicle registration {payload.registration_number} already exists.")

    vehicle = Vehicle(
        registration_number=payload.registration_number.strip().upper(),
        vehicle_type=payload.vehicle_type,
        make_model=payload.make_model,
        fuel_type=payload.fuel_type or "Diesel",
        capacity=payload.capacity,
        assigned_ward_id=payload.assigned_ward_id,
        status=payload.status or "available",
        active_driver_id=payload.active_driver_id,
    )
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)

    ward_name = vehicle.ward.ward_name if vehicle.ward else None
    driver_name = vehicle.active_driver.full_name if vehicle.active_driver else None
    return VehicleOut(
        id=vehicle.id,
        registration_number=vehicle.registration_number,
        vehicle_type=vehicle.vehicle_type,
        make_model=vehicle.make_model,
        fuel_type=vehicle.fuel_type,
        capacity=vehicle.capacity,
        assigned_ward_id=vehicle.assigned_ward_id,
        status=vehicle.status,
        active_driver_id=vehicle.active_driver_id,
        active_driver_name=driver_name,
        ward_name=ward_name,
        created_at=vehicle.created_at,
        updated_at=vehicle.updated_at,
    )


@router.put("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(
    vehicle_id: int,
    payload: VehicleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Update vehicle metadata and operational status.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Only Fleet Officers and Admins can update vehicles.")

    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    if payload.registration_number:
        clean_reg = payload.registration_number.strip().upper()
        if clean_reg != vehicle.registration_number:
            existing = db.query(Vehicle).filter(Vehicle.registration_number == clean_reg).first()
            if existing:
                raise HTTPException(status_code=400, detail=f"Registration {clean_reg} is already used.")
            vehicle.registration_number = clean_reg

    if payload.vehicle_type is not None:
        vehicle.vehicle_type = payload.vehicle_type
    if payload.make_model is not None:
        vehicle.make_model = payload.make_model
    if payload.fuel_type is not None:
        vehicle.fuel_type = payload.fuel_type
    if payload.capacity is not None:
        vehicle.capacity = payload.capacity
    if payload.assigned_ward_id is not None:
        vehicle.assigned_ward_id = payload.assigned_ward_id
    if payload.status is not None:
        vehicle.status = payload.status
    if payload.active_driver_id is not None:
        vehicle.active_driver_id = payload.active_driver_id

    db.commit()
    db.refresh(vehicle)

    ward_name = vehicle.ward.ward_name if vehicle.ward else None
    driver_name = vehicle.active_driver.full_name if vehicle.active_driver else None
    return VehicleOut(
        id=vehicle.id,
        registration_number=vehicle.registration_number,
        vehicle_type=vehicle.vehicle_type,
        make_model=vehicle.make_model,
        fuel_type=vehicle.fuel_type,
        capacity=vehicle.capacity,
        assigned_ward_id=vehicle.assigned_ward_id,
        status=vehicle.status,
        active_driver_id=vehicle.active_driver_id,
        active_driver_name=driver_name,
        ward_name=ward_name,
        created_at=vehicle.created_at,
        updated_at=vehicle.updated_at,
    )


@router.delete("/{vehicle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Remove or deactivate a vehicle. Only Admin can delete.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only Admins can remove vehicles.")

    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    db.delete(vehicle)
    db.commit()
    return None
