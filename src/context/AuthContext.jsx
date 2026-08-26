import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
} from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * ==============================
   * RESTAURER LA SESSION
   * ==============================
   */
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    console.log("===== RESTAURATION SESSION =====");
    console.log("Token :", storedToken);
    console.log("User :", storedUser);

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);

        setToken(storedToken);
        setUser(parsedUser);

        console.log("✅ Session restaurée");
      } catch (error) {
        console.error(
          "❌ Erreur lors de la lecture de l'utilisateur :",
          error
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
      }
    } else {
      console.log("❌ Aucune session trouvée");

      setToken(null);
      setUser(null);
    }

    setLoading(false);
  }, []);

  /**
   * ==============================
   * CONNEXION
   * ==============================
   */
  const login = useCallback((userData, authToken) => {
    console.log("===== LOGIN =====");
    console.log("Utilisateur :", userData);
    console.log("Token :", authToken);

    if (!authToken) {
      console.error("❌ Aucun token reçu");
      return;
    }

    setToken(authToken);
    setUser(userData);

    localStorage.setItem("token", authToken);
    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    console.log("✅ Session enregistrée");
  }, []);

  /**
   * ==============================
   * DÉCONNEXION
   * ==============================
   */
  const logout = useCallback(() => {
    console.log("===== LOGOUT =====");

    setToken(null);
    setUser(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  /**
   * ==============================
   * AUTHENTIFICATION
   * ==============================
   */
  const isAuthenticated =
    Boolean(token) && Boolean(user);

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
};