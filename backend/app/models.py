import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, String, JSON
from sqlalchemy.dialects.postgresql import UUID, ENUM as PgEnum

from app.database import Base


class EventType(str, enum.Enum):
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
        default=uuid.uuid4,
    )
    user_id = Column(String(255), nullable=False, index=True)

    type = Column(
        PgEnum(
            EventType,
            name="event_type",
            create_type=False,
            # ← LA CLÉ DU FIX
            # Sans ça : SQLAlchemy envoie 'LOGIN' (le nom Python)
            # Avec ça : SQLAlchemy envoie 'login' (la valeur .value)
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    payload = Column(JSON, nullable=True)