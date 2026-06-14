import { useState } from "react";
import { createEvent } from "../api.js";

const EVENT_TYPES = ["login", "transaction", "report", "logout", "error"];

// Vérifie qu'une string est du JSON valide ou vide
function isValidJson(str) {
  if (!str.trim()) return true; // Vide = valide (payload optionnel)
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

export default function EventForm({ onEventCreated }) {
  const [userId, setUserId] = useState("");
  const [type, setType] = useState("login");
  const [payloadStr, setPayloadStr] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [jsonError, setJsonError] = useState(null);

  // Validation du JSON en temps réel
  function handlePayloadChange(e) {
    const value = e.target.value;
    setPayloadStr(value);
    if (!isValidJson(value)) {
      setJsonError("JSON invalide");
    } else {
      setJsonError(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Vérification finale avant envoi
    if (!userId.trim()) {
      setError("Le champ user_id est obligatoire.");
      return;
    }
    if (!isValidJson(payloadStr)) {
      setError("Le payload doit être un JSON valide ou vide.");
      return;
    }

    // Construction du payload : null si vide, objet JSON sinon
    const payload = payloadStr.trim()
      ? JSON.parse(payloadStr)
      : null;

    setLoading(true);
    try {
      const created = await createEvent({ user_id: userId.trim(), type, payload });
      setSuccess(`Événement créé : ${created.type} pour ${created.user_id}`);

      // Réinitialisation du formulaire
      setUserId("");
      setType("login");
      setPayloadStr("");

      // Notifie le parent pour rafraîchir la liste
      onEventCreated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="section">
      <h2>Créer un événement</h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">

          {/* User ID */}
          <div className="form-group">
            <label htmlFor="event-user-id">
              user_id <span style={{ color: "#d32f2f" }}>*</span>
            </label>
            <input
              id="event-user-id"
              type="text"
              placeholder="ex: alice"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Type */}
          <div className="form-group">
            <label htmlFor="event-type">Type</label>
            <select
              id="event-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={loading}
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Payload JSON */}
        <div className="form-group" style={{ marginBottom: "1rem" }}>
          <label htmlFor="event-payload">
            payload{" "}
            <span style={{ color: "#999", fontWeight: 400 }}>
              (JSON optionnel)
            </span>
          </label>
          <textarea
            id="event-payload"
            placeholder={'ex: {"ip": "127.0.0.1", "browser": "Firefox"}'}
            value={payloadStr}
            onChange={handlePayloadChange}
            disabled={loading}
          />
          {jsonError && (
            <span className="message-error" style={{ padding: "0.25rem 0" }}>
              {jsonError}
            </span>
          )}
        </div>

        {/* Bouton */}
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || !!jsonError}
        >
          {loading ? "Envoi..." : "Créer l'événement"}
        </button>
      </form>

      {/* Feedback */}
      {error && (
        <p className="message-error" style={{ marginTop: "0.75rem" }}>
          {error}
        </p>
      )}
      {success && (
        <p className="message-success" style={{ marginTop: "0.75rem" }}>
          ✓ {success}
        </p>
      )}
    </div>
  );
}