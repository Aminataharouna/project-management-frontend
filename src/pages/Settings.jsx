import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiSettings } from "react-icons/fi";
import "../styles/Settings.css";

function Settings() {
  const navigate = useNavigate();

  return (
    <div className="settings-page">

      <div className="settings-header">

        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          <FiArrowLeft />
          Retour
        </button>

        <div className="settings-title">
          <FiSettings />
          <div>
            <h1>Paramètres</h1>
            <p>Gérez les paramètres de votre compte</p>
          </div>
        </div>

      </div>

      <div className="settings-card">

        <h2>Paramètres du compte</h2>

        <div className="setting-item">
          <div>
            <strong>Profil</strong>
            <p>Gérer les informations de votre profil</p>
          </div>

          <button
            onClick={() => navigate("/users")}
            className="setting-button"
          >
            Gérer
          </button>
        </div>

        <div className="setting-item">
          <div>
            <strong>Mot de passe</strong>
            <p>Modifier votre mot de passe</p>
          </div>

          <button
            onClick={() => navigate("/change-password")}
            className="setting-button"
          >
            Modifier
          </button>
        </div>

      </div>

    </div>
  );
}

export default Settings;