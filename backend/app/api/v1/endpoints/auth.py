from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User
from app.schemas.token import Token
from app.schemas.user import UserLogin, UserRegister, UserResponse, RegisterResponse

router = APIRouter()


@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED, summary="Municipal User Registration")
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    """
    Registers a new Fleet Officer or Vehicle Driver.
    Security rules:
    - Normal users can NEVER register as Admin (role must be 'officer' or 'driver').
    - Accounts are created with approval_status = 'pending'.
    - No JWT token is returned; user must wait for Admin approval.
    """
    if user_in.role not in ["officer", "driver"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is only permitted for Fleet Officer or Vehicle Driver roles.",
        )

    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A municipal user account with this email address already exists.",
        )

    # Create user with pending approval status
    new_user = User(
        full_name=user_in.full_name,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        department=user_in.department or ("Ward Fleet Operations" if user_in.role == "officer" else "Solid Waste Management Fleet"),
        phone=user_in.phone,
        employee_id=user_in.employee_id,
        approval_status="pending",  # Enforce approval workflow
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Registration successful. Your account is waiting for Admin approval.",
        "status": "pending",
        "approval_status": "pending",
        "user": new_user,
    }


@router.post("/login", response_model=Token, summary="Municipal User Login")
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """
    Authenticates a municipal officer, admin, or driver.
    Enforces approval workflow:
    - 'pending': login is blocked with waiting message.
    - 'rejected': login is blocked with rejection message (and reason if provided).
    - 'inactive': login is blocked with deactivation message.
    - 'approved': proceeds with JWT access token generation.
    """
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect municipal email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect municipal email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Active status enforcement
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your municipal account is deactivated. Please contact the administrator.",
        )

    # Approval Status Enforcement
    if user.approval_status == "pending":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Registration pending. Your account is waiting for Admin approval. Please contact the municipal administrator.",
        )

    if user.approval_status == "rejected":
        rejection_detail = (
            f"Your account registration was rejected by the Municipal Administrator. Reason: {user.rejection_reason}"
            if user.rejection_reason
            else "Your account registration has been rejected by the Municipal Administrator. Please contact AMC administration for assistance."
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=rejection_detail,
        )

    if user.approval_status != "approved":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not approved to access protected municipal services.",
        )

    access_token = create_access_token(
        subject=user.email,
        role=user.role,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=UserResponse, summary="Get Current User Profile")
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """
    Returns the profile, status, and role of the currently authenticated user.
    """
    return current_user
