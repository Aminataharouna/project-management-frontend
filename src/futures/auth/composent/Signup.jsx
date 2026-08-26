import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "developer",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");

    // Validation
    if (formData.password !== formData.password_confirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);

    try {
      const api = axios.create({
        baseURL: "http://127.0.0.1:8000/api",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });

      const response = await api.post("/signup", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        role: formData.role,
      });

      console.log("Inscription réussie :", response.data);

      // Redirect to login after successful signup
      alert("Inscription réussie! Veuillez vous connecter.");
      navigate("/");
    } catch (error) {
      console.error("Erreur inscription :", error);
      setError(
        error?.response?.data?.message ||
          "Une erreur est survenue lors de l'inscription."
      );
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
            Créer un compte
          </h2>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Nom complet
              </label>
              <input
                id="name"
                type="text"
                className="form-control"
                name="name"
                placeholder="Entrer votre nom"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="form-control"
                name="email"
                placeholder="Entrer votre email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                className="form-control"
                name="password"
                placeholder="Entrer votre mot de passe"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <small className="text-muted">
                Minimum 6 caractères
              </small>
            </div>

            <div className="mb-3">
              <label
                htmlFor="password_confirmation"
                className="form-label"
              >
                Confirmer le mot de passe
              </label>
              <input
                id="password_confirmation"
                type="password"
                className="form-control"
                name="password_confirmation"
                placeholder="Confirmer votre mot de passe"
                value={formData.password_confirmation}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="role" className="form-label">
                Rôle
              </label>
              <select
                id="role"
                className="form-select"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="developer">Développeur</option>
                <option value="lead">Lead</option>
                <option value="manager">Manager</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? "Inscription en cours..." : "S'inscrire"}
            </button>
          </form>

          <p className="text-center mt-3">
            Vous avez déjà un compte?{" "}
            <Link to="/" className="text-decoration-none">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
