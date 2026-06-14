import { useState, useEffect, useCallback } from "react";
import { listEvents } from "../api.js";

// Types d'événements disponibles — doit correspondre à l'enum backend
const EVENT_TYPES = ["login", "transaction", "report", "logout", "error"];
const LIMIT = 10;

// Formate une date ISO en format lisible
function formatDate(isoString) {
  return new Date(isoString).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EventList({ refreshTrigger }) {
  // Filtres contrôlés
  const [userIdFilter, setUserIdFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [offset, setOffset] = useState(0);

  // État de la réponse API
  const [data, setData] = useState(null);    // { total, items, limit, offset }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Chargement des événements
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listEvents({
        user_id: userIdFilter.trim() || undefined,
        type: typeFilter || undefined,
        limit: LIMIT,
        offset,
      });
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userIdFilter, typeFilter, offset, refreshTrigger]);

  // Recharge quand les filtres, la pagination ou refreshTrigger changent
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Quand on change un filtre, on revient à la page 0
  function handleFilterChange(setter) {
    return (e) => {
      setter(e.target.value);
      setOffset(0);
    };
  }

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 0;
  const currentPage = Math.floor(offset / LIMIT) + 1;

  return (
    <div className="section">
      <h2>Événements</h2>

      {/* Filtres */}
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="filter-user">Filtrer par user_id</label>
          <input
            id="filter-user"
            type="text"
            placeholder="ex: alice"
            value={userIdFilter}
            onChange={handleFilterChange(setUserIdFilter)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="filter-type">Filtrer par type</label>
          <select
            id="filter-type"
            value={typeFilter}
            onChange={handleFilterChange(setTypeFilter)}
          >
            <option value="">Tous les types</option>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <button
          className="btn-secondary"
          onClick={() => {
            setUserIdFilter("");
            setTypeFilter("");
            setOffset(0);
          }}
        >
          Réinitialiser
        </button>
      </div>

      {/* États */}
      {loading && <p className="message-info">Chargement...</p>}
      {error && <p className="message-error">Erreur : {error}</p>}

      {/* Tableau */}
      {!loading && !error && data && (
        <>
          <p className="message-info" style={{ marginBottom: "0.75rem" }}>
            {data.total} événement{data.total !== 1 ? "s" : ""} trouvé
            {data.total !== 1 ? "s" : ""}
          </p>

          {data.items.length === 0 ? (
            <p className="message-info">Aucun événement pour ces filtres.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Payload</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((event) => (
                  <tr key={event.id}>
                    <td>{event.user_id}</td>
                    <td>
                      <span className="badge">{event.type}</span>
                    </td>
                    <td>{formatDate(event.created_at)}</td>
                    <td>
                      {event.payload ? (
                        <code style={{ fontSize: "0.8rem" }}>
                          {JSON.stringify(event.payload)}
                        </code>
                      ) : (
                        <span className="message-info">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn-secondary"
                onClick={() => setOffset((o) => Math.max(0, o - LIMIT))}
                disabled={offset === 0}
              >
                ← Précédent
              </button>
              <span>
                Page {currentPage} / {totalPages}
              </span>
              <button
                className="btn-secondary"
                onClick={() => setOffset((o) => o + LIMIT)}
                disabled={currentPage >= totalPages}
              >
                Suivant →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}