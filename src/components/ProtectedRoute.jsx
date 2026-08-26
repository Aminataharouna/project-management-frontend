import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  console.log("===== PROTECTED ROUTE =====");
  console.log("loading :", loading);
  console.log("user :", user);
  console.log("isAuthenticated :", isAuthenticated);
  console.log("token :", localStorage.getItem("token"));

  // Attendre que AuthContext ait terminé
  // de vérifier le localStorage
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div className="text-center">
          <div
            className="spinner-border text-primary"
            role="status"
          >
            <span className="visually-hidden">
              Chargement...
            </span>
          </div>

          <p className="mt-3">
            Vérification de la connexion...
          </p>
        </div>
      </div>
    );
  }

  // Une fois le chargement terminé,
  // vérifier l'authentification
  if (!isAuthenticated || !user) {
    console.log("❌ Utilisateur non authentifié");
    return <Navigate to="/" replace />;
  }

  console.log("✅ Utilisateur authentifié");

  return children;
}