import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword } from "../../../services/authService";

function ChangePassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Vérifier que les nouveaux mots de passe correspondent
    if (password !== passwordConfirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    // Le backend Laravel demande au minimum 8 caractères
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);

    try {
      // Envoi des noms de champs exacts attendus par Laravel
      const response = await changePassword({
        old_password: currentPassword,
        password: password,
        password_confirmation: passwordConfirmation,
      });

      console.log("Mot de passe modifié :", response.data);

      setSuccess("Mot de passe modifié avec succès !");

      // Redirection immédiate vers le dashboard
      navigate("/dashboard", { replace: true });

    } catch (erreur) {
      console.error(
        "Erreur changement mot de passe :",
        erreur.response?.data || erreur
      );

      // Gestion des erreurs de validation Laravel
      if (erreur?.response?.data?.errors) {
        const errors = erreur.response.data.errors;

        const firstError =
          errors.old_password?.[0] ||
          errors.password?.[0] ||
          errors.password_confirmation?.[0];

        setError(
          firstError ||
          "Veuillez vérifier les informations saisies."
        );
      } else {
        setError(
          erreur?.response?.data?.message ||
          "Une erreur est survenue lors du changement de mot de passe."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div
        className="card shadow mx-auto"
        style={{ maxWidth: "500px" }}
      >
        <div className="card-body">
          <h2 className="text-center mb-4">
            Changer le mot de passe
          </h2>

          {/* Message d'erreur */}
          {error && (
            <div
              className="alert alert-danger"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* Message de succès */}
          {success && (
            <div
              className="alert alert-success"
              role="alert"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Mot de passe actuel */}
            <div className="mb-3">
              <label
                htmlFor="currentPassword"
                className="form-label"
              >
                Mot de passe actuel
              </label>

              <input
                id="currentPassword"
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                disabled={loading}
                required
              />
            </div>

            {/* Nouveau mot de passe */}
            <div className="mb-3">
              <label
                htmlFor="password"
                className="form-label"
              >
                Nouveau mot de passe
              </label>

              <input
                id="password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                disabled={loading}
                minLength="8"
                required
              />

              <small className="text-muted">
                Minimum 8 caractères
              </small>
            </div>

            {/* Confirmation */}
            <div className="mb-3">
              <label
                htmlFor="passwordConfirmation"
                className="form-label"
              >
                Confirmer le nouveau mot de passe
              </label>

              <input
                id="passwordConfirmation"
                type="password"
                className="form-control"
                value={passwordConfirmation}
                onChange={(e) =>
                  setPasswordConfirmation(e.target.value)
                }
                disabled={loading}
                minLength="8"
                required
              />
            </div>

            {/* Bouton */}
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading
                ? "Modification en cours..."
                : "Modifier le mot de passe"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;