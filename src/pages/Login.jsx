import { useEffect, useState } from "react";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const result = await login(form);
      const destination = result.must_change_password
        ? "/change-password"
        : location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError, "Connexion impossible."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel auth-panel--visual">
        <div className="auth-brand">
          <span className="brand__mark">PM</span>
          <strong>Pulseboard</strong>
        </div>
        <div className="auth-copy">
          <span className="eyebrow eyebrow--light">Travail d’équipe, simplifié</span>
          <h1>Transformez les idées en livraisons concrètes.</h1>
          <p>
            Une vue claire des projets, des responsabilités et de l’avancement de
            toute votre équipe.
          </p>
        </div>
        <div className="auth-preview">
          <div className="auth-preview__bar">
            <span />
            <span />
            <span />
          </div>
          <div className="auth-preview__grid">
            <div className="preview-card preview-card--large">
              <small>Progression globale</small>
              <strong>78%</strong>
              <div className="progress"><span style={{ width: "78%" }} /></div>
            </div>
            <div className="preview-card"><small>Projets actifs</small><strong>12</strong></div>
            <div className="preview-card"><small>Tâches terminées</small><strong>148</strong></div>
          </div>
        </div>
      </section>

      <section className="auth-panel auth-panel--form">
        <div className="auth-form">
          <span className="eyebrow">Bienvenue</span>
          <h2>Connectez-vous à votre espace</h2>
          <p className="muted">Utilisez le compte créé par votre manager.</p>

          <Alert>{error}</Alert>

          <form onSubmit={handleSubmit}>
            <label className="field">
              <span>Adresse e-mail</span>
              <span className="input-with-icon">
                <FiMail />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="vous@entreprise.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </span>
            </label>

            <label className="field">
              <span>Mot de passe</span>
              <span className="input-with-icon">
                <FiLock />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Votre mot de passe"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </span>
            </label>

            <button className="button button--primary button--full" type="submit" disabled={submitting}>
              {submitting ? "Connexion…" : "Se connecter"}
              {!submitting && <FiArrowRight />}
            </button>
          </form>

          <p className="auth-help">
            Pas encore de compte ? Demandez à votre manager de vous ajouter à l’équipe.
          </p>
        </div>
      </section>
    </main>
  );
}
