from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import DriverProfile, Vehicle
from app.models.user import User
from app.schemas.fleet import DriverProfileCreate, DriverProfileUpdate, DriverProfileOut
from app.api.deps import get_current_active_user

router = APIRouter()


class DriverUserCandidate(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str] = None
    role: str
    approval_status: str

    class Config:
        from_attributes = True


@router.get("/candidates", response_model=List[DriverUserCandidate])
def get_driver_candidates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Returns approved user accounts with role 'driver' that can be linked to a Driver Profile.
    Accessible to Officers and Admins.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    users = db.query(User).filter(
        User.role == "driver",
        User.approval_status == "approved"
    ).order_by(User.full_name.asc()).all()

    return users


@router.get("/", response_model=List[DriverProfileOut])
def get_drivers(
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    """
    List drivers with linked User account info and assigned vehicle.
    """
    query = db.query(DriverProfile)
    if current_user.role == "driver":
        # Scoped strictly to the logged-in driver's own profile
        query = query.filter(DriverProfile.user_id == current_user.id)
    elif status and status != "all":
        query = query.filter(DriverProfile.availability_status == status)
    
    profiles = query.order_by(DriverProfile.id.desc()).all()
    results = []
    for dp in profiles:
        u = dp.user
        v = dp.assigned_vehicle
        results.append(
            DriverProfileOut(
                id=dp.id,
                user_id=dp.user_id,
                full_name=u.full_name if u else "Unknown",
                email=u.email if u else None,
                phone=u.phone if u else None,
                license_number=dp.license_number,
                license_type=dp.license_type,
                license_expiry=dp.license_expiry,
                availability_status=dp.availability_status,
                assigned_vehicle_id=dp.assigned_vehicle_id,
                assigned_vehicle_reg=v.registration_number if v else None,
                created_at=dp.created_at,
            )
        )
    return results


@router.post("/", response_model=DriverProfileOut, status_code=status.HTTP_201_CREATED)
def create_driver_profile(
    payload: DriverProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Create driver profile for a verified user account.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Only Fleet Officers and Admins can register drivers.")

    # Validate target user exists and is a driver
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    existing_p = db.query(DriverProfile).filter(DriverProfile.user_id == payload.user_id).first()
    if existing_p:
        raise HTTPException(status_code=400, detail="Driver profile already exists for this user.")

    existing_lic = db.query(DriverProfile).filter(DriverProfile.license_number == payload.license_number.strip().upper()).first()
    if existing_lic:
        raise HTTPException(status_code=400, detail=f"License number {payload.license_number} is already registered.")

    profile = DriverProfile(
        user_id=payload.user_id,
        license_number=payload.license_number.strip().upper(),
        license_type=payload.license_type or "HMV / Commercial",
        license_expiry=payload.license_expiry,
        availability_status=payload.availability_status or "available",
        assigned_vehicle_id=payload.assigned_vehicle_id,
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)

    v = profile.assigned_vehicle
    return DriverProfileOut(
        id=profile.id,
        user_id=profile.user_id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        license_number=profile.license_number,
        license_type=profile.license_type,
        license_expiry=profile.license_expiry,
        availability_status=profile.availability_status,
        assigned_vehicle_id=profile.assigned_vehicle_id,
        assigned_vehicle_reg=v.registration_number if v else None,
        created_at=profile.created_at,
    )


@router.put("/{profile_id}", response_model=DriverProfileOut)
def update_driver_profile(
    profile_id: int,
    payload: DriverProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Update driver profile details or availability status.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Only Fleet Officers and Admins can update driver profiles.")

    profile = db.query(DriverProfile).filter(DriverProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Driver profile not found.")

    if payload.license_number:
        clean_lic = payload.license_number.strip().upper()
        if clean_lic != profile.license_number:
            existing = db.query(DriverProfile).filter(DriverProfile.license_number == clean_lic).first()
            if existing:
                raise HTTPException(status_code=400, detail=f"License {clean_lic} is already in use.")
            profile.license_number = clean_lic

    if payload.license_type is not None:
        profile.license_type = payload.license_type
    if payload.license_expiry is not None:
        profile.license_expiry = payload.license_expiry
    if payload.availability_status is not None:
        profile.availability_status = payload.availability_status
    if payload.assigned_vehicle_id is not None:
        profile.assigned_vehicle_id = payload.assigned_vehicle_id

    db.commit()
    db.refresh(profile)

    u = profile.user
    v = profile.assigned_vehicle
    return DriverProfileOut(
        id=profile.id,
        user_id=profile.user_id,
        full_name=u.full_name if u else "Unknown",
        email=u.email if u else None,
        phone=u.phone if u else None,
        license_number=profile.license_number,
        license_type=profile.license_type,
        license_expiry=profile.license_expiry,
        availability_status=profile.availability_status,
        assigned_vehicle_id=profile.assigned_vehicle_id,
        assigned_vehicle_reg=v.registration_number if v else None,
        created_at=profile.created_at,
    )


@router.delete("/{profile_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_driver_profile(
    profile_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Delete driver profile.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only Admins can delete driver profiles.")

    profile = db.query(DriverProfile).filter(DriverProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Driver profile not found.")

    db.delete(profile)
    db.commit()
    return None
