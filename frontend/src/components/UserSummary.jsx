import { useState } from "react";
import { getUserSummary } from "../api.js";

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

// Couleurs associées à chaque type d'événement
const TYPE_COLORS = {
  login:       { bg: "#e8f5e9", color: "#2e7d32" },
  transaction: { bg: "#e3f2fd", color: "#1565c0" },
  report:      { bg: "#fff3e0", color: "#e65100" },
  logout:      { bg: "#f3e5f5", color: "#6a1b9a" },
  error:       { bg: "#ffebee", color: "#c62828" },
};

export default function UserSummary() {
  const [userId, setUserId] = useState("");
  const [summary, setSummary] = useState(null);   // null = pas encore cherché
  const [notFound, setNotFound] = useState(false); // true = 404
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();

    const trimmed = userId.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setSummary(null);
    setNotFound(false);

    try {
      const result = await getUserSummary(trimmed);

      if (result === null) {
        // getUserSummary retourne null sur 404
        setNotFound(true);
      } else {
        setSummary(result);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setUserId("");
    setSummary(null);
    setNotFound(false);
    setError(null);
  }

  // Calcule le total pour les barres de progression
  const maxCount = summary
    ? Math.max(...Object.values(summary.by_type))
    : 0;

  return (
    <div className="section">
      <h2>Résumé utilisateur</h2>

      {/* Formulaire de recherche */}
      <form onSubmit={handleSearch} noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="summary-user-id">user_id</label>
            <input
              id="summary-user-id"
              type="text"
              placeholder="ex: alice"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !userId.trim()}
          >
            {loading ? "Recherche..." : "Voir le résumé"}
          </button>

          {(summary || notFound) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
            >
              Réinitialiser
            </button>
          )}
        </div>
      </form>

      {/* États */}
      {error && (
        <p className="message-error">Erreur : {error}</p>
      )}
      {notFound && (
        <p className="message-info">
          Aucun événement trouvé pour l'utilisateur{" "}
          <strong>{userId}</strong>.
        </p>
      )}

      {/* Résumé */}
      {summary && (
        <div style={{ marginTop: "1.25rem" }}>

          {/* En-tête : user_id + total */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
            padding: "0.75rem 1rem",
            background: "#f8f8f8",
            borderRadius: "6px",
          }}>
            <div>
              <span style={{ fontSize: "0.85rem", color: "#888" }}>Utilisateur</span>
              <div style={{ fontWeight: 600, fontSize: "1.1rem" }}>
                {summary.user_id}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: "0.85rem", color: "#888" }}>
                Total événements
              </span>
              <div style={{
                fontWeight: 700,
                fontSize: "1.5rem",
                color: "#4f6ef7",
              }}>
                {summary.total_events}
              </div>
            </div>
          </div>

          {/* Répartition par type */}
          <h3 style={{
            fontSize: "0.9rem",
            fontWeight: 600,
            color: "#555",
            marginBottom: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}>
            Répartition par type
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {Object.entries(summary.by_type).map(([type, count]) => {
              const colors = TYPE_COLORS[type] || { bg: "#f5f5f5", color: "#333" };
              const percentage = maxCount > 0
                ? Math.round((count / summary.total_events) * 100)
                : 0;

              return (
                <div key={type}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.2rem",
                    fontSize: "0.9rem",
                  }}>
                    <span style={{
                      display: "inline-block",
                      padding: "0.1rem 0.5rem",
                      borderRadius: "10px",
                      background: colors.bg,
                      color: colors.color,
                      fontWeight: 500,
                      fontSize: "0.82rem",
                    }}>
                      {type}
                    </span>
                    <span style={{ color: "#555" }}>
                      {count} ({percentage}%)
                    </span>
                  </div>

                  {/* Barre de progression */}
                  <div style={{
                    height: "6px",
                    background: "#f0f0f0",
                    borderRadius: "3px",
                    overflow: "hidden",
                  }}>
                    <div style={{
                      height: "100%",
                      width: `${percentage}%`,
                      background: colors.color,
                      borderRadius: "3px",
                      transition: "width 0.3s ease",
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dates */}
          <div style={{
            display: "flex",
            gap: "1rem",
            marginTop: "1.25rem",
            flexWrap: "wrap",
          }}>
            <div style={{
              flex: 1,
              minWidth: "180px",
              padding: "0.75rem",
              background: "#f8f8f8",
              borderRadius: "6px",
            }}>
              <div style={{ fontSize: "0.8rem", color: "#888", marginBottom: "0.25rem" }}>
                Premier événement
              </div>
              <div style={{ fontWeight: 500, fontSize: "0.95rem" }}>
                {formatDate(summary.first_event_at)}
              </div>
            </div>

            <div style={{
              flex: 1,
              minWidth: "180px",
              padding: "0.75rem",
              background: "#f8f8f8",
              borderRadius: "6px",
            }}>
              <div style={{ fontSize: "0.8rem", color: "#888", marginBottom: "0.25rem" }}>
                Dernier événement
              </div>
              <div style={{ fontWeight: 500, fontSize: "0.95rem" }}>
                {formatDate(summary.last_event_at)}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}