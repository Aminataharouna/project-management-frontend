import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiEdit2,
  FiPlus,
  FiPower,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import { Alert, Avatar, EmptyState, Loader, Modal, PageHeader } from "../components/ui";
import { api, getApiError, getCollection } from "../services/api";

const blankForm = {
  name: "",
  email: "",
  password: "",
  role: "developer",
};

const roleLabels = {
  manager: "Manager",
  lead_developer: "Lead developer",
  developer: "Développeur",
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setError("");
      const { data } = await api.get("/users");
      setUsers(getCollection(data));
    } catch (requestError) {
      setError(getApiError(requestError, "Impossible de charger l’équipe."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Chargement initial de la ressource distante.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return users;
    return users.filter((user) =>
      [user.name, user.email, roleLabels[user.role]]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search)),
    );
  }, [query, users]);

  const openCreate = () => {
    setEditing({ mode: "create" });
    setForm(blankForm);
    setError("");
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setError("");
  };

  const saveUser = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = { ...form };
      if (editing.mode !== "create" && !payload.password) delete payload.password;

      if (editing.mode === "create") {
        await api.post("/users", payload);
      } else {
        await api.put(`/users/${editing.id}`, payload);
      }

      setEditing(null);
      await loadUsers();
    } catch (requestError) {
      setError(getApiError(requestError, "L’utilisateur n’a pas pu être enregistré."));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (user) => {
    try {
      await api.patch(`/users/${user.id}/${user.is_active ? "disable" : "enable"}`);
      await loadUsers();
    } catch (requestError) {
      setError(getApiError(requestError, "Le statut n’a pas pu être modifié."));
    }
  };

  const removeUser = async (user) => {
    if (!window.confirm(`Supprimer définitivement ${user.name} ?`)) return;

    try {
      await api.delete(`/users/${user.id}`);
      await loadUsers();
    } catch (requestError) {
      setError(getApiError(requestError, "L’utilisateur n’a pas pu être supprimé."));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Équipe"
        description="Créez les accès et gérez les rôles de votre organisation."
        actions={<button className="button button--primary" onClick={openCreate}><FiPlus /> Ajouter un membre</button>}
      />
      <Alert onClose={() => setError("")}>{error}</Alert>

      <section className="card table-card">
        <div className="table-toolbar">
          <div className="search-input"><FiSearch /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un membre…" /></div>
          <span className="result-count">{filteredUsers.length} membre(s)</span>
        </div>

        {loading ? (
          <Loader label="Chargement de l’équipe…" />
        ) : filteredUsers.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Membre</th><th>Rôle</th><th>Statut</th><th className="align-right">Actions</th></tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="person-cell"><Avatar name={user.name} /><div><strong>{user.name}</strong><small>{user.email}</small></div></div>
                    </td>
                    <td><span className="role-badge">{roleLabels[user.role] || user.role}</span></td>
                    <td><span className={user.is_active ? "active-pill" : "inactive-pill"}>{user.is_active ? "Actif" : "Désactivé"}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="icon-button" onClick={() => openEdit(user)} title="Modifier"><FiEdit2 /></button>
                        {user.role !== "manager" && (
                          <>
                            <button className="icon-button" onClick={() => toggleActive(user)} title={user.is_active ? "Désactiver" : "Activer"}><FiPower /></button>
                            <button className="icon-button icon-button--danger" onClick={() => removeUser(user)} title="Supprimer"><FiTrash2 /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Aucun membre trouvé"
            description={query ? "Essayez une autre recherche." : "Ajoutez le premier membre de votre équipe."}
            action={!query && <button className="button button--primary" onClick={openCreate}><FiPlus /> Ajouter</button>}
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.mode === "create" ? "Ajouter un membre" : "Modifier le membre"}
          description="Le nouveau membre devra changer son mot de passe à sa première connexion."
          onClose={() => setEditing(null)}
        >
          <form className="form-grid" onSubmit={saveUser}>
            <label className="field field--full"><span>Nom complet</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="field field--full"><span>Adresse e-mail</span><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="field"><span>Rôle</span><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} disabled={editing.role === "manager"}><option value="developer">Développeur</option><option value="lead_developer">Lead developer</option></select></label>
            <label className="field"><span>{editing.mode === "create" ? "Mot de passe temporaire" : "Nouveau mot de passe (optionnel)"}</span><input type="password" minLength="8" required={editing.mode === "create"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <div className="form-actions field--full"><button className="button button--ghost" type="button" onClick={() => setEditing(null)}>Annuler</button><button className="button button--primary" type="submit" disabled={submitting}>{submitting ? "Enregistrement…" : "Enregistrer"}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
