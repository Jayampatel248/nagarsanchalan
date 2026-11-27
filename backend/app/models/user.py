from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class User(Base):
    """
    User model for CivicTrack authentication and municipal role access control.
    Supports Admin, Officer, and Driver roles for Anand Municipal Corporation.
    Includes comprehensive approval workflow: 'pending', 'approved', 'rejected'.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="officer", index=True)  # 'admin', 'officer', 'driver'
    department = Column(String(150), nullable=True, default="Solid Waste Management Fleet")
    phone = Column(String(20), nullable=True)
    employee_id = Column(String(50), nullable=True)
    
    # Required approval workflow fields
    approval_status = Column(String(20), nullable=False, default="pending", index=True)  # 'pending', 'approved', 'rejected'
    rejection_reason = Column(Text, nullable=True)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    
    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Self-referential relationship for approver
    approver = relationship("User", remote_side=[id], foreign_keys=[approved_by])

    # Backward compatibility property for code referencing user.status
    @property
    def status(self) -> str:
        return self.approval_status

    @status.setter
    def status(self, val: str):
        self.approval_status = val

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} role={self.role} approval_status={self.approval_status}>"
