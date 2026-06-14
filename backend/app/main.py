from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import events  # ← nouveau


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting Event Tracker API...")
    yield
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

# Enregistrement des routers             ← nouveau
app.include_router(events.router)

@app.get("/health", tags=["health"])
def health():
    """Endpoint de vérification que l'API est opérationnelle."""
    return {"status": "ok"}