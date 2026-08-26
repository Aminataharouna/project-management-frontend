import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

// ================================
// AUTH
// ================================
import Login from "./futures/auth/composent/Login";
import Signup from "./futures/auth/composent/Signup";
import ChangePassword from "./futures/auth/composent/ChangePassword";

// ================================
// PAGES
// ================================
import Dashboard from "./pages/Dashboard";
import UserManagement from "./pages/UserManagement";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>

          {/* =========================================
              PAGE DE CONNEXION
          ========================================= */}
          <Route
            path="/"
            element={<Login />}
          />

          {/* =========================================
              INSCRIPTION
          ========================================= */}
          <Route
            path="/signup"
            element={<Signup />}
          />

          {/* =========================================
              CHANGEMENT DE MOT DE PASSE
          ========================================= */}
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              TABLEAU DE BORD
          ========================================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              UTILISATEURS
          ========================================= */}
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              PROJETS
          ========================================= */}
          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              DÉTAIL D'UN PROJET
          ========================================= */}
          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              TÂCHES
          ========================================= */}
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              PARAMÈTRES
          ========================================= */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              ROUTE PAR DÉFAUT
          ========================================= */}
          <Route
            path="*"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;