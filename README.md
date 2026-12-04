# Le temps d'une tasse

Site de vente en ligne de café, thé, infusions, machines et accessoires, réalisé dans le cadre du titre professionnel Développeur Web et Web Mobile (DWWM).

## Fonctionnalités

- Catalogue de produits, fiche produit et recherche
- Inscription et connexion
- Panier et commande (le paiement est fictif)
- Avis clients sur les produits
- Formulaire de contact
- Espace d'administration : produits, catégories, marques, commandes et utilisateurs

## Technologies

| Partie | Outils |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express, JWT, bcrypt, Helmet |
| Bases de données | MySQL 8.4 (boutique), MongoDB 7 (avis clients) |
| Tests | Jest, Supertest |
| Déploiement | Docker, Docker Compose, Nginx |

## Prérequis

- Git
- Node.js 24 et npm
- Docker avec Docker Compose

## Installation

### 1. Cloner le dépôt et installer les dépendances

```bash
git clone <https://github.com/johanna-stripe/projet_coffee_site>
cd project_coffee_site

cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Configurer les variables d'environnement

Les fichiers `.env` contiennent des secrets et ne doivent jamais être commités.

**À la racine**, pour Docker Compose : copier `.env.example` en `.env` et le remplir. `MYSQL_DATABASE` doit valoir `coffee_site_project`, le nom utilisé par `database/schema.sql`. `CLIENT_URL` est l'adresse du frontend autorisée par le CORS : `http://localhost:3000` quand le site tourne dans Docker.

**Dans `backend/`**, pour lancer le serveur en local : créer un fichier `.env`.

```env
DB_HOST=localhost
DB_PORT=3308
DB_USER=          # même valeur que MYSQL_USER
DB_PASSWORD=      # même valeur que MYSQL_PASSWORD
DB_DATABASE=coffee_site_project

JWT_SECRET=       # une longue chaîne aléatoire
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173

# Remplacer utilisateur et mot de passe par MONGO_USER et MONGO_PASSWORD,
# et coffee_reviews par la valeur de MONGO_DATABASE
MONGO_URL=mongodb://utilisateur:motdepasse@localhost:27017/coffee_reviews?authSource=admin
```

### 3. Démarrer les bases de données

```bash
docker compose up -d mysql mongo
```

Au premier démarrage, MySQL crée les tables (`database/schema.sql`) puis charge le catalogue (`database/seed.sql`).

Pour repartir d'une base neuve :

```bash
docker compose down -v   # attention : efface les données MySQL et MongoDB des conteneurs
docker compose up -d mysql mongo
```

### 4. Lancer l'application

Dans un premier terminal :

```bash
cd backend
npm run dev
```

Dans un second terminal :

```bash
cd frontend
npm run dev
```

| Service | Adresse |
| --- | --- |
| Site | http://localhost:5173 |
| API | http://localhost:8800/api/v1 |

## Créer un compte administrateur

Les données de départ ne contiennent aucun compte. Il faut s'inscrire sur le site, puis donner le rôle administrateur à ce compte :

```bash
docker compose exec mysql mysql -u root -p coffee_site_project
```

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'adresse@exemple.fr';
```

Se déconnecter puis se reconnecter pour que le nouveau rôle soit pris en compte.

## Tests

```bash
cd backend
npm test                # lance les tests
npm run test:coverage   # avec le rapport de couverture
```

## Structure du projet

```text
project_coffee_site/
├── backend/
│   ├── config/        connexions MySQL et MongoDB
│   ├── controllers/   traitement des requêtes
│   ├── routes/        routes de l'API
│   ├── security/      authentification et contrôle des rôles
│   ├── services/      logique métier
│   └── test/          tests unitaires et d'intégration
├── frontend/
│   └── src/           composants, pages, contextes et styles React
├── database/          schéma, données de départ et migrations SQL
├── docs/              documentation du projet
└── docker-compose.yml
```
