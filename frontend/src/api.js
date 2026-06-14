// Toutes les fonctions qui communiquent avec le backend sont ici.
// Avantage : si l'URL de base change, on la modifie à un seul endroit.
// Avantage : les composants ne font jamais de fetch() directement.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Crée un nouvel événement.
 * @param {Object} eventData - { user_id, type, payload }
 * @returns {Promise<Object>} L'événement créé
 */
export async function createEvent(eventData) {
  const response = await fetch(`${BASE_URL}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(eventData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Erreur lors de la création de l'événement");
  }

  return response.json();
}

/**
 * Liste les événements avec filtres optionnels.
 * @param {Object} filters - { user_id?, type?, limit?, offset? }
 * @returns {Promise<Object>} { total, limit, offset, items }
 */
export async function listEvents(filters = {}) {
  // Construit les query params en ignorant les valeurs vides
  const params = new URLSearchParams();
  if (filters.user_id) params.append("user_id", filters.user_id);
  if (filters.type) params.append("type", filters.type);
  if (filters.limit) params.append("limit", filters.limit);
  if (filters.offset) params.append("offset", filters.offset);

  const response = await fetch(`${BASE_URL}/events?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Erreur lors de la récupération des événements");
  }

  return response.json();
}

/**
 * Récupère le résumé d'un utilisateur.
 * @param {string} userId
 * @returns {Promise<Object>} Le résumé utilisateur
 */
export async function getUserSummary(userId) {
  const response = await fetch(`${BASE_URL}/users/${encodeURIComponent(userId)}/summary`);

  if (response.status === 404) {
    return null; // Utilisateur sans événements — cas normal
  }

  if (!response.ok) {
    throw new Error("Erreur lors de la récupération du résumé");
  }

  return response.json();
}