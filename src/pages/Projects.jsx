import { useCallback, useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiEdit2, FiFolder, FiPlus, FiSearch, FiTrash2, FiUserPlus, FiUsers } from "react-icons/fi";
import { Alert, Avatar, EmptyState, Loader, Modal, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { api, getApiError, getCollection } from "../services/api";

const blankForm = { name: "", description: "", lead_developer_id: "" };

export default function Projects() {
  const { user } = useAuth();
  const isManager = user.role === "manager";
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [details, setDetails] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [memberId, setMemberId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      setError("");
      const { data } = await api.get("/projects");
      setProjects(getCollection(data));
    } catch (requestError) {
      setError(getApiError(requestError, "Impossible de charger les projets."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Chargement initial de la ressource distante.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProjects();
    if (isManager) {
      api.get("/users", { params: { active: 1 } })
        .then(({ data }) => setUsers(getCollection(data)))
        .catch(() => setUsers([]));
    }
  }, [isManager, loadProjects]);

  const filteredProjects = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return projects;
    return projects.filter((project) =>
      [project.name, project.description, project.lead_developer?.name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search)),
    );
  }, [projects, query]);

  const leads = users.filter((candidate) => candidate.role === "lead_developer");
  const availableMembers = details
    ? users.filter((candidate) =>
      candidate.role !== "manager" &&
      !details.members?.some((member) => member.id === candidate.id))
    : [];

  const openCreate = () => {
    setEditing({ mode: "create" });
    setForm(blankForm);
  };

  const openEdit = (project) => {
    setEditing(project);
    setForm({
      name: project.name,
      description: project.description || "",
      lead_developer_id: project.lead_developer_id || "",
    });
  };

  const saveProject = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name: form.name,
        description: form.description || null,
        ...(form.lead_developer_id ? { lead_developer_id: Number(form.lead_developer_id) } : {}),
      };

      if (editing.mode === "create") {
        await api.post("/projects", payload);
      } else {
        await api.put("/projects/" + editing.id, {
          name: payload.name,
          description: payload.description,
        });
        if (form.lead_developer_id && Number(form.lead_developer_id) !== editing.lead_developer_id) {
          await api.patch("/projects/" + editing.id + "/lead-developer", {
            lead_developer_id: Number(form.lead_developer_id),
          });
        }
      }

      setEditing(null);
      await loadProjects();
    } catch (requestError) {
      setError(getApiError(requestError, "Le projet n’a pas pu être enregistré."));
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = async (project) => {
    try {
      const { data } = await api.get("/projects/" + project.id);
      setDetails(data.project);
      setMemberId("");
    } catch (requestError) {
      setError(getApiError(requestError, "Impossible d’ouvrir ce projet."));
    }
  };

  const addMember = async () => {
    if (!memberId) return;
    try {
      await api.post("/projects/" + details.id + "/members", { user_id: Number(memberId) });
      await openDetails(details);
      await loadProjects();
    } catch (requestError) {
      setError(getApiError(requestError, "Le membre n’a pas pu être ajouté."));
    }
  };

  const removeMember = async (member) => {
    if (!window.confirm("Retirer " + member.name + " de ce projet ?")) return;
    try {
      await api.delete("/projects/" + details.id + "/members/" + member.id);
      await openDetails(details);
      await loadProjects();
    } catch (requestError) {
      setError(getApiError(requestError, "Le membre n’a pas pu être retiré."));
    }
  };

  const removeProject = async (project) => {
    if (!window.confirm("Supprimer le projet « " + project.name + " » et ses tâches ?")) return;
    try {
      await api.delete("/projects/" + project.id);
      await loadProjects();
    } catch (requestError) {
      setError(getApiError(requestError, "Le projet n’a pas pu être supprimé."));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Portefeuille"
        title="Projets"
        description="Centralisez les objectifs, les responsables et les membres de chaque projet."
        actions={isManager && <button className="button button--primary" onClick={openCreate}><FiPlus /> Nouveau projet</button>}
      />
      <Alert onClose={() => setError("")}>{error}</Alert>

      <div className="content-toolbar">
        <div className="search-input"><FiSearch /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un projet…" /></div>
        <span className="result-count">{filteredProjects.length} projet(s)</span>
      </div>

      {loading ? (
        <Loader label="Chargement des projets…" />
      ) : filteredProjects.length ? (
        <section className="projects-grid">
          {filteredProjects.map((project, index) => (
            <article className="project-card" key={project.id}>
              <header>
                <span className={"project-card__icon project-card__icon--" + (index % 4)}><FiFolder /></span>
                {isManager && (
                  <div className="project-card__actions">
                    <button className="icon-button" onClick={() => openEdit(project)} aria-label="Modifier"><FiEdit2 /></button>
                    <button className="icon-button icon-button--danger" onClick={() => removeProject(project)} aria-label="Supprimer"><FiTrash2 /></button>
                  </div>
                )}
              </header>
              <div className="project-card__body"><h2>{project.name}</h2><p>{project.description || "Aucune description pour ce projet."}</p></div>
              <div className="project-card__meta"><span><FiUsers /> {project.members?.length ?? 0} membre(s)</span><span>{project.tasks_count ?? 0} tâche(s)</span></div>
              <footer>
                <div className="project-lead"><Avatar name={project.lead_developer?.name || "?"} size="small" /><span><small>Lead developer</small><strong>{project.lead_developer?.name || "Non affecté"}</strong></span></div>
                <button className="text-button" onClick={() => openDetails(project)}>Ouvrir <FiArrowRight /></button>
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState title="Aucun projet trouvé" description={query ? "Essayez une autre recherche." : "Créez le premier projet de votre espace."} action={isManager && !query && <button className="button button--primary" onClick={openCreate}><FiPlus /> Nouveau projet</button>} />
      )}

      {editing && (
        <Modal title={editing.mode === "create" ? "Créer un projet" : "Modifier le projet"} onClose={() => setEditing(null)}>
          <form className="form-grid" onSubmit={saveProject}>
            <label className="field field--full"><span>Nom du projet</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className="field field--full"><span>Description</span><textarea rows="4" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <label className="field field--full"><span>Lead developer</span><select value={form.lead_developer_id} onChange={(event) => setForm({ ...form, lead_developer_id: event.target.value })}><option value="">Aucun pour le moment</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name}</option>)}</select></label>
            <div className="form-actions field--full"><button className="button button--ghost" type="button" onClick={() => setEditing(null)}>Annuler</button><button className="button button--primary" type="submit" disabled={submitting}>{submitting ? "Enregistrement…" : "Enregistrer"}</button></div>
          </form>
        </Modal>
      )}

      {details && (
        <Modal wide title={details.name} description={details.description || "Détails du projet"} onClose={() => setDetails(null)}>
          <div className="project-detail-grid">
            <section>
              <h3>Membres ({details.members?.length || 0})</h3>
              {isManager && (
                <div className="inline-form"><select value={memberId} onChange={(event) => setMemberId(event.target.value)}><option value="">Choisir un membre</option>{availableMembers.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.role}</option>)}</select><button className="button button--secondary" onClick={addMember} disabled={!memberId}><FiUserPlus /> Ajouter</button></div>
              )}
              <div className="member-list">
                {details.members?.map((member) => (
                  <div className="member-row" key={member.id}><Avatar name={member.name} /><div><strong>{member.name}</strong><small>{member.email}</small></div>{isManager && member.id !== details.lead_developer_id && <button className="icon-button icon-button--danger" onClick={() => removeMember(member)}><FiTrash2 /></button>}</div>
                ))}
              </div>
            </section>
            <section>
              <h3>Tâches ({details.tasks?.length || 0})</h3>
              <div className="detail-task-list">
                {details.tasks?.slice(0, 8).map((task) => <div key={task.id}><span className={"status-dot status-dot--" + task.status} /><div><strong>{task.title}</strong><small>{task.developer?.name || "Non affectée"}</small></div></div>)}
                {!details.tasks?.length && <p className="muted">Aucune tâche dans ce projet.</p>}
              </div>
            </section>
          </div>
        </Modal>
      )}
    </>
  );
}
