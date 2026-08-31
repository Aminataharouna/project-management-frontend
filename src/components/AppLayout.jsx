import { useState } from "react";
import {
  FiCheckSquare,
  FiFolder,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiSettings,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Avatar } from "./ui";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/dashboard", label: "Vue d’ensemble", icon: FiGrid },
    { to: "/projects", label: "Projets", icon: FiFolder },
    { to: "/tasks", label: "Tâches", icon: FiCheckSquare },
    ...(user.role === "manager"
      ? [{ to: "/users", label: "Équipe", icon: FiUsers }]
      : []),
    { to: "/settings", label: "Paramètres", icon: FiSettings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      {open && <button className="sidebar-overlay" onClick={() => setOpen(false)} aria-label="Fermer le menu" />}
      <aside className={open ? "sidebar sidebar--open" : "sidebar"}>
        <div className="brand">
          <span className="brand__mark">PM</span>
          <span>
            <strong>Pulseboard</strong>
            <small>Project management</small>
          </span>
          <button className="sidebar__close" onClick={() => setOpen(false)} aria-label="Fermer">
            <FiX />
          </button>
        </div>

        <nav className="sidebar__nav">
          <span className="sidebar__label">Espace de travail</span>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? "nav-link nav-link--active" : "nav-link")}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__profile">
          <Avatar name={user.name} />
          <span className="sidebar__profile-copy">
            <strong>{user.name}</strong>
            <small>{user.role.replace("_", " ")}</small>
          </span>
          <button type="button" onClick={handleLogout} aria-label="Se déconnecter">
            <FiLogOut />
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setOpen(true)} aria-label="Ouvrir le menu">
            <FiMenu />
          </button>
          <strong>Pulseboard</strong>
          <Avatar name={user.name} size="small" />
        </header>
        <main className="workspace__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
