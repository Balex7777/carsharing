from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Boolean,
    ForeignKey,
    Numeric,
    func,
)
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_admin = Column(Boolean, nullable=False, server_default="false")


class CarClass(Base):
    __tablename__ = "car_classes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    price_per_minute = Column(Numeric(10, 2), nullable=False)
    description = Column(String(255), nullable=True)

    cars = relationship("Car", back_populates="car_class")


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    brand = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    license_plate = Column(String(50), nullable=False, unique=True)

    car_class_id = Column(Integer, ForeignKey("car_classes.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, server_default="true")
    status = Column(String(50), nullable=False, server_default="available")

    car_class = relationship("CarClass", back_populates="cars")
    rentals = relationship("Rental", back_populates="car")


class Rental(Base):
    __tablename__ = "rentals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    car_id = Column(Integer, ForeignKey("cars.id"), nullable=False)

    status = Column(String(50), nullable=False, server_default="booked")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    start_time = Column(DateTime(timezone=True), nullable=True)
    end_time = Column(DateTime(timezone=True), nullable=True)

    total_price = Column(Numeric(10, 2), nullable=True)

    user = relationship("User")
    car = relationship("Car", back_populates="rentals")
