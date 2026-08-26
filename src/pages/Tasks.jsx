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
  FiCalendar,
  FiEdit2,
  FiTrash2,
  FiUser,
  FiPlay,
  FiCheck,
  FiX,
} from "react-icons/fi";

import axios from "axios";
import "../styles/Tasks.css";

function Tasks() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // =====================================================
  // STATES
  // =====================================================

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: "",
  });

  const [assignData, setAssignData] = useState({
    assigned_to: "",
  });

  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);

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
    (err) => Promise.reject(err)
  );

  // =====================================================
  // USER
  // =====================================================

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  const isManager = user?.role === "manager";

  const isDeveloper =
    user?.role === "developer" ||
    user?.role === "lead_developer";

  // =====================================================
  // EXTRAIRE UNE LISTE API
  // =====================================================

  function extractList(response, type = null) {
    const data = response?.data;

    if (Array.isArray(data)) {
      return data;
    }

    if (type === "tasks" && Array.isArray(data?.tasks)) {
      return data.tasks;
    }

    if (type === "projects" && Array.isArray(data?.projects)) {
      return data.projects;
    }

    if (type === "users" && Array.isArray(data?.users)) {
      return data.users;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.tasks)) {
      return data.tasks;
    }

    if (Array.isArray(data?.projects)) {
      return data.projects;
    }

    if (Array.isArray(data?.users)) {
      return data.users;
    }

    return [];
  }

  // =====================================================
  // NOM DU DEVELOPPEUR
  // IMPORTANT :
  // Déclaré AVANT filteredTasks
  // =====================================================

  function getDeveloperName(task) {
    if (task?.developer?.name) {
      return task.developer.name;
    }

    if (task?.developer?.first_name) {
      return `${task.developer.first_name} ${
        task.developer.last_name || ""
      }`.trim();
    }

    if (task?.assignee?.name) {
      return task.assignee.name;
    }

    if (task?.assigned_user?.name) {
      return task.assigned_user.name;
    }

    if (task?.assignedTo?.name) {
      return task.assignedTo.name;
    }

    if (task?.assigned_to) {
      const developer = developers.find(
        (dev) => Number(dev.id) === Number(task.assigned_to)
      );

      if (developer) {
        return developer.name;
      }
    }

    return "Non assignée";
  }

  // =====================================================
  // NOM DU PROJET
  // =====================================================

  function getProjectName(task) {
    if (task?.project?.name) {
      return task.project.name;
    }

    if (task?.project_id) {
      const project = projects.find(
        (item) => Number(item.id) === Number(task.project_id)
      );

      if (project) {
        return project.name;
      }
    }

    return "Projet inconnu";
  }

  // =====================================================
  // STATUS
  // =====================================================

  function getStatusLabel(status) {
    const labels = {
      pending: "En attente",
      assigned: "Assignée",
      in_progress: "En cours",
      completed: "Terminée",
      expired: "Expirée",
    };

    return labels[status] || status || "En attente";
  }

  function getStatusClass(status) {
    return `status-badge ${status || "pending"}`;
  }

  // =====================================================
  // CHARGEMENT INITIAL
  // =====================================================

  useEffect(() => {
    fetchData();
  }, []);

  // =====================================================
  // CHARGER TOUTES LES DONNEES
  // =====================================================

  async function fetchData() {
    setLoading(true);
    setError("");

    await Promise.all([
      fetchTasks(),
      fetchProjects(),
      fetchDevelopers(),
    ]);

    setLoading(false);
  }

  // =====================================================
  // CHARGER LES TACHES
  // =====================================================

  async function fetchTasks() {
    try {
      const response = await api.get("/tasks");

      console.log("TASKS API :", response.data);

      const taskList = extractList(response, "tasks");

      setTasks(taskList);

      return taskList;
    } catch (err) {
      console.error(
        "Erreur chargement tâches :",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        setError(
          "Votre session a expiré. Veuillez vous reconnecter."
        );
      } else if (err.response?.status === 403) {
        setError(
          "Vous n'avez pas l'autorisation de voir les tâches."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Impossible de charger les tâches."
        );
      }

      return [];
    }
  }

  // =====================================================
  // CHARGER LES PROJETS
  // =====================================================

  async function fetchProjects() {
    try {
      const response = await api.get("/projects");

      console.log("PROJECTS API :", response.data);

      const projectList = extractList(response, "projects");

      setProjects(projectList);

      return projectList;
    } catch (err) {
      console.error(
        "Erreur chargement projets :",
        err.response?.data || err
      );

      return [];
    }
  }

  // =====================================================
  // CHARGER LES DEVELOPPEURS
  // =====================================================

  async function fetchDevelopers() {
    try {
      const response = await api.get("/users");

      console.log("USERS API :", response.data);

      const usersList = extractList(response, "users");

      const developerList = usersList.filter(
        (item) =>
          item.role === "developer" ||
          item.role === "lead_developer"
      );

      setDevelopers(developerList);

      return developerList;
    } catch (err) {
      console.error(
        "Erreur chargement développeurs :",
        err.response?.data || err
      );

      return [];
    }
  }

  // =====================================================
  // LOGOUT
  // =====================================================

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  // =====================================================
  // CREATION
  // =====================================================

  function openCreateForm() {
    setEditingTask(null);

    setFormData({
      title: "",
      description: "",
      project_id: "",
    });

    setError("");
    setShowForm(true);
  }

  // =====================================================
  // MODIFICATION
  // =====================================================

  function openEditForm(task) {
    setEditingTask(task);

    setFormData({
      title: task?.title || "",
      description: task?.description || "",
      project_id:
        task?.project_id ||
        task?.project?.id ||
        "",
    });

    setError("");
    setShowForm(true);
  }

  // =====================================================
  // FERMER MODAL TACHE
  // =====================================================

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingTask(null);

    setFormData({
      title: "",
      description: "",
      project_id: "",
    });
  }

  // =====================================================
  // INPUT TACHE
  // =====================================================

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // =====================================================
  // CREER / MODIFIER TACHE
  // =====================================================

  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Le titre de la tâche est obligatoire.");
      return;
    }

    if (!editingTask && !formData.project_id) {
      setError("Veuillez sélectionner un projet.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      // -------------------------------------------------
      // MODIFICATION
      // -------------------------------------------------

      if (editingTask) {
        const response = await api.put(
          `/tasks/${editingTask.id}`,
          {
            title: formData.title.trim(),
            description: formData.description.trim(),
          }
        );

        console.log(
          "Tâche modifiée :",
          response.data
        );
      }

      // -------------------------------------------------
      // CREATION
      // -------------------------------------------------

      else {
        const response = await api.post(
          "/tasks",
          {
            title: formData.title.trim(),
            description: formData.description.trim(),
            project_id: Number(formData.project_id),
          }
        );

        console.log(
          "Tâche créée :",
          response.data
        );
      }

      await fetchTasks();

      closeForm();
    } catch (err) {
      console.error(
        "Erreur création/modification :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Une erreur est survenue."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================================
  // GESTION ERREURS API
  // =====================================================

  function handleApiError(err, defaultMessage) {
    const status = err.response?.status;
    const data = err.response?.data;

    if (status === 401) {
      setError("Vous devez être connecté.");
      return;
    }

    if (status === 403) {
      setError(
        data?.message ||
          "Vous n'avez pas l'autorisation."
      );
      return;
    }

    if (status === 404) {
      setError(
        data?.message ||
          "La ressource demandée est introuvable."
      );
      return;
    }

    if (status === 405) {
      setError(
        "La méthode HTTP utilisée n'est pas acceptée par cette route."
      );
      return;
    }

    if (status === 422) {
      const validationErrors = data?.errors;

      if (validationErrors) {
        const firstError =
          Object.values(validationErrors)[0];

        setError(
          Array.isArray(firstError)
            ? firstError[0]
            : firstError
        );
      } else {
        setError(
          data?.message ||
            "Les données envoyées sont invalides."
        );
      }

      return;
    }

    setError(
      data?.message ||
        defaultMessage ||
        "Une erreur est survenue."
    );
  }

  // =====================================================
  // SUPPRIMER
  // =====================================================

  async function handleDelete(id) {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer cette tâche ?"
    );

    if (!confirmation) {
      return;
    }

    try {
      setError("");

      await api.delete(`/tasks/${id}`);

      setTasks((prev) =>
        prev.filter(
          (task) => Number(task.id) !== Number(id)
        )
      );
    } catch (err) {
      console.error(
        "Erreur suppression :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Impossible de supprimer cette tâche."
      );
    }
  }

  // =====================================================
  // OUVRIR ASSIGNATION
  // =====================================================

  function openAssignForm(task) {
    setSelectedTask(task);

    setAssignData({
      assigned_to:
        task?.assigned_to ||
        task?.developer_id ||
        task?.developer?.id ||
        task?.assignee?.id ||
        "",
    });

    setError("");
    setShowAssignForm(true);
  }

  // =====================================================
  // FERMER ASSIGNATION
  // =====================================================

  function closeAssignForm() {
    if (assigning) {
      return;
    }

    setShowAssignForm(false);
    setSelectedTask(null);

    setAssignData({
      assigned_to: "",
    });
  }

  // =====================================================
  // ASSIGNER DEVELOPPEUR
  //
  // ROUTE LARAVEL :
  // PUT /api/tasks/{task}/assign
  // =====================================================

  async function handleAssign(e) {
    e.preventDefault();

    if (!selectedTask) {
      return;
    }

    if (!assignData.assigned_to) {
      setError("Veuillez sélectionner un développeur.");
      return;
    }

    try {
      setAssigning(true);
      setError("");

      console.log(
        "Assignation tâche :",
        selectedTask.id,
        "à :",
        assignData.assigned_to
      );

      const response = await api.put(
        `/tasks/${selectedTask.id}/assign`,
        {
          assigned_to: Number(
            assignData.assigned_to
          ),
        }
      );

      console.log(
        "Tâche assignée :",
        response.data
      );

      await fetchTasks();

      closeAssignForm();
    } catch (err) {
      console.error(
        "Erreur assignation :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Impossible d'assigner cette tâche."
      );
    } finally {
      setAssigning(false);
    }
  }

  // =====================================================
  // PRENDRE UNE TACHE
  //
  // ROUTE LARAVEL :
  // POST /api/tasks/{task}/take
  // =====================================================

  async function handleTakeTask(task) {
    try {
      setError("");

      console.log(
        "Prise de tâche :",
        task.id
      );

      const response = await api.post(
        `/tasks/${task.id}/take`
      );

      console.log(
        "Tâche prise :",
        response.data
      );

      await fetchTasks();
    } catch (err) {
      console.error(
        "Erreur prise tâche :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Impossible de prendre cette tâche."
      );
    }
  }

  // =====================================================
  // DEMARRER UNE TACHE
  //
  // ROUTE LARAVEL :
  // PUT /api/tasks/{task}/start
  // =====================================================

  async function handleStartTask(task) {
    try {
      setError("");

      console.log(
        "Démarrage tâche :",
        task.id
      );

      const response = await api.put(
        `/tasks/${task.id}/start`
      );

      console.log(
        "Tâche démarrée :",
        response.data
      );

      await fetchTasks();
    } catch (err) {
      console.error(
        "Erreur démarrage :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Impossible de démarrer cette tâche."
      );
    }
  }

  // =====================================================
  // TERMINER UNE TACHE
  //
  // ROUTE LARAVEL :
  // PUT /api/tasks/{task}/complete
  // =====================================================

  async function handleCompleteTask(task) {
    try {
      setError("");

      console.log(
        "Terminaison tâche :",
        task.id
      );

      const response = await api.put(
        `/tasks/${task.id}/complete`
      );

      console.log(
        "Tâche terminée :",
        response.data
      );

      await fetchTasks();
    } catch (err) {
      console.error(
        "Erreur terminaison :",
        err.response?.data || err
      );

      handleApiError(
        err,
        "Impossible de terminer cette tâche."
      );
    }
  }

  // =====================================================
  // FILTRE
  // IMPORTANT :
  // getDeveloperName et getProjectName sont déjà déclarées
  // =====================================================

  const filteredTasks = tasks.filter((task) => {
    const searchText =
      search.toLowerCase().trim();

    const title =
      task?.title?.toLowerCase() || "";

    const description =
      task?.description?.toLowerCase() || "";

    const projectName =
      getProjectName(task).toLowerCase();

    const developerName =
      getDeveloperName(task).toLowerCase();

    const matchesSearch =
      title.includes(searchText) ||
      description.includes(searchText) ||
      projectName.includes(searchText) ||
      developerName.includes(searchText);

    if (!matchesSearch) {
      return false;
    }

    if (activeTab === "pending") {
      return task.status === "pending";
    }

    if (activeTab === "assigned") {
      return task.status === "assigned";
    }

    if (activeTab === "in_progress") {
      return task.status === "in_progress";
    }

    if (activeTab === "completed") {
      return task.status === "completed";
    }

    return true;
  });

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="tasks-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        <div className="sidebar-logo">
          <div className="logo-icon">
            ✦
          </div>

          <span>
            Project<span>Manager</span>
          </span>
        </div>

        <div className="menu-section">

          <p className="menu-title">
            MENU
          </p>

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            <FiGrid />
            <span>Tableau de bord</span>
          </button>

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/users")
            }
          >
            <FiUsers />
            <span>Utilisateurs</span>
          </button>

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/projects")
            }
          >
            <FiFolder />
            <span>Projets</span>
          </button>

          <button
            type="button"
            className="menu-item active"
            onClick={() =>
              navigate("/tasks")
            }
          >
            <FiCheckSquare />
            <span>Tâches</span>
          </button>

        </div>

        <div className="menu-section">

          <p className="menu-title">
            AUTRES
          </p>

          <button
            type="button"
            className="menu-item"
            onClick={() =>
              navigate("/settings")
            }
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
                {user?.role || "Utilisateur"}
              </small>

            </div>

          </div>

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
          MAIN
      ================================================= */}

      <main className="main-content">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="top-header">

          <div>
            <h1>
              Tâches
            </h1>

            <p>
              Gérez et assignez les tâches de vos projets
            </p>
          </div>

          <div className="header-avatar">
            {userInitial}
          </div>

        </header>

        {/* =================================================
            TOOLBAR
        ================================================= */}

        <div className="tasks-toolbar">

          <div className="tasks-search-box">

            <FiSearch />

            <input
              type="text"
              placeholder="Rechercher une tâche..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          {isManager && (
            <button
              type="button"
              className="add-task-button"
              onClick={openCreateForm}
            >
              <FiPlus />
              Nouvelle tâche
            </button>
          )}

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="tasks-error">

            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              title="Fermer"
            >
              <FiX />
            </button>

          </div>
        )}

        {/* =================================================
            TABS
        ================================================= */}

        <div className="task-tabs">

          <button
            type="button"
            className={
              activeTab === "all"
                ? "task-tab active"
                : "task-tab"
            }
            onClick={() =>
              setActiveTab("all")
            }
          >
            Toutes
          </button>

          <button
            type="button"
            className={
              activeTab === "pending"
                ? "task-tab active"
                : "task-tab"
            }
            onClick={() =>
              setActiveTab("pending")
            }
          >
            En attente
          </button>

          <button
            type="button"
            className={
              activeTab === "assigned"
                ? "task-tab active"
                : "task-tab"
            }
            onClick={() =>
              setActiveTab("assigned")
            }
          >
            Assignées
          </button>

          <button
            type="button"
            className={
              activeTab === "in_progress"
                ? "task-tab active"
                : "task-tab"
            }
            onClick={() =>
              setActiveTab("in_progress")
            }
          >
            En cours
          </button>

          <button
            type="button"
            className={
              activeTab === "completed"
                ? "task-tab active"
                : "task-tab"
            }
            onClick={() =>
              setActiveTab("completed")
            }
          >
            Terminées
          </button>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="tasks-loading">
            Chargement des tâches...
          </div>

        ) : (

          <div className="tasks-list">

            {filteredTasks.length === 0 ? (

              <div className="empty-tasks">

                <FiCheckSquare />

                <h3>
                  Aucune tâche
                </h3>

                <p>
                  {tasks.length === 0
                    ? "Aucune tâche n'a encore été créée."
                    : "Aucune tâche ne correspond à votre recherche."}
                </p>

                {isManager && (

                  <button
                    type="button"
                    className="add-task-button"
                    onClick={openCreateForm}
                  >
                    <FiPlus />
                    Créer une tâche
                  </button>

                )}

              </div>

            ) : (

              filteredTasks.map((task) => {

                const isMyTask =
                  Number(task?.assigned_to) ===
                  Number(user?.id);

                return (

                  <div
                    className="task-card"
                    key={task.id}
                  >

                    {/* =================================================
                        CARD HEADER
                    ================================================= */}

                    <div className="task-card-header">

                      <div>

                        <span
                          className={getStatusClass(
                            task.status
                          )}
                        >
                          {getStatusLabel(
                            task.status
                          )}
                        </span>

                        <h3>
                          {task.title}
                        </h3>

                      </div>

                    </div>

                    {/* =================================================
                        DESCRIPTION
                    ================================================= */}

                    <p className="task-description">
                      {task.description ||
                        "Aucune description."}
                    </p>

                    {/* =================================================
                        INFORMATIONS
                    ================================================= */}

                    <div className="task-info">

                      <div>
                        <FiFolder />

                        <span>
                          {getProjectName(task)}
                        </span>
                      </div>

                      <div>
                        <FiUser />

                        <span>
                          {getDeveloperName(task)}
                        </span>
                      </div>

                      <div>
                        <FiCalendar />

                        <span>
                          {task.created_at
                            ? new Date(
                                task.created_at
                              ).toLocaleDateString(
                                "fr-FR"
                              )
                            : "Date inconnue"}
                        </span>
                      </div>

                    </div>

                    {/* =================================================
                        ACTIONS
                    ================================================= */}

                    <div className="task-actions">

                      {/* ==============================
                          MANAGER
                      ============================== */}

                      {isManager && (
                        <>

                          <button
                            type="button"
                            className="assign-task-btn"
                            onClick={() =>
                              openAssignForm(task)
                            }
                          >
                            <FiUser />
                            Assigner
                          </button>

                          <button
                            type="button"
                            className="edit-task-btn"
                            onClick={() =>
                              openEditForm(task)
                            }
                            title="Modifier"
                          >
                            <FiEdit2 />
                          </button>

                          <button
                            type="button"
                            className="delete-task-btn"
                            onClick={() =>
                              handleDelete(
                                task.id
                              )
                            }
                            title="Supprimer"
                          >
                            <FiTrash2 />
                          </button>

                        </>
                      )}

                      {/* ==============================
                          DEVELOPER : PRENDRE
                      ============================== */}

                      {isDeveloper &&
                        !task.assigned_to &&
                        task.status === "pending" && (

                          <button
                            type="button"
                            className="take-task-btn"
                            onClick={() =>
                              handleTakeTask(task)
                            }
                          >
                            Prendre la tâche
                          </button>

                      )}

                      {/* ==============================
                          DEVELOPER : DEMARRER
                      ============================== */}

                      {isDeveloper &&
                        isMyTask &&
                        task.status === "assigned" && (

                          <button
                            type="button"
                            className="start-task-btn"
                            onClick={() =>
                              handleStartTask(task)
                            }
                          >
                            <FiPlay />
                            Démarrer
                          </button>

                      )}

                      {/* ==============================
                          DEVELOPER : TERMINER
                      ============================== */}

                      {isDeveloper &&
                        isMyTask &&
                        task.status === "in_progress" && (

                          <button
                            type="button"
                            className="complete-task-btn"
                            onClick={() =>
                              handleCompleteTask(task)
                            }
                          >
                            <FiCheck />
                            Terminer
                          </button>

                      )}

                    </div>

                  </div>

                );
              })

            )}

          </div>

        )}

        {/* =================================================
            MODAL CREATION / MODIFICATION
        ================================================= */}

        {showForm && (

          <div className="task-modal-overlay">

            <div className="task-modal">

              <div className="task-modal-header">

                <h2>
                  {editingTask
                    ? "Modifier la tâche"
                    : "Nouvelle tâche"}
                </h2>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  <FiX />
                </button>

              </div>

              <form onSubmit={handleSubmit}>

                <label htmlFor="title">
                  Titre de la tâche
                </label>

                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Ex : Créer la page de connexion"
                  required
                  disabled={saving}
                />

                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Décrivez la tâche..."
                  disabled={saving}
                />

                {!editingTask && (

                  <>

                    <label htmlFor="project_id">
                      Projet
                    </label>

                    <select
                      id="project_id"
                      name="project_id"
                      value={formData.project_id}
                      onChange={handleInputChange}
                      required
                      disabled={saving}
                    >

                      <option value="">
                        Sélectionnez un projet
                      </option>

                      {projects.map((project) => (

                        <option
                          key={project.id}
                          value={project.id}
                        >
                          {project.name}
                        </option>

                      ))}

                    </select>

                    {projects.length === 0 && (
                      <p className="form-help">
                        Aucun projet disponible.
                      </p>
                    )}

                  </>

                )}

                <div className="task-modal-buttons">

                  <button
                    type="button"
                    className="cancel-task-btn"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="save-task-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Enregistrement..."
                      : editingTask
                      ? "Modifier"
                      : "Créer la tâche"}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

        {/* =================================================
            MODAL ASSIGNATION
        ================================================= */}

        {showAssignForm && selectedTask && (

          <div className="task-modal-overlay">

            <div className="task-modal">

              <div className="task-modal-header">

                <h2>
                  Assigner la tâche
                </h2>

                <button
                  type="button"
                  onClick={closeAssignForm}
                  disabled={assigning}
                >
                  <FiX />
                </button>

              </div>

              <p className="assign-task-title">

                Tâche :

                <strong>
                  {" "}
                  {selectedTask.title}
                </strong>

              </p>

              <form onSubmit={handleAssign}>

                <label htmlFor="assigned_to">
                  Développeur
                </label>

                <select
                  id="assigned_to"
                  value={assignData.assigned_to}
                  onChange={(e) =>
                    setAssignData({
                      assigned_to:
                        e.target.value,
                    })
                  }
                  required
                  disabled={assigning}
                >

                  <option value="">
                    Choisir un développeur
                  </option>

                  {developers.map((developer) => (

                    <option
                      key={developer.id}
                      value={developer.id}
                    >
                      {developer.name} (
                      {developer.role})
                    </option>

                  ))}

                </select>

                {developers.length === 0 && (

                  <p className="form-help">
                    Aucun développeur disponible.
                  </p>

                )}

                <div className="task-modal-buttons">

                  <button
                    type="button"
                    className="cancel-task-btn"
                    onClick={closeAssignForm}
                    disabled={assigning}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="save-task-btn"
                    disabled={
                      assigning ||
                      developers.length === 0
                    }
                  >
                    {assigning
                      ? "Assignation..."
                      : "Assigner"}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

export default Tasks;