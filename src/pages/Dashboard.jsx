import { useEffect, useState } from "react";
import {
  FiArrowRight,
  FiCheckCircle,
  FiCheckSquare,
  FiClock,
  FiFolder,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { Alert, EmptyState, Loader, PageHeader, StatusBadge } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { api, getApiError, getCollection } from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [dashboardResponse, projectsResponse, tasksResponse] = await Promise.all([
          api.get("/dashboard"),
          api.get("/projects"),
          api.get("/tasks"),
        ]);
        setData(dashboardResponse.data);
        setProjects(getCollection(projectsResponse.data).slice(0, 4));
        setTasks(getCollection(tasksResponse.data).slice(0, 5));
      } catch (requestError) {
        setError(getApiError(requestError, "Impossible de charger le tableau de bord."));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <Loader label="Préparation de votre tableau de bord…" />;

  const stats = [
    { label: "Projets accessibles", value: data?.projects ?? 0, icon: FiFolder, tone: "indigo" },
    { label: "Tâches au total", value: data?.tasks ?? 0, icon: FiCheckSquare, tone: "blue" },
    {
      label: "En cours",
      value: data?.tasks_by_status?.in_progress ?? 0,
      icon: FiClock,
      tone: "orange",
    },
    {
      label: "Terminées",
      value: data?.tasks_by_status?.completed ?? 0,
      icon: FiCheckCircle,
      tone: "green",
    },
    ...(user.role === "manager"
      ? [{ label: "Membres", value: data?.users ?? 0, icon: FiUsers, tone: "purple" }]
      : []),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Vue d’ensemble"
        title={`Bonjour ${user.name.split(" ")[0]} 👋`}
        description="Voici ce qui se passe dans votre espace de travail aujourd’hui."
        actions={<Link className="button button--primary" to="/tasks">Voir les tâches <FiArrowRight /></Link>}
      />
      <Alert>{error}</Alert>

      <section className="stats-grid">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <span className={`stat-card__icon stat-card__icon--${tone}`}><Icon /></span>
            <div><strong>{value}</strong><span>{label}</span></div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="card panel">
          <header className="panel__header">
            <div><h2>Projets récents</h2><p>Les espaces sur lesquels vous travaillez.</p></div>
            <Link to="/projects">Tout voir <FiArrowRight /></Link>
          </header>
          {projects.length ? (
            <div className="project-list">
              {projects.map((project) => (
                <div className="project-row" key={project.id}>
                  <span className="project-row__mark">{project.name.slice(0, 2).toUpperCase()}</span>
                  <div><strong>{project.name}</strong><small>{project.tasks_count ?? project.tasks?.length ?? 0} tâche(s)</small></div>
                  <span className="project-row__lead">{project.lead_developer?.name || "Lead non affecté"}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Aucun projet" description="Les projets apparaîtront ici." />
          )}
        </article>

        <article className="card panel">
          <header className="panel__header">
            <div><h2>Dernières tâches</h2><p>Les éléments qui demandent votre attention.</p></div>
            <Link to="/tasks">Tout voir <FiArrowRight /></Link>
          </header>
          {tasks.length ? (
            <div className="task-list-compact">
              {tasks.map((task) => (
                <div className="task-row-compact" key={task.id}>
                  <span className="task-check"><FiCheckSquare /></span>
                  <div><strong>{task.title}</strong><small>{task.project?.name || "Sans projet"}</small></div>
                  <StatusBadge status={task.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Aucune tâche" description="Les tâches apparaîtront ici." />
          )}
        </article>
      </section>
    </>
  );
}
