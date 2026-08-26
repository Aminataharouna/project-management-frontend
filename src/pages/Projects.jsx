import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  FiGrid,
  FiUsers,
  FiFolder,
  FiCheckSquare,
  FiSettings,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiArrowLeft,
  FiX,
} from "react-icons/fi";

import axios from "axios";
import "../styles/Projects.css";

function Projects() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // ==========================================
  // STATES
  // ==========================================

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // ==========================================
  // AXIOS
  // ==========================================

  const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  // ==========================================
  // CHARGER LES PROJETS
  // ==========================================

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/projects");

      let projectList = [];

      if (Array.isArray(response.data)) {
        projectList = response.data;
      } else if (Array.isArray(response.data?.projects)) {
        projectList = response.data.projects;
      } else if (Array.isArray(response.data?.data)) {
        projectList = response.data.data;
      }

      setProjects(projectList);
    } catch (err) {
      console.error(err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Impossible de charger les projets."
      );

      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  // ==========================================
  // FORMULAIRE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
    });

    setError("");
    setShowForm(true);
  };

  const openEditForm = (project) => {
    setEditingId(project.id);

    setFormData({
      name: project.name || "",
      description: project.description || "",
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
    });

    setError("");
  };

  // ==========================================
  // CREER / MODIFIER
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Le nom du projet est obligatoire.");
      return;
    }

    try {
      setError("");

      // MODIFICATION
      if (editingId) {
        const response = await api.put(
          `/projects/${editingId}`,
          formData
        );

        const updatedProject =
          response.data?.project ||
          response.data?.data ||
          response.data;

        setProjects((prev) =>
          prev.map((project) =>
            project.id === editingId
              ? updatedProject
              : project
          )
        );

        closeForm();
        return;
      }

      // CREATION
      const response = await api.post(
        "/projects",
        formData
      );

      const newProject =
        response.data?.project ||
        response.data?.data ||
        response.data;

      if (newProject?.id) {
        setProjects((prev) => [
          ...prev,
          newProject,
        ]);
      } else {
        await fetchProjects();
      }

      closeForm();
    } catch (err) {
      console.error(err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Une erreur est survenue."
      );
    }
  };

  // ==========================================
  // SUPPRIMER
  // ==========================================

  const handleDelete = async (id) => {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer ce projet ?"
    );

    if (!confirmation) {
      return;
    }

    try {
      await api.delete(`/projects/${id}`);

      setProjects((prev) =>
        prev.filter((project) => project.id !== id)
      );
    } catch (err) {
      console.error(err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer ce projet."
      );
    }
  };

  // ==========================================
  // RECHERCHE
  // ==========================================

  const filteredProjects = projects.filter((project) => {
    const searchText = search.toLowerCase();

    const name =
      project.name?.toLowerCase() || "";

    const description =
      project.description?.toLowerCase() || "";

    return (
      name.includes(searchText) ||
      description.includes(searchText)
    );
  });

  // ==========================================
  // UTILISATEUR
  // ==========================================

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="projects-page">

      {/* SIDEBAR */}

      <aside className="projects-sidebar">

        <div className="sidebar-logo">
          <div className="logo-icon">✦</div>

          <span>
            Project<span>Manager</span>
          </span>
        </div>

        <div className="menu-section">

          <p className="menu-title">MENU</p>

          <button
            type="button"
            className="menu-item"
            onClick={() => navigate("/dashboard")}
          >
            <FiGrid />
            <span>Tableau de bord</span>
          </button>

          <button
            type="button"
            className="menu-item"
            onClick={() => navigate("/users")}
          >
            <FiUsers />
            <span>Utilisateurs</span>
          </button>

          <button
            type="button"
            className="menu-item active"
          >
            <FiFolder />
            <span>Projets</span>
          </button>

          <button
            type="button"
            className="menu-item"
            onClick={() => navigate("/tasks")}
          >
            <FiCheckSquare />
            <span>Tâches</span>
          </button>
        </div>

        <div className="menu-section">

          <p className="menu-title">AUTRES</p>

          <button
            type="button"
            className="menu-item"
            onClick={() => navigate("/settings")}
          >
            <FiSettings />
            <span>Paramètres</span>
          </button>
        </div>

        <div className="sidebar-bottom">

          <div className="sidebar-user">

            <div className="avatar">
              {userInitial}
            </div>

            <div className="user-info">
              <strong>
                {user?.name || "Utilisateur"}
              </strong>

              <small>
                {user?.role === "manager"
                  ? "Manager"
                  : user?.role || "Utilisateur"}
              </small>
            </div>

          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <FiLogOut />
          </button>

        </div>

      </aside>

      {/* CONTENU */}

      <main className="projects-content">

        <header className="projects-header">

          <div>

            <button
              type="button"
              className="back-button"
              onClick={() => navigate("/dashboard")}
            >
              <FiArrowLeft />
              Retour au tableau de bord
            </button>

            <h1>Projets</h1>

            <p>
              Gérez tous vos projets depuis cette page.
            </p>

          </div>

          <div className="header-avatar">
            {userInitial}
          </div>

        </header>

        {/* TOOLBAR */}

        <div className="projects-toolbar">

          <div className="projects-search">

            <FiSearch />

            <input
              type="text"
              placeholder="Rechercher un projet..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          <button
            type="button"
            className="new-project-btn"
            onClick={openCreateForm}
          >
            <FiPlus />
            Nouveau projet
          </button>

        </div>

        {/* ERREUR */}

        {error && !showForm && (
          <div className="projects-error">
            {error}
          </div>
        )}

        {/* LISTE */}

        <div className="projects-title">

          <div>
            <h2>Mes projets</h2>

            <p>
              {filteredProjects.length} projet
              {filteredProjects.length > 1
                ? "s"
                : ""}
            </p>
          </div>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="projects-loading">
            Chargement des projets...
          </div>
        )}

        {/* PROJECTS GRID */}

        {!loading && (

          <div className="projects-list">

            {filteredProjects.length === 0 ? (

              <div className="no-project">

                <FiFolder />

                <h3>Aucun projet</h3>

                <p>
                  Créez votre premier projet
                  pour commencer.
                </p>

                <button
                  type="button"
                  className="new-project-btn"
                  onClick={openCreateForm}
                >
                  <FiPlus />
                  Nouveau projet
                </button>

              </div>

            ) : (

              filteredProjects.map((project) => (

                <div
                  className="project-row"
                  key={project.id}
                >

                  <div className="project-row-icon">
                    <FiFolder />
                  </div>

                  <div className="project-row-info">

                    <h3>
                      {project.name}
                    </h3>

                    <p>
                      {project.description ||
                        "Aucune description"}
                    </p>

                  </div>

                  <div className="project-date">

                    <FiCalendar />

                    <span>
                      {project.created_at
                        ? new Date(
                            project.created_at
                          ).toLocaleDateString(
                            "fr-FR"
                          )
                        : "Aujourd'hui"}
                    </span>

                  </div>

                  <div className="project-row-actions">

                    <button
                      type="button"
                      title="Modifier"
                      onClick={() =>
                        openEditForm(project)
                      }
                    >
                      <FiEdit2 />
                    </button>

                    <button
                      type="button"
                      title="Supprimer"
                      onClick={() =>
                        handleDelete(project.id)
                      }
                    >
                      <FiTrash2 />
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        )}

      </main>

      {/* ======================================
          MODAL FORMULAIRE
      ====================================== */}

      {showForm && (

        <div
          className="project-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeForm();
            }
          }}
        >

          <div className="project-modal">

            <div className="modal-header">

              <h2>
                {editingId
                  ? "Modifier le projet"
                  : "Créer un projet"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
              >
                <FiX />
              </button>

            </div>

            {error && (
              <div className="projects-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="form-group">

                <label htmlFor="name">
                  Nom du projet
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex : Gestion des projets"
                  required
                />

              </div>

              <div className="form-group">

                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Décrivez votre projet..."
                  rows="5"
                />

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="submit-button"
                >
                  {editingId
                    ? "Modifier"
                    : "Créer le projet"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Projects;