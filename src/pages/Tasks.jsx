import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiCheck,
  FiEdit2,
  FiGitBranch,
  FiPlay,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUserCheck,
} from "react-icons/fi";
import { Alert, EmptyState, Loader, Modal, PageHeader, StatusBadge } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { api, getApiError, getCollection } from "../services/api";

const blankForm = {
  title: "",
  description: "",
  project_id: "",
  start_date: "",
};

export default function Tasks() {
  const { user } = useAuth();
  const isManager = user.role === "manager";
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [assigning, setAssigning] = useState(null);
  const [branching, setBranching] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [assignedTo, setAssignedTo] = useState("");
  const [branchForm, setBranchForm] = useState({ branch_name: "", github_url: "" });
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const { data } = await api.get("/tasks");
      setTasks(getCollection(data));
    } catch (requestError) {
      setError(getApiError(requestError, "Impossible de charger les tâches."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Chargement initial des ressources distantes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
    api.get("/projects").then(({ data }) => setProjects(getCollection(data))).catch(() => setProjects([]));
    if (isManager) {
      api.get("/users", { params: { active: 1 } })
        .then(({ data }) => setDevelopers(getCollection(data).filter((item) => item.role !== "manager")))
        .catch(() => setDevelopers([]));
    }
  }, [isManager, loadTasks]);

  const filteredTasks = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = !status || task.status === status;
      const matchesSearch = !search || [task.title, task.description, task.project?.name, task.developer?.name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search));
      return matchesStatus && matchesSearch;
    });
  }, [query, status, tasks]);

  const openCreate = () => {
    setEditing({ mode: "create" });
    setForm(blankForm);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || "",
      project_id: task.project_id,
      start_date: task.start_date?.slice(0, 10) || "",
    });
  };

  const saveTask = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        start_date: form.start_date || null,
      };
      if (editing.mode === "create") {
        await api.post("/tasks", { ...payload, project_id: Number(form.project_id) });
      } else {
        await api.put("/tasks/" + editing.id, payload);
      }
      setEditing(null);
      await loadTasks();
    } catch (requestError) {
      setError(getApiError(requestError, "La tâche n’a pas pu être enregistrée."));
    } finally {
      setSubmitting(false);
    }
  };

  const assignTask = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.put("/tasks/" + assigning.id + "/assign", { assigned_to: Number(assignedTo) });
      setAssigning(null);
      setAssignedTo("");
      await loadTasks();
    } catch (requestError) {
      setError(getApiError(requestError, "La tâche n’a pas pu être affectée."));
    } finally {
      setSubmitting(false);
    }
  };

  const taskAction = async (task, action, fallback) => {
    try {
      await api[action === "take" ? "post" : "put"]("/tasks/" + task.id + "/" + action);
      await loadTasks();
    } catch (requestError) {
      setError(getApiError(requestError, fallback));
    }
  };

  const saveBranch = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.put("/tasks/" + branching.id + "/github-branch", branchForm);
      setBranching(null);
      setBranchForm({ branch_name: "", github_url: "" });
      await loadTasks();
    } catch (requestError) {
      setError(getApiError(requestError, "La branche n’a pas pu être enregistrée."));
    } finally {
      setSubmitting(false);
    }
  };

  const removeTask = async (task) => {
    if (!window.confirm("Supprimer la tâche « " + task.title + " » ?")) return;
    try {
      await api.delete("/tasks/" + task.id);
      await loadTasks();
    } catch (requestError) {
      setError(getApiError(requestError, "La tâche n’a pas pu être supprimée."));
    }
  };

  const isMine = (task) => task.assigned_to === user.id;

  return (
    <>
      <PageHeader
        eyebrow="Exécution"
        title="Tâches"
        description="Suivez les responsabilités et faites avancer chaque livraison."
        actions={isManager && <button className="button button--primary" onClick={openCreate}><FiPlus /> Nouvelle tâche</button>}
      />
      <Alert onClose={() => setError("")}>{error}</Alert>

      <div className="content-toolbar content-toolbar--filters">
        <div className="search-input"><FiSearch /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une tâche…" /></div>
        <select className="filter-select" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="assigned">Affectées</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Terminées</option>
          <option value="expired">Expirées</option>
        </select>
        <span className="result-count">{filteredTasks.length} tâche(s)</span>
      </div>

      {loading ? (
        <Loader label="Chargement des tâches…" />
      ) : filteredTasks.length ? (
        <section className="task-board">
          {filteredTasks.map((task) => (
            <article className="task-card" key={task.id}>
              <div className="task-card__top">
                <StatusBadge status={task.status} />
                {isManager && (
                  <div className="table-actions">
                    <button className="icon-button" onClick={() => openEdit(task)} aria-label="Modifier"><FiEdit2 /></button>
                    <button className="icon-button icon-button--danger" onClick={() => removeTask(task)} aria-label="Supprimer"><FiTrash2 /></button>
                  </div>
                )}
              </div>
              <div className="task-card__body">
                <small className="task-card__project">{task.project?.name || "Projet"}</small>
                <h2>{task.title}</h2>
                <p>{task.description || "Aucune description."}</p>
              </div>
              <dl className="task-card__details">
                <div><dt>Responsable</dt><dd>{task.developer?.name || "Non affectée"}</dd></div>
                <div><dt>Date prévue</dt><dd>{task.start_date ? new Date(task.start_date).toLocaleDateString("fr-FR") : "Non définie"}</dd></div>
              </dl>
              <footer className="task-card__footer">
                {isManager && (
                  <button className="button button--secondary button--small" onClick={() => { setAssigning(task); setAssignedTo(task.assigned_to || ""); }}><FiUserCheck /> Affecter</button>
                )}
                {!isManager && task.status === "pending" && (
                  <button className="button button--secondary button--small" onClick={() => taskAction(task, "take", "Cette tâche ne peut pas encore être prise.")}><FiUserCheck /> Prendre</button>
                )}
                {!isManager && isMine(task) && task.status === "assigned" && (
                  <button className="button button--primary button--small" onClick={() => taskAction(task, "start", "La tâche ne peut pas être démarrée.")}><FiPlay /> Démarrer</button>
                )}
                {!isManager && isMine(task) && task.status === "in_progress" && (
                  <button className="button button--primary button--small" onClick={() => taskAction(task, "complete", "La tâche ne peut pas être terminée.")}><FiCheck /> Terminer</button>
                )}
                {!isManager && isMine(task) && (
                  <button className="text-button" onClick={() => { setBranching(task); setBranchForm({ branch_name: task.github_branches?.[0]?.branch_name || "", github_url: task.github_branches?.[0]?.github_url || "" }); }}><FiGitBranch /> Branche GitHub</button>
                )}
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState title="Aucune tâche trouvée" description={query || status ? "Modifiez vos filtres pour voir d’autres résultats." : "Les tâches apparaîtront ici."} action={isManager && !query && !status && <button className="button button--primary" onClick={openCreate}><FiPlus /> Nouvelle tâche</button>} />
      )}

      {editing && (
        <Modal title={editing.mode === "create" ? "Créer une tâche" : "Modifier la tâche"} onClose={() => setEditing(null)}>
          <form className="form-grid" onSubmit={saveTask}>
            <label className="field field--full"><span>Titre</span><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
            {editing.mode === "create" && <label className="field field--full"><span>Projet</span><select required value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })}><option value="">Choisir un projet</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>}
            <label className="field field--full"><span>Description</span><textarea rows="4" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <label className="field field--full"><span>Date prévue</span><input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} /></label>
            <div className="form-actions field--full"><button className="button button--ghost" type="button" onClick={() => setEditing(null)}>Annuler</button><button className="button button--primary" disabled={submitting}>{submitting ? "Enregistrement…" : "Enregistrer"}</button></div>
          </form>
        </Modal>
      )}

      {assigning && (
        <Modal title="Affecter la tâche" description={assigning.title} onClose={() => setAssigning(null)}>
          <form className="form-grid" onSubmit={assignTask}>
            <label className="field field--full"><span>Développeur</span><select required value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)}><option value="">Choisir un membre</option>{developers.map((developer) => <option key={developer.id} value={developer.id}>{developer.name} — {developer.role}</option>)}</select></label>
            <div className="form-actions field--full"><button className="button button--ghost" type="button" onClick={() => setAssigning(null)}>Annuler</button><button className="button button--primary" disabled={submitting}>Affecter</button></div>
          </form>
        </Modal>
      )}

      {branching && (
        <Modal title="Branche GitHub" description={"Tâche : " + branching.title} onClose={() => setBranching(null)}>
          <form className="form-grid" onSubmit={saveBranch}>
            <label className="field field--full"><span>Nom de la branche</span><input required placeholder="feature/ma-fonctionnalite" value={branchForm.branch_name} onChange={(event) => setBranchForm({ ...branchForm, branch_name: event.target.value })} /></label>
            <label className="field field--full"><span>URL GitHub</span><input type="url" required placeholder="https://github.com/organisation/projet/tree/…" value={branchForm.github_url} onChange={(event) => setBranchForm({ ...branchForm, github_url: event.target.value })} /></label>
            <div className="form-actions field--full"><button className="button button--ghost" type="button" onClick={() => setBranching(null)}>Annuler</button><button className="button button--primary" disabled={submitting}><FiGitBranch /> Enregistrer</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
