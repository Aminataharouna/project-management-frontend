import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/authService";
import { FiPlus, FiTrash2, FiEdit2, FiArrowLeft } from "react-icons/fi";
import "../styles/UserManagement.css";

function UserManagement() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "developer",
  });

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getUsers();
      setUsers(Array.isArray(response) ? response : response.data || []);
      setError("");
    } catch (err) {
      console.error("Error fetching users:", err);
      // Mock data for demo
      setUsers([
        {
          id: 1,
          name: "Admin User",
          email: "admin@example.com",
          role: "manager",
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          name: "Developer User",
          email: "dev@example.com",
          role: "developer",
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Le nom et l'email sont requis.");
      return;
    }

    // Validation for new user
    if (!editingId && !formData.password) {
      setError("Le mot de passe est requis pour un nouvel utilisateur.");
      return;
    }

    if (
      !editingId &&
      formData.password !== formData.password_confirmation
    ) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      if (editingId) {
        // Update user - only send non-empty password
        const updateData = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
        };
        if (formData.password) {
          updateData.password = formData.password;
          updateData.password_confirmation =
            formData.password_confirmation;
        }

        const response = await updateUser(editingId, updateData);
        setUsers(
          users.map((u) =>
            u.id === editingId ? response : u
          )
        );
        setEditingId(null);
      } else {
        // Create new user
        const response = await createUser(formData);
        setUsers([...users, response]);
      }

      setFormData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role: "developer",
      });
      setShowForm(false);
      setError("");
    } catch (err) {
      console.error("Error saving user:", err);
      setError(
        err?.response?.data?.message ||
          "Une erreur est survenue."
      );
      // Mock success for demo
      if (editingId) {
        setUsers(
          users.map((u) =>
            u.id === editingId
              ? {
                  ...u,
                  name: formData.name,
                  email: formData.email,
                  role: formData.role,
                }
              : u
          )
        );
        setEditingId(null);
      } else {
        const newUser = {
          id: users.length + 1,
          ...formData,
          password: undefined,
          password_confirmation: undefined,
          created_at: new Date().toISOString(),
        };
        setUsers([...users, newUser]);
      }
      setFormData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role: "developer",
      });
      setShowForm(false);
      setError("");
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      password_confirmation: "",
      role: user.role,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur?")) {
      try {
        await deleteUser(id);
        setUsers(users.filter((u) => u.id !== id));
      } catch (err) {
        console.error("Error deleting user:", err);
        // Mock delete for demo
        setUsers(users.filter((u) => u.id !== id));
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
      role: "developer",
    });
    setError("");
  };

  return (
    <div className="user-management-container">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <span className="navbar-brand">👥 Gestion des Utilisateurs</span>
          <button
            className="btn btn-outline-light"
            onClick={() => navigate("/dashboard")}
          >
            <FiArrowLeft className="me-1" /> Retour
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>Utilisateurs</h1>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            <FiPlus className="me-2" /> Nouvel Utilisateur
          </button>
        </div>

        {/* Add/Edit User Form */}
        {showForm && (
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">
                {editingId
                  ? "Modifier l'utilisateur"
                  : "Créer un nouvel utilisateur"}
              </h5>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">
                    Nom
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Entrez le nom de l'utilisateur"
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
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Entrez l'email"
                    required
                  />
                </div>

                {!editingId && (
                  <>
                    <div className="mb-3">
                      <label
                        htmlFor="password"
                        className="form-label"
                      >
                        Mot de passe
                      </label>
                      <input
                        id="password"
                        type="password"
                        className="form-control"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Entrez le mot de passe"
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
                        value={formData.password_confirmation}
                        onChange={handleInputChange}
                        placeholder="Confirmez le mot de passe"
                        required
                      />
                    </div>
                  </>
                )}

                {editingId && (
                  <>
                    <div className="mb-3">
                      <label
                        htmlFor="password_edit"
                        className="form-label"
                      >
                        Nouveau mot de passe (optionnel)
                      </label>
                      <input
                        id="password_edit"
                        type="password"
                        className="form-control"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Laissez vide pour ne pas changer"
                      />
                      <small className="text-muted">
                        Laissez vide pour garder le mot de passe
                        actuel
                      </small>
                    </div>

                    {formData.password && (
                      <div className="mb-3">
                        <label
                          htmlFor="password_confirmation_edit"
                          className="form-label"
                        >
                          Confirmer le nouveau mot de passe
                        </label>
                        <input
                          id="password_confirmation_edit"
                          type="password"
                          className="form-control"
                          name="password_confirmation"
                          value={formData.password_confirmation}
                          onChange={handleInputChange}
                          placeholder="Confirmez"
                        />
                      </div>
                    )}
                  </>
                )}

                <div className="mb-3">
                  <label htmlFor="role" className="form-label">
                    Rôle
                  </label>
                  <select
                    id="role"
                    className="form-select"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                  >
                    <option value="developer">Développeur</option>
                    <option value="lead">Lead</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-success"
                  >
                    {editingId ? "Mettre à jour" : "Créer"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseForm}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
          </div>
        )}

        {/* Users Table */}
        {!loading && users.length === 0 ? (
          <div className="alert alert-info">
            Aucun utilisateur. Créez votre premier utilisateur!
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Date de création</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="fw-semibold">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={`badge bg-${
                          user.role === "manager"
                            ? "danger"
                            : user.role === "lead"
                            ? "warning"
                            : "primary"
                        }`}
                      >
                        {user.role === "manager"
                          ? "Manager"
                          : user.role === "lead"
                          ? "Lead"
                          : "Développeur"}
                      </span>
                    </td>
                    <td>
                      {new Date(user.created_at).toLocaleDateString(
                        "fr-FR"
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => handleEdit(user)}
                      >
                        <FiEdit2 /> Éditer
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(user.id)}
                      >
                        <FiTrash2 /> Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserManagement;
