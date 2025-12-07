from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal


class CarClassBase(BaseModel):
    name: str
    price_per_minute: Decimal
    description: Optional[str] = None


class CarClassCreate(CarClassBase):
    pass


class CarClassRead(CarClassBase):
    id: int

    class Config:
        from_attributes = True


class CarBase(BaseModel):
    brand: str
    model: str
    license_plate: str
    car_class_id: int
    is_active: bool = True


class CarCreate(CarBase):
    pass


class CarUpdate(BaseModel):
    brand: Optional[str] = None
    model: Optional[str] = None
    license_plate: Optional[str] = None
    car_class_id: Optional[int] = None
    is_active: Optional[bool] = None
    status: Optional[str] = None


class CarRead(BaseModel):
    id: int
    brand: str
    model: str
    license_plate: str
    is_active: bool
    status: str
    car_class: CarClassRead

    class Config:
        from_attributes = True


class RentalCreate(BaseModel):
    car_id: int


class RentalRead(BaseModel):
    id: int
    user_id: int
    car_id: int
    status: str
    created_at: datetime
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    total_price: Optional[Decimal] = None

    class Config:
        from_attributes = True


class RentalReadDetailed(RentalRead):
    car: CarRead
