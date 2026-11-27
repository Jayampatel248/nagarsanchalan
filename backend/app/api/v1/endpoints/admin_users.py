from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.api.deps import get_db, get_current_active_admin
from app.core.security import get_password_hash
from app.models.user import User
from app.schemas.user import (
    UserResponse,
    UserAdminCreate,
    UserAdminUpdate,
    UserStatusUpdate,
    UserRejectRequest,
    UserApproveRequest,
)

router = APIRouter()


@router.get("/stats", summary="Get User Approval & Role Statistics")
def get_admin_user_stats(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Returns user aggregate counts:
    - total_users
    - pending_approvals
    - approved_users
    - rejected_users
    - active_fleet_officers
    - active_vehicle_drivers
    - administrators
    - active_accounts
    """
    total = db.query(User).count()
    pending = db.query(User).filter(User.approval_status == "pending").count()
    approved = db.query(User).filter(User.approval_status == "approved").count()
    rejected = db.query(User).filter(User.approval_status == "rejected").count()
    
    # Active officers and drivers
    active_officers = db.query(User).filter(User.role == "officer", User.is_active == True).count()
    active_drivers = db.query(User).filter(User.role == "driver", User.is_active == True).count()
    all_officers = db.query(User).filter(User.role == "officer").count()
    all_drivers = db.query(User).filter(User.role == "driver").count()
    admins = db.query(User).filter(User.role == "admin").count()
    active_total = db.query(User).filter(User.is_active == True).count()

    return {
        "total_users": total,
        "pending_approvals": pending,
        "pending_approval": pending,  # Alias
        "approved_users": approved,
        "rejected_users": rejected,
        "active_fleet_officers": active_officers,
        "fleet_officers": all_officers,
        "active_vehicle_drivers": active_drivers,
        "vehicle_drivers": all_drivers,
        "administrators": admins,
        "active_accounts": active_total,
    }


@router.get("/users/pending", response_model=List[UserResponse], summary="List Pending Registration Requests")
def list_pending_requests(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """Lists all user registration requests awaiting Admin approval."""
    return db.query(User).filter(User.approval_status == "pending").order_by(User.id.desc()).all()


@router.get("/users", response_model=List[UserResponse], summary="List All Registered Users")
def list_users(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by pending, approved, rejected"),
    approval_status_filter: Optional[str] = Query(None, alias="approval_status", description="Filter by approval status"),
    role_filter: Optional[str] = Query(None, alias="role", description="Filter by admin, officer, driver"),
    search: Optional[str] = Query(None, description="Search by name, email, employee ID, or department"),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Lists all users for central Admin management with optional filtering and search.
    Requires Administrator privileges.
    """
    query = db.query(User)

    target_status = approval_status_filter or status_filter
    if target_status and target_status.lower() != "all":
        query = query.filter(User.approval_status == target_status.lower())

    if role_filter and role_filter.lower() != "all":
        query = query.filter(User.role == role_filter.lower())

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                User.full_name.ilike(search_pattern),
                User.email.ilike(search_pattern),
                User.employee_id.ilike(search_pattern),
                User.department.ilike(search_pattern),
            )
        )

    return query.order_by(User.id.desc()).all()


@router.get("/users/{user_id}", response_model=UserResponse, summary="Get User Details")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """Retrieves full details for a specific user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )
    return user


@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED, summary="Admin Provision User")
def create_user_by_admin(
    user_in: UserAdminCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Admin directly provisions a Fleet Officer, Vehicle Driver, or Co-Admin.
    Account is created with approval_status = 'approved' by default.
    """
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists.",
        )

    approval_status = user_in.approval_status or user_in.status or "approved"

    new_user = User(
        full_name=user_in.full_name,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        department=user_in.department,
        phone=user_in.phone,
        employee_id=user_in.employee_id,
        approval_status=approval_status,
        is_active=user_in.is_active,
        approved_by=current_admin.id if approval_status == "approved" else None,
        approved_at=datetime.now(timezone.utc) if approval_status == "approved" else None,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.put("/users/{user_id}", response_model=UserResponse, summary="Admin Edit User Details & Role")
def update_user_by_admin(
    user_id: int,
    user_update: UserAdminUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Updates user details, department, employee ID, role, or status.
    Allows changing roles between Fleet Officer and Vehicle Driver.
    Protects the last active administrator from role change or deactivation.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    # Last Active Admin Protection Check
    if user.role == "admin":
        active_admins = db.query(User).filter(
            User.role == "admin",
            User.is_active == True,
            User.approval_status == "approved"
        ).count()

        if active_admins <= 1:
            if user_update.role and user_update.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot change the role of the only active Administrator in the system.",
                )
            if user_update.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot deactivate the only active Administrator in the system.",
                )

    # Check email conflict
    if user_update.email and user_update.email != user.email:
        conflict = db.query(User).filter(User.email == user_update.email).first()
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Another user is already registered with this email.",
            )
        user.email = user_update.email

    if user_update.full_name is not None:
        user.full_name = user_update.full_name
    if user_update.role is not None:
        user.role = user_update.role
    if user_update.department is not None:
        user.department = user_update.department
    if user_update.phone is not None:
        user.phone = user_update.phone
    if user_update.employee_id is not None:
        user.employee_id = user_update.employee_id
    
    new_status = user_update.approval_status or user_update.status
    if new_status is not None:
        user.approval_status = new_status
        if new_status == "approved" and not user.approved_at:
            user.approved_by = current_admin.id
            user.approved_at = datetime.now(timezone.utc)
            user.rejection_reason = None

    if user_update.rejection_reason is not None:
        user.rejection_reason = user_update.rejection_reason

    if user_update.is_active is not None:
        user.is_active = user_update.is_active

    if user_update.password:
        user.hashed_password = get_password_hash(user_update.password)

    db.commit()
    db.refresh(user)
    return user


@router.post("/users/{user_id}/approve", response_model=UserResponse, summary="Approve Registration Request")
def approve_user_request(
    user_id: int,
    approve_data: Optional[UserApproveRequest] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Approves a pending registration request.
    Records approval action, Admin ID, and approval timestamp.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    user.approval_status = "approved"
    user.approved_by = current_admin.id
    user.approved_at = datetime.now(timezone.utc)
    user.rejection_reason = None
    user.is_active = True

    db.commit()
    db.refresh(user)
    return user


@router.post("/users/{user_id}/reject", response_model=UserResponse, summary="Reject Registration Request")
def reject_user_request(
    user_id: int,
    reject_data: Optional[UserRejectRequest] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Rejects a registration request with an optional reason.
    Records Admin ID, rejection timestamp, and reason.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    # Protect last admin from rejection
    if user.role == "admin":
        active_admins = db.query(User).filter(
            User.role == "admin",
            User.is_active == True,
            User.approval_status == "approved"
        ).count()
        if active_admins <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot reject the only active Administrator in the system.",
            )

    reason = reject_data.rejection_reason if reject_data else "Registration request declined by municipal administrator."
    user.approval_status = "rejected"
    user.rejection_reason = reason
    user.approved_by = current_admin.id
    user.approved_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/status", response_model=UserResponse, summary="Update Approval Status")
def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Generic approval status update endpoint ('approved', 'rejected', 'pending').
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    target_status = status_data.approval_status or status_data.status
    if not target_status:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Status must be specified.")

    if user.role == "admin" and target_status != "approved":
        active_admins = db.query(User).filter(
            User.role == "admin",
            User.is_active == True,
            User.approval_status == "approved"
        ).count()
        if active_admins <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot modify the approval status of the only active Administrator.",
            )

    user.approval_status = target_status
    if target_status == "approved":
        user.approved_by = current_admin.id
        user.approved_at = datetime.now(timezone.utc)
        user.rejection_reason = None
    elif target_status == "rejected":
        user.approved_by = current_admin.id
        user.approved_at = datetime.now(timezone.utc)
        user.rejection_reason = status_data.rejection_reason or "Registration declined by administrator."

    db.commit()
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/toggle-active", response_model=UserResponse, summary="Toggle Active Status")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Activates or deactivates a user account.
    Protects the last active administrator from being deactivated.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    # Protect last active admin
    if user.role == "admin" and user.is_active:
        active_admins = db.query(User).filter(
            User.role == "admin",
            User.is_active == True,
            User.approval_status == "approved"
        ).count()
        if active_admins <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot deactivate the only active Administrator in the system.",
            )

    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}", summary="Remove User Account Safely")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_active_admin),
):
    """
    Permanently removes a user account.
    Protects the last active administrator from being deleted.
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    # Protect last active admin
    if user.role == "admin":
        active_admins = db.query(User).filter(
            User.role == "admin",
            User.is_active == True,
            User.approval_status == "approved"
        ).count()
        if active_admins <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot remove the only active Administrator in the system.",
            )

    db.delete(user)
    db.commit()
    return {"status": "success", "message": f"User {user.full_name} ({user.email}) successfully removed."}
