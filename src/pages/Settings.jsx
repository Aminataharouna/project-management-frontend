import { FiKey, FiMail, FiShield, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Avatar, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const roleLabels = {
  manager: "Manager",
  lead_developer: "Lead developer",
  developer: "Développeur",
};

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="narrow-page">
      <PageHeader
        eyebrow="Votre compte"
        title="Paramètres"
        description="Consultez vos informations et gérez la sécurité de votre compte."
      />

      <section className="card profile-card">
        <div className="profile-card__heading">
          <Avatar name={user.name} size="large" />
          <div>
            <h2>{user.name}</h2>
            <p>{roleLabels[user.role] || user.role}</p>
          </div>
        </div>
        <dl className="profile-details">
          <div><dt><FiUser /> Nom</dt><dd>{user.name}</dd></div>
          <div><dt><FiMail /> E-mail</dt><dd>{user.email}</dd></div>
          <div><dt><FiShield /> Rôle</dt><dd>{roleLabels[user.role] || user.role}</dd></div>
        </dl>
      </section>

      <section className="card security-row">
        <span className="security-row__icon"><FiKey /></span>
        <div>
          <h3>Mot de passe</h3>
          <p>Renouvelez régulièrement votre mot de passe pour protéger le compte.</p>
        </div>
        <Link className="button button--secondary" to="/change-password">Modifier</Link>
      </section>
    </div>
  );
}
