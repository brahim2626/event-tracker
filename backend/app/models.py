import enum
import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, String, JSON
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class EventType(str, enum.Enum):
    """
    Liste fermée des types d'événements autorisés.
    Hérite de str pour la sérialisation JSON automatique.
    Doit correspondre exactement au TYPE ENUM défini dans init.sql.
    """
    LOGIN = "login"
    TRANSACTION = "transaction"
    REPORT = "report"
    LOGOUT = "logout"
    ERROR = "error"


class Event(Base):
    __tablename__ = "events"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,  # Généré côté Python (pas besoin de requête DB)
    )
    user_id = Column(String(255), nullable=False, index=True)
    type = Column(Enum(EventType), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )
    payload = Column(JSON, nullable=True)