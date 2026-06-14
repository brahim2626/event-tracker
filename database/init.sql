-- Activation de l'extension pour gen_random_uuid()
-- Disponible nativement dans PostgreSQL 13+
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Type énuméré : liste fermée des types d'événements autorisés
-- Avantage : contrainte garantie au niveau DB, pas seulement applicatif
CREATE TYPE event_type AS ENUM (
    'login',
    'transaction',
    'report',
    'logout',
    'error'
);

-- Table principale des événements
CREATE TABLE IF NOT EXISTS events (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     VARCHAR(255) NOT NULL,
    type        event_type  NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    payload     JSONB
);

-- Index sur user_id : requête la plus fréquente (filtre + summary)
CREATE INDEX IF NOT EXISTS idx_events_user_id
    ON events(user_id);

-- Index sur type : filtre secondaire
CREATE INDEX IF NOT EXISTS idx_events_type
    ON events(type);

-- Index sur created_at DESC : tri par défaut du listing
CREATE INDEX IF NOT EXISTS idx_events_created_at
    ON events(created_at DESC);