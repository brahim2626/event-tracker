from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.models import EventType


# ─────────────────────────────────────────
# Schémas pour les événements
# ─────────────────────────────────────────

class EventCreate(BaseModel):
    """Schéma de validation pour la création d'un événement (POST /events)."""
    user_id: str = Field(
        ...,
        min_length=1,
        max_length=255,
        description="Identifiant de l'utilisateur",
    )
    type: EventType = Field(
        ...,
        description="Type d'événement parmi : login, transaction, report, logout, error",
    )
    payload: dict[str, Any] | None = Field(
        default=None,
        description="Données libres associées à l'événement (optionnel)",
    )


class EventRead(BaseModel):
    """Schéma de lecture d'un événement (réponse API)."""
    id: UUID
    user_id: str
    type: EventType
    created_at: datetime
    payload: dict[str, Any] | None

    model_config = {"from_attributes": True}


class EventListResponse(BaseModel):
    """Réponse paginée pour GET /events."""
    total: int = Field(..., description="Nombre total d'événements (avant pagination)")
    limit: int
    offset: int
    items: list[EventRead]


# ─────────────────────────────────────────
# Schémas pour le résumé utilisateur
# ─────────────────────────────────────────

class UserSummary(BaseModel):
    """Réponse pour GET /users/{user_id}/summary."""
    user_id: str
    total_events: int
    by_type: dict[str, int] = Field(
        ...,
        description="Nombre d'événements par type",
    )
    first_event_at: datetime
    last_event_at: datetime