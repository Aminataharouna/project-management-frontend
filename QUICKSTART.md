# 🚀 Démarrage Rapide

## Sommaire des Fichiers Créés/Modifiés

### 📁 Nouveaux Fichiers Créés

```
✅ src/context/AuthContext.jsx          - Gestion globale de l'authentification
✅ src/components/ProtectedRoute.jsx    - Protection des routes
✅ src/futures/auth/composent/Signup.jsx - Page d'inscription
✅ src/pages/Dashboard.jsx              - Gestion des projets
✅ src/styles/Dashboard.css             - Styles du dashboard
```

### ✏️ Fichiers Modifiés

```
✅ src/App.jsx                          - Routes et AuthProvider
✅ src/futures/auth/composent/Login.jsx - Connexion complétée
✅ src/futures/auth/composent/ChangePassword.jsx - Améliorations
✅ src/index.css                        - Styles globaux avec Bootstrap
✅ index.html                           - Meta tags améliorés
```

## 🎬 Installation Rapide

```bash
# 1. Aller dans le répertoire du projet
cd project-management-frontend

# 2. Installer les dépendances
npm install

# 3. Démarrer le serveur de développement
npm run dev
```

Le projet est maintenant accessible sur **http://localhost:5173**

## 📱 Utilisation

### 1️⃣ Inscription
- Cliquez sur "S'inscrire"
- Remplissez le formulaire
- Sélectionnez un rôle (Developer, Lead, ou Manager)
- Cliquez sur "S'inscrire"

### 2️⃣ Connexion
- Entrez votre email et mot de passe
- Cliquez sur "Se connecter"

### 3️⃣ Changement de Mot de Passe (si requis)
- Si le backend demande un changement obligatoire
- Complétez le formulaire
- Cliquez sur "Modifier le mot de passe"

### 4️⃣ Gestion des Projets
- Créez un nouveau projet en cliquant sur "Nouveau Projet"
- Remplissez les détails (nom, description, statut)
- Cliquez sur "Créer"
- Modifiez ou supprimez les projets existants

### 5️⃣ Déconnexion
- Cliquez sur "Déconnexion" en haut à droite

## 🔌 Configuration du Backend

L'API doit être accessible sur `http://127.0.0.1:8000/api`

### Endpoints Requis:
- `POST /login` - Connexion
- `POST /signup` - Inscription
- `POST /change-password` - Changement de mot de passe
- `GET /projects` - Récupérer les projets
- `POST /projects` - Créer un projet
- `PUT /projects/:id` - Modifier un projet
- `DELETE /projects/:id` - Supprimer un projet

## 🎨 Personnalisation

### Modifier les couleurs
Éditer `src/index.css` et mettre à jour les variables CSS:
```css
:root {
  --primary-color: #007bff;
  --success-color: #28a745;
  /* etc... */
}
```

### Ajouter du contenu au Dashboard
Éditer `src/pages/Dashboard.jsx` pour ajouter plus de fonctionnalités

### Modifier le style du navbar
Éditer `src/styles/Dashboard.css` et chercher `.navbar`

## ⚙️ Build pour la Production

```bash
# Créer la version de production
npm run build

# Prévisualiser
npm run preview
```

Les fichiers optimisés seront dans le répertoire `dist/`

## 🐛 Mode Debug

Pour voir les appels API:
1. Ouvrir les Developer Tools (F12)
2. Aller dans l'onglet "Network"
3. Effectuer une action

Vérifier aussi la Console pour les messages d'erreur

## 📋 Checklist d'Installation

- [ ] Node.js installé (vérifier avec `node --version`)
- [ ] npm installé (vérifier avec `npm --version`)
- [ ] Dépendances installées (`npm install`)
- [ ] Backend API en cours d'exécution sur port 8000
- [ ] Pas d'erreurs CORS
- [ ] Application accessible sur http://localhost:5173

## 💾 Stockage Local

L'application stocke les données suivantes dans `localStorage`:
- `token` - Token JWT d'authentification
- `user` - Informations de l'utilisateur (JSON)

Ces données sont automatiquement gérées par l'AuthContext.

## 🎓 Ressources Utiles

- [React Documentation](https://react.dev)
- [React Router Documentation](https://reactrouter.com)
- [Bootstrap Documentation](https://getbootstrap.com)
- [Axios Documentation](https://axios-http.com)
- [Vite Documentation](https://vitejs.dev)

## ✨ Prochaines Étapes (Optionnelles)

- Ajouter la validation côté serveur
- Implémenter la pagination
- Ajouter des filtres de recherche
- Ajouter les tests unitaires
- Configurer le CI/CD
- Déployer sur un serveur production

---

**Le projet est maintenant prêt à être utilisé! 🎉**
