from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import auth as auth_router


def create_app() -> FastAPI:
    app = FastAPI(title="Carsharing Auth Service")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:8080"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    Base.metadata.create_all(bind=engine)

    app.include_router(auth_router.router)

    @app.get("/health")
    def health_check():
        return {"status": "ok"}

    return app


app = create_app()
