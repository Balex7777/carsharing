from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/api/rentals",
    tags=["rentals"],
)


@router.post(
    "/book",
    response_model=schemas.RentalRead,
    status_code=status.HTTP_201_CREATED,
)
def book_car(
    rental_in: schemas.RentalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    car = (
        db.query(models.Car)
        .filter(models.Car.id == rental_in.car_id, models.Car.is_active.is_(True))
        .first()
    )
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    if car.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Car is not available for booking",
        )

    rental = models.Rental(
        user_id=current_user.id,
        car_id=car.id,
        status="booked",
    )
    car.status = "booked"

    db.add(rental)
    db.commit()
    db.refresh(rental)
    return rental


@router.post("/{rental_id}/start", response_model=schemas.RentalRead)
def start_rental(
    rental_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rental = db.query(models.Rental).filter(models.Rental.id == rental_id).first()
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")

    if rental.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your rental")

    if rental.status != "booked":
        raise HTTPException(
            status_code=400,
            detail="Rental must be in 'booked' status to start",
        )

    car = db.query(models.Car).filter(models.Car.id == rental.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    rental.status = "in_progress"
    rental.start_time = datetime.now(timezone.utc)
    car.status = "in_use"

    db.commit()
    db.refresh(rental)
    return rental


@router.post("/{rental_id}/stop", response_model=schemas.RentalRead)
def stop_rental(
    rental_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rental = db.query(models.Rental).filter(models.Rental.id == rental_id).first()
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")

    if rental.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your rental")

    if rental.status != "in_progress":
        raise HTTPException(
            status_code=400,
            detail="Rental must be 'in_progress' to stop",
        )

    car = db.query(models.Car).filter(models.Car.id == rental.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    now = datetime.now(timezone.utc)
    rental.end_time = now

    if rental.start_time is None:
        raise HTTPException(
            status_code=500,
            detail="Rental start_time is not set",
        )

    duration_seconds = (now - rental.start_time).total_seconds()
    duration_minutes = max(duration_seconds / 60, 1)

    car_class = (
        db.query(models.CarClass)
        .filter(models.CarClass.id == car.car_class_id)
        .first()
    )
    if not car_class:
        raise HTTPException(status_code=500, detail="Car class not found")

    rental.total_price = duration_minutes * float(car_class.price_per_minute)
    rental.status = "completed"
    car.status = "available"

    db.commit()
    db.refresh(rental)
    return rental


@router.get("/my", response_model=List[schemas.RentalReadDetailed])
def my_rentals(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
    status_filter: Optional[str] = Query(None),
):
    query = (
        db.query(models.Rental)
        .join(models.Rental.car)
        .join(models.Car.car_class)
        .filter(models.Rental.user_id == current_user.id)
    )

    if status_filter is not None:
        query = query.filter(models.Rental.status == status_filter)

    rentals = query.all()
    return rentals


@router.get("/active", response_model=Optional[schemas.RentalReadDetailed])
def my_active_rental(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rental = (
        db.query(models.Rental)
        .join(models.Rental.car)
        .join(models.Car.car_class)
        .filter(
            models.Rental.user_id == current_user.id,
            models.Rental.status.in_(["booked", "in_progress"]),
        )
        .order_by(models.Rental.created_at.desc())
        .first()
    )

    return rental
