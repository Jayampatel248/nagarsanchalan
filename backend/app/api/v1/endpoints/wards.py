from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import Ward, ServicePoint
from app.models.user import User
from app.schemas.fleet import WardCreate, WardUpdate, WardOut, ServicePointCreate, ServicePointUpdate, ServicePointOut
from app.api.deps import get_current_active_user

router = APIRouter()


# --- WARDS ---

@router.get("/", response_model=List[WardOut])
def get_wards(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Get all municipal wards for Anand Municipal Corporation.
    """
    return db.query(Ward).order_by(Ward.ward_number.asc()).all()


@router.post("/", response_model=WardOut, status_code=status.HTTP_201_CREATED)
def create_ward(
    payload: WardCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Create a new municipal ward.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    existing = db.query(Ward).filter(Ward.ward_number == payload.ward_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Ward number already exists.")

    ward = Ward(
        ward_number=payload.ward_number,
        ward_name=payload.ward_name,
        zone=payload.zone,
        description=payload.description,
        status=payload.status or "active",
    )
    db.add(ward)
    db.commit()
    db.refresh(ward)
    return ward


@router.put("/{ward_id}", response_model=WardOut)
def update_ward(
    ward_id: int,
    payload: WardUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Update ward details.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    ward = db.query(Ward).filter(Ward.id == ward_id).first()
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")

    if payload.ward_name is not None:
        ward.ward_name = payload.ward_name
    if payload.zone is not None:
        ward.zone = payload.zone
    if payload.description is not None:
        ward.description = payload.description
    if payload.status is not None:
        ward.status = payload.status

    db.commit()
    db.refresh(ward)
    return ward


# --- SERVICE POINTS ---

@router.get("/service-points", response_model=List[ServicePointOut])
def get_service_points(
    ward_id: Optional[int] = None,
    point_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Get service points / checkpoints, optionally filtered by ward.
    """
    query = db.query(ServicePoint)
    if ward_id:
        query = query.filter(ServicePoint.ward_id == ward_id)
    if point_type:
        query = query.filter(ServicePoint.point_type == point_type)

    return query.order_by(ServicePoint.id.asc()).all()


@router.post("/service-points", response_model=ServicePointOut, status_code=status.HTTP_201_CREATED)
def create_service_point(
    payload: ServicePointCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Register a collection point, bin, or municipal depot with GPS coordinates.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    ward = db.query(Ward).filter(Ward.id == payload.ward_id).first()
    if not ward:
        raise HTTPException(status_code=404, detail="Assigned ward not found.")

    point = ServicePoint(
        name=payload.name,
        ward_id=payload.ward_id,
        address=payload.address,
        point_type=payload.point_type or "waste_collection",
        latitude=payload.latitude,
        longitude=payload.longitude,
        geofence_radius=payload.geofence_radius or 50,
        status=payload.status or "active",
    )
    db.add(point)
    db.commit()
    db.refresh(point)
    return point


@router.put("/service-points/{point_id}", response_model=ServicePointOut)
def update_service_point(
    point_id: int,
    payload: ServicePointUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Update service point coordinates or geofence radius.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    point = db.query(ServicePoint).filter(ServicePoint.id == point_id).first()
    if not point:
        raise HTTPException(status_code=404, detail="Service point not found.")

    if payload.name is not None:
        point.name = payload.name
    if payload.ward_id is not None:
        point.ward_id = payload.ward_id
    if payload.address is not None:
        point.address = payload.address
    if payload.point_type is not None:
        point.point_type = payload.point_type
    if payload.latitude is not None:
        point.latitude = payload.latitude
    if payload.longitude is not None:
        point.longitude = payload.longitude
    if payload.geofence_radius is not None:
        point.geofence_radius = payload.geofence_radius
    if payload.status is not None:
        point.status = payload.status

    db.commit()
    db.refresh(point)
    return point


@router.delete("/service-points/{point_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service_point(
    point_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Delete a service point. Only Admin can delete.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only Admins can delete service points.")

    point = db.query(ServicePoint).filter(ServicePoint.id == point_id).first()
    if not point:
        raise HTTPException(status_code=404, detail="Service point not found.")

    db.delete(point)
    db.commit()
    return None
