from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.fleet import RouteDeviationAlert, Vehicle
from app.models.user import User
from app.schemas.fleet import RouteDeviationAlertOut
from app.api.deps import get_current_active_user

router = APIRouter()


@router.get("/", response_model=List[RouteDeviationAlertOut])
def get_alerts(
    status: Optional[str] = None,
    trip_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    List route deviation alerts with vehicle and driver context.
    """
    query = db.query(RouteDeviationAlert)
    if current_user.role == "driver":
        query = query.filter(RouteDeviationAlert.driver_id == current_user.id)
    if status and status != "all":
        query = query.filter(RouteDeviationAlert.status == status)
    if trip_id:
        query = query.filter(RouteDeviationAlert.trip_id == trip_id)

    alerts = query.order_by(RouteDeviationAlert.timestamp.desc()).all()
    results = []
    for a in alerts:
        results.append(
            RouteDeviationAlertOut(
                id=a.id,
                trip_id=a.trip_id,
                vehicle_id=a.vehicle_id,
                vehicle_reg=a.vehicle.registration_number if a.vehicle else None,
                driver_id=a.driver_id,
                driver_name=a.driver.full_name if a.driver else None,
                latitude=a.latitude,
                longitude=a.longitude,
                deviation_distance_meters=a.deviation_distance_meters,
                timestamp=a.timestamp,
                status=a.status,
                notes=a.notes,
            )
        )
    return results


@router.post("/{alert_id}/acknowledge", response_model=RouteDeviationAlertOut)
def acknowledge_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Acknowledge an alert. Restricted to Admins and Fleet Officers.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    alert = db.query(RouteDeviationAlert).filter(RouteDeviationAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")

    alert.status = "acknowledged"
    alert.resolved_by = current_user.id
    alert.resolved_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)

    return RouteDeviationAlertOut(
        id=alert.id,
        trip_id=alert.trip_id,
        vehicle_id=alert.vehicle_id,
        vehicle_reg=alert.vehicle.registration_number if alert.vehicle else None,
        driver_id=alert.driver_id,
        driver_name=alert.driver.full_name if alert.driver else None,
        latitude=alert.latitude,
        longitude=alert.longitude,
        deviation_distance_meters=alert.deviation_distance_meters,
        timestamp=alert.timestamp,
        status=alert.status,
        notes=alert.notes,
    )


@router.post("/{alert_id}/resolve", response_model=RouteDeviationAlertOut)
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Mark an alert as resolved.
    """
    if current_user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    alert = db.query(RouteDeviationAlert).filter(RouteDeviationAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")

    alert.status = "resolved"
    alert.resolved_by = current_user.id
    alert.resolved_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)

    return RouteDeviationAlertOut(
        id=alert.id,
        trip_id=alert.trip_id,
        vehicle_id=alert.vehicle_id,
        vehicle_reg=alert.vehicle.registration_number if alert.vehicle else None,
        driver_id=alert.driver_id,
        driver_name=alert.driver.full_name if alert.driver else None,
        latitude=alert.latitude,
        longitude=alert.longitude,
        deviation_distance_meters=alert.deviation_distance_meters,
        timestamp=alert.timestamp,
        status=alert.status,
        notes=alert.notes,
    )
