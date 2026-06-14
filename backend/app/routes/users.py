from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event, EventType
from app.schemas import UserSummary

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/{user_id}/summary", response_model=UserSummary)
def get_user_summary(user_id: str, db: Session = Depends(get_db)):
    """
    Retourne un résumé de l'activité d'un utilisateur.

    - **total_events** : nombre total d'événements
    - **by_type** : répartition par type d'événement
    - **first_event_at** : date du premier événement
    - **last_event_at** : date du dernier événement
    """
    # Requête 1 : métriques globales (total, première et dernière date)
    # On récupère tout en une seule requête agrégée
    stats = db.execute(
        select(
            func.count(Event.id).label("total"),
            func.min(Event.created_at).label("first_event_at"),
            func.max(Event.created_at).label("last_event_at"),
        ).where(Event.user_id == user_id)
    ).one()

    # Si aucun événement trouvé pour cet utilisateur → 404
    if stats.total == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No events found for user '{user_id}'",
        )

    # Requête 2 : répartition par type
    # GROUP BY type pour obtenir le compte par catégorie
    type_counts = db.execute(
        select(
            Event.type,
            func.count(Event.id).label("count"),
        )
        .where(Event.user_id == user_id)
        .group_by(Event.type)
    ).all()

    # Conversion en dict {type_value: count}
    # On utilise .value pour obtenir la string "login" et non l'enum EventType.LOGIN
    by_type = {row.type.value: row.count for row in type_counts}

    return UserSummary(
        user_id=user_id,
        total_events=stats.total,
        by_type=by_type,
        first_event_at=stats.first_event_at,
        last_event_at=stats.last_event_at,
    )