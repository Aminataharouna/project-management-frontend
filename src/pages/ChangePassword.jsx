import { useState } from "react";
import { FiArrowRight, FiKey } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Alert, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { api, getApiError } from "../services/api";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    old_password: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.password_confirmation) {
      setError("Les deux nouveaux mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      await api.put("/password", form);
      await refreshUser();
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError, "Le mot de passe n’a pas pu être modifié."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="narrow-page">
      <PageHeader
        eyebrow="Sécurité"
        title="Modifier votre mot de passe"
        description="Choisissez un mot de passe d’au moins huit caractères."
      />
      <section className="card settings-card">
        <div className="settings-card__icon"><FiKey /></div>
        <Alert>{error}</Alert>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field field--full">
            <span>Mot de passe actuel</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={form.old_password}
              onChange={(event) => setForm({ ...form, old_password: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Nouveau mot de passe</span>
            <input
              type="password"
              required
              minLength="8"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Confirmation</span>
            <input
              type="password"
              required
              minLength="8"
              autoComplete="new-password"
              value={form.password_confirmation}
              onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })}
            />
          </label>
          <div className="form-actions field--full">
            <button className="button button--ghost" type="button" onClick={() => navigate(-1)}>
              Annuler
            </button>
            <button className="button button--primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer"} <FiArrowRight />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
