from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field

# Fast offline-compatible email pattern to prevent network DNS lookups
EMAIL_REGEX = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class UserBase(BaseModel):
    full_name: str
    email: str = Field(..., pattern=EMAIL_REGEX)
    role: str = "officer"
    department: Optional[str] = "Solid Waste Management Fleet"
    phone: Optional[str] = None
    employee_id: Optional[str] = None
    approval_status: str = "pending"  # 'pending', 'approved', 'rejected'
    status: Optional[str] = None
    is_active: bool = True
    rejection_reason: Optional[str] = None
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=150)
    email: str
    password: str = Field(..., min_length=1)
    role: str = "officer"
    department: Optional[str] = "Solid Waste Management Fleet"
    phone: Optional[str] = None
    employee_id: Optional[str] = None

    class Config:
        extra = "allow"


# Backward-compatible alias for existing imports
UserCreate = UserRegister


class UserAdminCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., pattern=EMAIL_REGEX)
    password: str = Field(..., min_length=6)
    role: Literal["admin", "officer", "driver"] = "officer"
    department: Optional[str] = "Solid Waste Management Fleet"
    phone: Optional[str] = None
    employee_id: Optional[str] = None
    approval_status: Literal["approved", "pending", "rejected"] = "approved"
    status: Optional[Literal["approved", "pending", "rejected"]] = None
    is_active: bool = True


class UserAdminUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = Field(None, pattern=EMAIL_REGEX)
    role: Optional[Literal["admin", "officer", "driver"]] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    employee_id: Optional[str] = None
    approval_status: Optional[Literal["approved", "pending", "rejected"]] = None
    status: Optional[Literal["approved", "pending", "rejected"]] = None
    rejection_reason: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None


# Backward-compatible alias for existing imports
UserUpdate = UserAdminUpdate


class UserStatusUpdate(BaseModel):
    status: Optional[Literal["approved", "rejected", "pending"]] = None
    approval_status: Optional[Literal["approved", "rejected", "pending"]] = None
    rejection_reason: Optional[str] = None


class UserRejectRequest(BaseModel):
    rejection_reason: Optional[str] = "Registration declined by municipal administrator."


class UserApproveRequest(BaseModel):
    note: Optional[str] = None


class UserLogin(BaseModel):
    email: str = Field(..., pattern=EMAIL_REGEX)
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    department: Optional[str] = None
    phone: Optional[str] = None
    employee_id: Optional[str] = None
    approval_status: str
    status: str
    rejection_reason: Optional[str] = None
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RegisterResponse(BaseModel):
    message: str
    status: str
    approval_status: str
    user: UserResponse
