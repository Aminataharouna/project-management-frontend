import { FiAlertCircle, FiInbox, FiX } from "react-icons/fi";

export function Loader({ fullscreen = false, label = "Chargement…" }) {
  return (
    <div className={fullscreen ? "loader loader--fullscreen" : "loader"}>
      <span className="loader__spinner" />
      <span>{label}</span>
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

export function Alert({ children, type = "error", onClose }) {
  if (!children) return null;

  return (
    <div className={`alert alert--${type}`} role="alert">
      <FiAlertCircle aria-hidden="true" />
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Fermer">
          <FiX />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <FiInbox />
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Modal({ title, description, children, onClose, wide = false }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={wide ? "modal modal--wide" : "modal"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal__header">
          <div>
            <h2 id="modal-title">{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fermer">
            <FiX />
          </button>
        </header>
        <div className="modal__body">{children}</div>
      </section>
    </div>
  );
}

const statusLabels = {
  pending: "En attente",
  assigned: "Affectée",
  in_progress: "En cours",
  completed: "Terminée",
  expired: "Expirée",
};

export function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {statusLabels[status] || status}
    </span>
  );
}

export function Avatar({ name, size = "normal" }) {
  const initials = String(name || "?")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return <span className={`avatar avatar--${size}`}>{initials}</span>;
}
