from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings


# Création du moteur SQLAlchemy
# pool_pre_ping=True : vérifie que la connexion est vivante avant chaque requête
# Utile en Docker où la DB peut redémarrer
engine = create_engine(settings.database_url, pool_pre_ping=True)

# Factory de sessions : une session = une transaction
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Classe de base dont hériteront tous les modèles SQLAlchemy
class Base(DeclarativeBase):
    pass


# Dépendance FastAPI : fournit une session DB à chaque requête
# Le finally garantit que la session est fermée même en cas d'erreur
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()