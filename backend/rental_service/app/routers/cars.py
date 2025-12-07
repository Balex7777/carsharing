from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from ..dependencies import get_current_admin, get_current_user

router = APIRouter(
    prefix="/api",
    tags=["cars"],
)


@router.post(
    "/car-classes",
    response_model=schemas.CarClassRead,
)
def create_car_class(
    car_class_in: schemas.CarClassCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    existing = (
        db.query(models.CarClass)
        .filter(models.CarClass.name == car_class_in.name)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Car class with this name already exists",
        )

    car_class = models.CarClass(
        name=car_class_in.name,
        price_per_minute=car_class_in.price_per_minute,
        description=car_class_in.description,
    )
    db.add(car_class)
    db.commit()
    db.refresh(car_class)
    return car_class


@router.get(
    "/car-classes",
    response_model=List[schemas.CarClassRead],
)
def list_car_classes(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    classes = db.query(models.CarClass).all()
    return classes


@router.post(
    "/cars",
    response_model=schemas.CarRead,
)
def create_car(
    car_in: schemas.CarCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    car_class = (
        db.query(models.CarClass)
        .filter(models.CarClass.id == car_in.car_class_id)
        .first()
    )
    if not car_class:
        raise HTTPException(
            status_code=400,
            detail="Car class not found",
        )

    existing_plate = (
        db.query(models.Car)
        .filter(models.Car.license_plate == car_in.license_plate)
        .first()
    )
    if existing_plate:
        raise HTTPException(
            status_code=400,
            detail="Car with this license plate already exists",
        )

    car = models.Car(
        brand=car_in.brand,
        model=car_in.model,
        license_plate=car_in.license_plate,
        car_class_id=car_in.car_class_id,
        is_active=car_in.is_active,
    )
    db.add(car)
    db.commit()
    db.refresh(car)
    return car


@router.get(
    "/cars",
    response_model=List[schemas.CarRead],
)
def list_cars(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
    car_class_id: Optional[int] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    only_available: bool = Query(True),
):
    query = (
        db.query(models.Car)
        .join(models.Car.car_class)
        .filter(models.Car.is_active.is_(True))
    )

    if only_available:
        query = query.filter(models.Car.status == "available")

    if car_class_id is not None:
        query = query.filter(models.Car.car_class_id == car_class_id)

    if min_price is not None:
        query = query.filter(models.CarClass.price_per_minute >= min_price)

    if max_price is not None:
        query = query.filter(models.CarClass.price_per_minute <= max_price)

    cars = query.all()
    return cars


@router.get(
    "/cars/{car_id}",
    response_model=schemas.CarRead,
)
def get_car(
    car_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    car = db.query(models.Car).filter(models.Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    return car


@router.put(
    "/cars/{car_id}",
    response_model=schemas.CarRead,
)
def update_car(
    car_id: int,
    car_in: schemas.CarUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    car = db.query(models.Car).filter(models.Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    if car_in.brand is not None:
        car.brand = car_in.brand
    if car_in.model is not None:
        car.model = car_in.model
    if car_in.license_plate is not None:
        car.license_plate = car_in.license_plate
    if car_in.car_class_id is not None:
        car_class = (
            db.query(models.CarClass)
            .filter(models.CarClass.id == car_in.car_class_id)
            .first()
        )
        if not car_class:
            raise HTTPException(
                status_code=400,
                detail="New car class not found",
            )
        car.car_class_id = car_in.car_class_id
    if car_in.is_active is not None:
        car.is_active = car_in.is_active
    if car_in.status is not None:
        car.status = car_in.status

    db.commit()
    db.refresh(car)
    return car


@router.delete(
    "/cars/{car_id}",
    status_code=204,
)
def delete_car(
    car_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_admin),
):
    car = db.query(models.Car).filter(models.Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    car.is_active = False
    car.status = "available"
    db.commit()
    return
