from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Exécuté au démarrage de l'application
    print("Starting Event Tracker API...")
    yield
    # Exécuté à l'arrêt de l'application
    print("Shutting down Event Tracker API...")


app = FastAPI(
    title="Event Tracker API",
    description="Mini API de suivi d'événements utilisateurs",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health():
    """Endpoint de vérification que l'API est opérationnelle."""
    return {"status": "ok"}