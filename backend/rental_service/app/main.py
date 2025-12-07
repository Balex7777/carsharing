from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import cars as cars_router
from .routers import rentals as rentals_router


def create_app() -> FastAPI:
    app = FastAPI(title="Carsharing Rental Service")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:8080"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    Base.metadata.create_all(bind=engine)

    app.include_router(cars_router.router)
    app.include_router(rentals_router.router)

    @app.get("/health")
    def health_check():
        return {"status": "ok"}

    return app


app = create_app()
