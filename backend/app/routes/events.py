from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event, EventType
from app.schemas import EventCreate, EventListResponse, EventRead

router = APIRouter(prefix="/events", tags=["events"])


@router.post("", response_model=EventRead, status_code=201)
def create_event(event_in: EventCreate, db: Session = Depends(get_db)):
    """
    Crée un nouvel événement.

    - **user_id** : identifiant de l'utilisateur (obligatoire)
    - **type** : type d'événement parmi login, transaction, report, logout, error
    - **payload** : données libres associées (optionnel)
    """
    event = Event(
        user_id=event_in.user_id,
        type=event_in.type,
        payload=event_in.payload,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.get("", response_model=EventListResponse)
def list_events(
    user_id: Annotated[str | None, Query(description="Filtrer par user_id")] = None,
    type: Annotated[EventType | None, Query(description="Filtrer par type")] = None,
    limit: Annotated[int, Query(ge=1, le=100, description="Nombre max de résultats")] = 50,
    offset: Annotated[int, Query(ge=0, description="Décalage pour la pagination")] = 0,
    db: Session = Depends(get_db),
):
    """
    Liste les événements avec filtres optionnels et pagination.

    - **user_id** : filtre optionnel par utilisateur
    - **type** : filtre optionnel par type d'événement
    - **limit** : nombre de résultats par page (1-100, défaut 50)
    - **offset** : décalage pour la pagination (défaut 0)
    """
    # Construction de la requête de base
    query = select(Event).order_by(Event.created_at.desc())

    # Application des filtres optionnels
    if user_id:
        query = query.where(Event.user_id == user_id)
    if type:
        query = query.where(Event.type == type)

    # Requête COUNT séparée pour le total (sans limit/offset)
    count_query = select(func.count()).select_from(query.subquery())
    total = db.execute(count_query).scalar_one()

    # Requête paginée
    events = db.execute(query.offset(offset).limit(limit)).scalars().all()

    return EventListResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=events,
    )