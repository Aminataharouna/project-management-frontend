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
  FiMoreHorizontal,
  FiCalendar,
  FiChevronDown,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";

import axios from "axios";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // =====================================================
  // STATES
  // =====================================================

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("active");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // =====================================================
  // AXIOS
  // =====================================================

  const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  // =====================================================
  // CHARGER LES PROJETS
  // =====================================================

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/projects");

      console.log("Réponse API projets :", response.data);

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
      console.error(
        "Erreur chargement projets :",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        setError(
          "Votre session a expiré. Veuillez vous reconnecter."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Impossible de charger les projets."
        );
      }

      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // NAVIGATION
  // =====================================================

  const goToDashboard = () => {
    navigate("/dashboard");
  };

  const goToUsers = () => {
    navigate("/users");
  };

  const goToProjects = () => {
    navigate("/projects");
  };

  const goToTasks = () => {
    navigate("/tasks");
  };

  const goToSettings = () => {
    navigate("/settings");
  };

  // =====================================================
  // FORMULAIRE
  // =====================================================

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // OUVRIR FORMULAIRE CREATION
  // =====================================================

  const openCreateForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
    });

    setError("");
    setShowForm(true);
  };

  // =====================================================
  // OUVRIR FORMULAIRE MODIFICATION
  // =====================================================

  const openEditForm = (project) => {
    setEditingId(project.id);

    setFormData({
      name: project.name || "",
      description: project.description || "",
    });

    setError("");
    setShowForm(true);
  };

  // =====================================================
  // FERMER FORMULAIRE
  // =====================================================

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
    });

    setError("");
  };

  // =====================================================
  // CREER / MODIFIER PROJET
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.name.trim()) {
      setError("Le nom du projet est obligatoire.");
      return;
    }

    try {
      // -------------------------------------------------
      // MODIFICATION
      // -------------------------------------------------

      if (editingId) {
        const response = await api.put(
          `/projects/${editingId}`,
          formData
        );

        console.log("Projet modifié :", response.data);

        const updatedProject =
          response.data?.project ||
          response.data?.data ||
          response.data;

        setProjects((previous) =>
          previous.map((project) =>
            project.id === editingId
              ? updatedProject
              : project
          )
        );

        closeForm();

        return;
      }

      // -------------------------------------------------
      // CREATION
      // -------------------------------------------------

      const response = await api.post(
        "/projects",
        formData
      );

      console.log("Projet créé :", response.data);

      const newProject =
        response.data?.project ||
        response.data?.data ||
        response.data;

      if (newProject) {
        setProjects((previous) => [
          ...previous,
          newProject,
        ]);
      } else {
        // Recharge les projets si Laravel
        // ne renvoie pas directement le projet.
        await fetchProjects();
      }

      closeForm();
    } catch (err) {
      console.error(
        "Erreur création/modification :",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Une erreur est survenue."
      );
    }
  };

  // =====================================================
  // SUPPRIMER PROJET
  // =====================================================

  const handleDelete = async (id) => {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer ce projet ?"
    );

    if (!confirmation) {
      return;
    }

    try {
      setError("");

      await api.delete(`/projects/${id}`);

      setProjects((previous) =>
        previous.filter(
          (project) => project.id !== id
        )
      );
    } catch (err) {
      console.error(
        "Erreur suppression :",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer le projet."
      );
    }
  };

  // =====================================================
  // OUVRIR UN PROJET
  // =====================================================

  const openProject = (project) => {
    navigate(`/projects/${project.id}`);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    logout();

    navigate("/", {
      replace: true,
    });
  };

  // =====================================================
  // RECHERCHE + FILTRE
  // =====================================================

  const filteredProjects = projects.filter(
    (project) => {
      const searchText = search
        .toLowerCase()
        .trim();

      const projectName =
        project.name?.toLowerCase() || "";

      const projectDescription =
        project.description?.toLowerCase() || "";

      const matchesSearch =
        projectName.includes(searchText) ||
        projectDescription.includes(searchText);

      if (!matchesSearch) {
        return false;
      }

      // Projets actifs
      if (activeTab === "active") {
        return (
          !project.status ||
          project.status === "active"
        );
      }

      // Projets terminés
      if (activeTab === "completed") {
        return project.status === "completed";
      }

      // Tous
      return true;
    }
  );

  // =====================================================
  // DATE
  // =====================================================

  const today = new Date();

  const formattedDate =
    today.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // =====================================================
  // INITIAL UTILISATEUR
  // =====================================================

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="dashboard">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        {/* LOGO */}

        <div className="sidebar-logo">

          <div className="logo-icon">
            ✦
          </div>

          <span>
            Project<span>Manager</span>
          </span>

        </div>

        {/* =================================================
            MENU PRINCIPAL
        ================================================= */}

        <div className="menu-section">

          <p className="menu-title">
            MENU
          </p>

          {/* TABLEAU DE BORD */}

          <button
            type="button"
            className="menu-item active"
            onClick={goToDashboard}
          >
            <FiGrid />

            <span>
              Tableau de bord
            </span>
          </button>

          {/* UTILISATEURS */}

          <button
            type="button"
            className="menu-item"
            onClick={goToUsers}
          >
            <FiUsers />

            <span>
              Utilisateurs
            </span>
          </button>

          {/* PROJETS */}

          <button
            type="button"
            className="menu-item"
            onClick={goToProjects}
          >
            <FiFolder />

            <span>
              Projets
            </span>
          </button>

          {/* TACHES */}

          <button
            type="button"
            className="menu-item"
            onClick={goToTasks}
          >
            <FiCheckSquare />

            <span>
              Tâches
            </span>
          </button>

        </div>

        {/* =================================================
            AUTRES
        ================================================= */}

        <div className="menu-section">

          <p className="menu-title">
            AUTRES
          </p>

          {/* PARAMETRES */}

          <button
            type="button"
            className="menu-item"
            onClick={goToSettings}
          >
            <FiSettings />

            <span>
              Paramètres
            </span>
          </button>

        </div>

        {/* =================================================
            UTILISATEUR
        ================================================= */}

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
                  : user?.role ||
                    "Utilisateur"}
              </small>

            </div>

          </div>

          {/* LOGOUT */}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            title="Déconnexion"
          >
            <FiLogOut />
          </button>

        </div>

      </aside>

      {/* =================================================
          CONTENU PRINCIPAL
      ================================================= */}

      <main className="main-content">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="top-header">

          <div>

            <h1>
              Tableau de bord
            </h1>

            <p>
              Gérez vos projets et votre équipe
            </p>

          </div>

          <div className="header-right">

            <div className="header-avatar">
              {userInitial}
            </div>

          </div>

        </header>

        {/* =================================================
            TOOLBAR
        ================================================= */}

        <div className="toolbar">

          {/* DATE */}

          <button
            type="button"
            className="date-selector"
          >
            <FiCalendar />

            <span>
              {formattedDate}
            </span>

            <FiChevronDown />
          </button>

          {/* RECHERCHE */}

          <div className="search-box">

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

          {/* NOUVEAU PROJET */}

          <button
            type="button"
            className="add-project"
            onClick={openCreateForm}
          >
            <FiPlus />

            Nouveau projet
          </button>

        </div>

        {/* =================================================
            ERREUR
        ================================================= */}

        {error && !showForm && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* =================================================
            TITRE
        ================================================= */}

        <div className="content-heading">

          <div>

            <h2>
              Mes projets
            </h2>

            <p>
              {projects.length} projet
              {projects.length > 1
                ? "s"
                : ""}
            </p>

          </div>

        </div>

        {/* =================================================
            TABS
        ================================================= */}

        <div className="project-tabs">

          <button
            type="button"
            className={
              activeTab === "active"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("active")
            }
          >
            Projets actifs
          </button>

          <button
            type="button"
            className={
              activeTab === "completed"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("completed")
            }
          >
            Terminés
          </button>

          <button
            type="button"
            className={
              activeTab === "all"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("all")
            }
          >
            Tous
          </button>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (

          <div className="loading-container">

            <div className="loader"></div>

            <p>
              Chargement des projets...
            </p>

          </div>

        )}

        {/* =================================================
            FORMULAIRE
        ================================================= */}

        {showForm && (

          <div
            className="project-form-overlay"
            onClick={(e) => {
              if (
                e.target === e.currentTarget
              ) {
                closeForm();
              }
            }}
          >

            <div className="project-form">

              {/* HEADER FORMULAIRE */}

              <div className="form-header">

                <h3>
                  {editingId
                    ? "Modifier le projet"
                    : "Nouveau projet"}
                </h3>

                <button
                  type="button"
                  className="close-form"
                  onClick={closeForm}
                >
                  ×
                </button>

              </div>

              {/* ERREUR FORMULAIRE */}

              {error && (
                <div className="form-error">
                  {error}
                </div>
              )}

              {/* FORMULAIRE */}

              <form onSubmit={handleSubmit}>

                <label htmlFor="project-name">
                  Nom du projet
                </label>

                <input
                  id="project-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ex : Gestion des projets"
                  required
                />

                <label htmlFor="project-description">
                  Description
                </label>

                <textarea
                  id="project-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Description du projet..."
                  rows="4"
                />

                {/* BUTTONS */}

                <div className="form-buttons">

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeForm}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="save-btn"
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

        {/* =================================================
            PROJETS
        ================================================= */}

        {!loading && (

          <div className="projects-grid">

            {filteredProjects.length === 0 ? (

              <div className="empty-projects">

                <div className="empty-icon">
                  📁
                </div>

                <h3>
                  Aucun projet
                </h3>

                <p>
                  {search
                    ? "Aucun projet ne correspond à votre recherche."
                    : "Créez votre premier projet pour commencer."}
                </p>

                {!search && (

                  <button
                    type="button"
                    className="add-project"
                    onClick={openCreateForm}
                  >
                    <FiPlus />

                    Nouveau projet
                  </button>

                )}

              </div>

            ) : (

              filteredProjects.map(
                (project, index) => {

                  const cardColors = [
                    "blue",
                    "purple",
                    "yellow",
                    "pink",
                    "green",
                  ];

                  const color =
                    cardColors[
                      index %
                        cardColors.length
                    ];

                  return (

                    <div
                      key={project.id}
                      className={`project-card ${color}`}
                    >

                      {/* TOP CARD */}

                      <div className="project-card-top">

                        <div className="project-icon">
                          <FiFolder />
                        </div>

                        <button
                          type="button"
                          className="project-menu"
                          onClick={() =>
                            openProject(project)
                          }
                          title="Ouvrir le projet"
                        >
                          <FiMoreHorizontal />
                        </button>

                      </div>

                      {/* NOM */}

                      <h3>
                        {project.name}
                      </h3>

                      {/* DESCRIPTION */}

                      <p>
                        {project.description ||
                          "Aucune description pour ce projet."}
                      </p>

                      {/* FOOTER */}

                      <div className="project-card-footer">

                        <span>
                          <FiCalendar />

                          {project.created_at
                            ? new Date(
                                project.created_at
                              ).toLocaleDateString(
                                "fr-FR"
                              )
                            : "Aujourd'hui"}
                        </span>

                        <div className="project-actions">

                          {/* MODIFIER */}

                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(
                                project
                              )
                            }
                            title="Modifier"
                          >
                            <FiEdit2 />
                          </button>

                          {/* SUPPRIMER */}

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                project.id
                              )
                            }
                            title="Supprimer"
                          >
                            <FiTrash2 />
                          </button>

                        </div>

                      </div>

                    </div>

                  );
                }
              )

            )}

          </div>

        )}

      </main>

    </div>
  );
}

export default Dashboard;