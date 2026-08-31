# Pulseboard — frontend

Interface React du projet Project Management API. L’application couvre les trois rôles du backend : manager, lead developer et developer.

## Fonctionnalités

- connexion par jeton Laravel Sanctum ;
- validation de la session avec GET /api/me ;
- changement de mot de passe obligatoire à la première connexion ;
- tableau de bord adapté au rôle ;
- gestion des utilisateurs, activation et désactivation ;
- gestion des projets, leads et membres ;
- création, modification et affectation des tâches ;
- transitions assigned → in_progress → completed ;
- prise d’une tâche disponible après trois jours ;
- déclaration de la branche GitHub d’une tâche ;
- interface responsive pour ordinateur, tablette et mobile.

## Prérequis

- Node.js 20.19 ou supérieur ;
- npm ;
- le backend Project Management API lancé avec PHP 8.3 ou supérieur.

## Installation

~~~powershell
Copy-Item .env.example .env
npm ci
npm run dev
~~~

L’application est disponible par défaut sur http://localhost:5173.

## Configuration de l’API

La variable VITE_API_URL définit l’adresse du backend :

~~~dotenv
VITE_API_URL=http://127.0.0.1:8000/api
~~~

Après une modification de cette variable, redémarrez Vite.

## Lancer le backend

Depuis le dossier project-management-api :

~~~powershell
C:\wamp64\bin\php\php8.3.14\php.exe artisan migrate --seed
C:\wamp64\bin\php\php8.3.14\php.exe artisan serve
~~~

Le seeder du backend crée le manager manager@project.local. Son mot de passe correspond à PROJECT_MANAGER_PASSWORD dans le fichier .env du backend.

## Vérification

~~~powershell
npm run check
~~~

Cette commande exécute ESLint puis crée le build de production dans dist.

## Build de production

~~~powershell
npm run build
npm run preview
~~~

Le serveur qui héberge le frontend doit rediriger les routes inconnues vers index.html afin que React Router fonctionne après un rechargement de page.
