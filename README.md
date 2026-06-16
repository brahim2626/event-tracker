# Event Tracker

Mini API de suivi d'événements utilisateurs — test technique réalisé avec FastAPI, PostgreSQL, React et Docker.

---

## Lancement rapide

**Prérequis : Docker Desktop démarré**

```bash
git clone https://github.com/brahim2626/event-tracker.git
cd event-tracker
cp .env.example .env
docker-compose up --build
```
============================
C'est tout. Aucune étape cachée.

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API | http://localhost:8000 |
| Swagger | http://localhost:8000/docs |
| Health check | http://localhost:8000/health |

---
 
## Interface

### Liste des événements avec filtres
![Liste des événements](https://github.com/user-attachments/assets/5da9a94c-656e-49d8-a0b6-9eddc173eec9)

### Création d'un événement
![Formulaire de création](https://github.com/user-attachments/assets/ca0b209f-e7de-4be3-b4bb-2b6e039e2386)

### Résumé d'activité utilisateur
![Résumé utilisateur](https://github.com/user-attachments/assets/d8f31f19-a970-47d8-8136-173580207c07)



## Structure du projet

event-tracker/

├── backend/

│   ├── app/

│   │   ├── config.py        # Variables d'environnement (pydantic-settings)

│   │   ├── database.py      # Connexion SQLAlchemy, session factory

│   │   ├── main.py          # Application FastAPI, CORS, lifespan

│   │   ├── models.py        # Modèle ORM Event

│   │   ├── schemas.py       # Schémas Pydantic (input/output)

│   │   └── routes/

│   │       ├── events.py    # POST /events, GET /events

│   │       └── users.py     # GET /users/{user_id}/summary

│   ├── tests/

│   │   ├── conftest.py      # Fixtures pytest, base SQLite de test

│   │   └── test_events.py   # 11 tests API

│   ├── Dockerfile

│   └── requirements.txt

├── frontend/

│   ├── src/

│   │   ├── api.js           # Fonctions fetch centralisées

│   │   ├── App.jsx          # Composant racine

│   │   └── components/

│   │       ├── EventForm.jsx    # Formulaire de création

│   │       ├── EventList.jsx    # Liste avec filtres et pagination

│   │       └── UserSummary.jsx  # Résumé d'activité utilisateur

│   ├── Dockerfile

│   └── vite.config.js

├── database/

│   └── init.sql             # Schéma PostgreSQL (ENUM, table, index)

├── docker-compose.yml

├── .env.example

└── README.md

---

## Endpoints API

### `POST /events`
Crée un événement.

```bash
curl -X POST http://localhost:8000/events \
  -H "Content-Type: application/json" \
  -d '{"user_id": "alice", "type": "login", "payload": {"ip": "127.0.0.1"}}'
```

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "user_id": "alice",
  "type": "login",
  "created_at": "2026-06-01T10:00:00Z",
  "payload": {"ip": "127.0.0.1"}
}
```

Types autorisés : `login` `transaction` `report` `logout` `error`

---

### `GET /events`
Liste les événements avec filtres et pagination.

```bash
curl "http://localhost:8000/events?user_id=alice&type=login&limit=10&offset=0"
```

```json
{
  "total": 3,
  "limit": 10,
  "offset": 0,
  "items": [...]
}
```

| Paramètre | Type | Défaut | Description |
|---|---|---|---|
| `user_id` | string | — | Filtre par utilisateur |
| `type` | string | — | Filtre par type |
| `limit` | int (1-100) | 50 | Résultats par page |
| `offset` | int (≥0) | 0 | Décalage |

---

### `GET /users/{user_id}/summary`
Résumé d'activité d'un utilisateur.

```bash
curl http://localhost:8000/users/alice/summary
```

```json
{
  "user_id": "alice",
  "total_events": 15,
  "by_type": {
    "login": 10,
    "transaction": 4,
    "report": 1
  },
  "first_event_at": "2026-05-01T08:00:00Z",
  "last_event_at": "2026-06-01T10:00:00Z"
}
```

Retourne `404` si aucun événement trouvé pour cet utilisateur.

---

## Choix techniques

### Backend — FastAPI

FastAPI impose une validation automatique via Pydantic à chaque entrée. Un type invalide ou un champ manquant retourne un `422` avec un message explicite sans écrire une seule ligne de code de validation manuelle. La documentation Swagger est générée automatiquement sur `/docs`.

### Base de données — PostgreSQL + script SQL

Le schéma est défini dans `database/init.sql` exécuté automatiquement au premier démarrage du conteneur. J'ai choisi un script SQL plutôt qu'Alembic : Alembic est pertinent pour des migrations successives sur un projet qui évolue dans le temps. Ici le schéma est stable — un script est plus simple, plus lisible, plus facile à débugger.

Choix du schéma :
- `UUID` en clé primaire : évite l'énumération des ressources via des IDs séquentiels
- `TIMESTAMPTZ` : stockage timezone-aware en UTC, évite les bugs silencieux liés aux fuseaux horaires
- `JSONB` : plus rapide que `JSON`, indexable, stocké en binaire
- `ENUM` PostgreSQL : contrainte d'intégrité garantie au niveau base, pas seulement applicatif
- Index sur `user_id`, `type`, `created_at` : couvrent les requêtes les plus fréquentes

### ORM — SQLAlchemy 2.x

Standard Python pour l'accès aux bases relationnelles. La syntaxe SQLAlchemy 2.x avec `select()` est plus explicite et plus proche du SQL réel que l'ancienne API. J'ai utilisé `String(50)` pour la colonne `type` dans le modèle (au lieu de `PgEnum`) pour permettre les tests avec SQLite sans dépendance à PostgreSQL. La contrainte ENUM reste garantie par Pydantic côté applicatif et par le type PostgreSQL natif via `init.sql` en production.

### Frontend — React + Vite

Une seule page avec trois composants indépendants. Vite démarre en quelques secondes et ne nécessite aucune configuration. Tous les appels API sont centralisés dans `api.js` — si l'URL de base change, une seule ligne à modifier.

Le frontend utilise le serveur de développement Vite plutôt qu'un build nginx. Pour ce périmètre, c'est un choix assumé : un build de production avec nginx aurait nécessité un Dockerfile multi-stage et une configuration de reverse proxy qui n'apportent pas de valeur dans le cadre de ce test.

### Docker

Le `healthcheck` sur le service PostgreSQL avec `pg_isready` garantit que le backend ne démarre qu'une fois la base réellement prête à accepter des connexions — et non simplement démarrée. Sans ça, le backend peut planter au premier démarrage si PostgreSQL n'a pas encore terminé son initialisation.

`VITE_API_URL` est résolue en `http://localhost:8000` et non `http://backend:8000` car le code Vite s'exécute dans le navigateur de l'hôte, qui ne connaît pas le réseau interne Docker.

---

## Tests

11 tests couvrant les cas nominaux et les cas limites :

```bash
cd backend
source .venv/Scripts/activate   # Windows
# source .venv/bin/activate     # Linux/Mac

export DATABASE_URL="sqlite:///./test.db"
export CORS_ORIGINS="http://localhost:5173"

pytest tests/ -v
```

Les tests utilisent SQLite en mémoire — pas besoin de PostgreSQL ni de Docker pour les lancer. La base est réinitialisée entre chaque test via les fixtures pytest.

---

## Ce qui fonctionne

- `POST /events` — création avec validation Pydantic
- `GET /events` — listing avec filtres `user_id` / `type` et pagination `limit`/`offset`
- `GET /users/{user_id}/summary` — total, répartition par type, première et dernière date
- Interface React : formulaire, liste filtrée, résumé utilisateur
- Persistance des données entre les redémarrages (`docker-compose down` / `up`)
- `docker-compose up --build` — lancement complet sans étape manuelle

## Ce qui manque / ce que j'aurais fait avec plus de temps

- **Filtre par date** sur `GET /events` (`from` / `to`) — requête simple à ajouter
- **Build de production** du frontend avec nginx — le serveur Vite actuel n'est pas adapté à un déploiement réel
- **Alembic** pour les migrations si le schéma devait évoluer
- **Tests d'intégration** avec la vraie base PostgreSQL via Docker dans la CI
- **CI GitHub Actions** — lint, tests automatiques à chaque push
- **Pagination côté frontend** — l'UI ne propose pas encore de navigation entre les pages

---

## Temps passé

| Phase | Temps |
|---|---|
| Analyse + conception | ~20 min |
| Backend (modèle, routes, schémas) | ~60 min |
| Frontend (3 composants) | ~40 min |
| Docker + intégration | ~30 min |
| Tests + debugging | ~40 min |
| README + commits | ~20 min |
| **Total** | **~3h30** |

Le dépassement vient principalement du debugging de la compatibilité SQLAlchemy / Python 3.14 et de la gestion du type ENUM PostgreSQL avec psycopg2 sur Windows.

---

## Usage de l'IA

J'ai utilisé Claude (Anthropic) tout au long de ce projet, de façon transparente et documentée comme demandé.

**Ce que l'IA a fait :**
- Guider la conception (structure du projet, schéma DB, contrats API)
- Générer les fichiers de base (modèles, schémas, routes, composants React)
- Diagnostiquer les erreurs à partir des logs (`PgEnum` / `values_callable`, compatibilité Python 3.14, `psycopg2` sur Windows)
- Proposer le plan de commits Git

**Ce que j'ai fait :**
- Lire, comprendre et valider chaque fichier avant de l'intégrer
- Exécuter les commandes et interpréter les résultats
- Identifier les erreurs et les soumettre pour diagnostic
- Prendre les décisions d'architecture (script SQL vs Alembic, Vite dev vs nginx, etc.)

**Ce que l'IA ne remplace pas :**
Comprendre pourquoi `row.type.value` échoue sur SQLite, ou pourquoi `VITE_API_URL` ne peut pas pointer vers `backend:8000` depuis le navigateur — ce sont des décisions de compréhension qui restent du ressort du développeur. L'IA accélère l'exécution, elle ne remplace pas le raisonnement.

