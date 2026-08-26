# 📊 Project Management Frontend

Une application complète de gestion de projets construite avec React, Vite et Bootstrap.

## 🎯 Fonctionnalités

### Authentification
- ✅ Inscription des utilisateurs (avec rôles: Developer, Lead, Manager)
- ✅ Connexion sécurisée avec JWT
- ✅ Modification du mot de passe obligatoire à la première connexion
- ✅ Déconnexion sécurisée
- ✅ Protection des routes authentifiées

### Gestion de Projets
- ✅ Créer des projets
- ✅ Modifier les détails des projets
- ✅ Supprimer les projets
- ✅ Voir la liste des projets
- ✅ Statut des projets (Actif, Inactif, Terminé)
- ✅ Affichage responsive avec cartes élégantes

## 📋 Prérequis

- Node.js (v16 ou supérieur)
- npm ou yarn
- Backend API en cours d'exécution sur `http://127.0.0.1:8000`

## 🚀 Installation et Configuration

### 1. Cloner et installer les dépendances

```bash
cd project-management-frontend
npm install
```

### 2. Configuration de l'API

L'application est préconfigurée pour fonctionner avec une API sur `http://127.0.0.1:8000/api`.

Pour modifier l'URL de base, éditer:
- `src/config/axios/axiosinstance.ts`
- `src/services/authService.js`
- `src/pages/Dashboard.jsx`

### 3. Démarrer le serveur de développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 📁 Structure du Projet

```
src/
├── components/
│   └── ProtectedRoute.jsx       # Composant de protection des routes
├── config/
│   └── axios/
│       └── axiosinstance.ts     # Configuration Axios
├── context/
│   └── AuthContext.jsx          # Contexte d'authentification globale
├── futures/
│   └── auth/
│       └── composent/
│           ├── Login.jsx        # Page de connexion
│           ├── Signup.jsx       # Page d'inscription
│           └── ChangePassword.jsx # Page de changement de mot de passe
├── pages/
│   └── Dashboard.jsx            # Page principale de gestion des projets
├── services/
│   └── authService.js           # Service d'authentification
├── styles/
│   └── Dashboard.css            # Styles du dashboard
├── App.jsx                      # Composant principal
├── main.jsx                     # Point d'entrée React
└── index.css                    # Styles globaux
```

## 🔐 Authentification et Autorisation

### Flux d'Authentification

1. **Inscription**: L'utilisateur crée un compte avec un rôle (Developer/Lead/Manager)
2. **Connexion**: Les identifiants sont vérifiés par l'API
3. **Token JWT**: Un token est stocké dans localStorage
4. **Changement de mot de passe**: Si `must_change_password` est true, redirection vers la page de changement
5. **Accès au Dashboard**: Accessible uniquement avec un token valide

### Protection des Routes

La route `/dashboard` est protégée par le composant `ProtectedRoute`. 
Les utilisateurs non authentifiés sont automatiquement redirigés vers la page de connexion.

## 🎨 Composants Principaux

### 1. AuthContext (src/context/AuthContext.jsx)
Gère l'état global d'authentification:
- `user`: Informations de l'utilisateur connecté
- `isAuthenticated`: État de connexion
- `token`: Token JWT
- `login()`: Fonction pour se connecter
- `logout()`: Fonction pour se déconnecter

### 2. Login (src/futures/auth/composent/Login.jsx)
- Formulaire de connexion
- Validation des identifiants
- Gestion des erreurs
- Redirection selon le statut

### 3. Signup (src/futures/auth/composent/Signup.jsx)
- Formulaire d'inscription
- Sélection du rôle
- Validation du mot de passe
- Confirmation de mot de passe

### 4. Dashboard (src/pages/Dashboard.jsx)
- Liste des projets
- Création de projets
- Modification de projets
- Suppression de projets
- Affichage du nom de l'utilisateur
- Bouton de déconnexion

### 5. ChangePassword (src/futures/auth/composent/ChangePassword.jsx)
- Changement du mot de passe actuel
- Validation et confirmation
- Redirection au dashboard après modification

## 📡 API Endpoints Requis

### Authentification

```
POST /api/signup
Body: { name, email, password, password_confirmation, role }

POST /api/login
Body: { email, password }

POST /api/change-password
Headers: { Authorization: Bearer TOKEN }
Body: { current_password, new_password, new_password_confirmation }
```

### Projets

```
GET /api/projects
Headers: { Authorization: Bearer TOKEN }

POST /api/projects
Headers: { Authorization: Bearer TOKEN }
Body: { name, description, status }

PUT /api/projects/:id
Headers: { Authorization: Bearer TOKEN }
Body: { name, description, status }

DELETE /api/projects/:id
Headers: { Authorization: Bearer TOKEN }
```

## 🛠️ Scripts Disponibles

- `npm run dev` - Démarrer le serveur de développement
- `npm run build` - Créer une version de production
- `npm run preview` - Prévisualiser la version de production
- `npm run lint` - Vérifier le code avec ESLint

## 🎯 Technologies Utilisées

- **React 19**: Framework UI
- **React Router 7**: Gestion des routes
- **Axios**: Client HTTP
- **Bootstrap 5**: Framework CSS
- **React Icons**: Icônes
- **Vite**: Build tool et dev server

## 📝 Notes de Développement

### Gestion de l'État

L'application utilise React Context API pour la gestion globale de l'authentification. 
Pour une application plus grande, considérer Redux ou Zustand.

### CORS

Si vous rencontrez des erreurs CORS, assurez-vous que votre API backend accepte les requêtes depuis `http://localhost:5173`.

### Mode Demo

Si l'API n'est pas disponible, l'application fonctionne en mode demo avec des données mockées 
(voir les blocs try/catch dans Dashboard.jsx).

## 🚨 Dépannage

### Erreur "Token invalid or expired"
- Cela signifie que le token JWT a expiré
- L'utilisateur doit se reconnecter

### Erreur CORS
- Vérifier que l'API autorise les requêtes cross-origin
- Ajouter les headers CORS appropriés dans la réponse de l'API

### Formulaires ne réagissent pas
- Vérifier la console pour les erreurs JavaScript
- Utiliser les Developer Tools du navigateur (F12)

## 📞 Support

Pour toute question ou problème, consultez la documentation du backend API.

## 📄 License

Tous droits réservés © 2024 Project Management Frontend
