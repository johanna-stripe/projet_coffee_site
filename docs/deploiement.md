# Déploiement de « Le temps d'une tasse »

> Offres gratuites vérifiées le 5 décembre 2026. Elles changent souvent : les relire avant de créer les comptes.

## 1. Principe

Déployer, c'est mettre le site sur des serveurs accessibles depuis Internet. Le projet a quatre parties à héberger.

| Partie | En local | En ligne (proposition) |
| --- | --- | --- |
| Frontend (React) | Vite, ou Nginx avec Docker | Vercel |
| Backend (API Express) | Node, port 8800 | Render |
| Base de la boutique | MySQL 8.4 | TiDB Cloud Starter |
| Base des avis | MongoDB 7 | MongoDB Atlas (cluster Free) |

```text
Navigateur ──HTTPS──> Vercel (fichiers React)
                        │  /api/...  (relais)
                        ▼
                      Render (Express) ──TLS──> TiDB Cloud (boutique)
                        │
                        └──────────────TLS──> MongoDB Atlas (avis)
```

**Pourquoi un relais ?** Le cookie de connexion est en `sameSite: 'strict'` : le navigateur ne l'envoie qu'au même site. Si le frontend appelait directement l'adresse Render, la connexion ne fonctionnerait pas. Avec un relais (*rewrite*), le navigateur ne parle qu'à Vercel, qui transmet les requêtes `/api` à Render. La protection du cookie est conservée.

## 2. Hébergeurs gratuits

### Frontend

| Hébergeur | Offre gratuite | Limites |
| --- | --- | --- |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) (conseillé) | 100 Go de transfert par mois | Réservé à un usage non commercial. [Relais vers une API externe](https://vercel.com/docs/rewrites) possible |
| [Netlify Free](https://www.netlify.com/pricing/) | 300 crédits par mois, 15 par déploiement | Crédits épuisés : site mis en pause |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) | Fichiers statiques illimités, 500 builds par mois | Le relais vers une API externe demande d'écrire une fonction |

### Backend

| Hébergeur | Offre gratuite | Limites |
| --- | --- | --- |
| [Render](https://render.com/docs/free) (conseillé) | 750 heures par mois, 512 Mo de RAM | S'endort après 15 min sans visite, réveil d'environ 1 min |
| [Railway](https://railway.com/pricing) | 5 $ d'essai sur 30 jours, puis 1 $ par mois | Crédit vite épuisé |

### Base MySQL

| Hébergeur | Offre gratuite | Limites |
| --- | --- | --- |
| [TiDB Cloud Starter](https://docs.pingcap.com/tidbcloud/select-cluster-tier/) (conseillé) | 5 Gio, 50 millions de requêtes (RU) par mois, sans carte bancaire | **Compatible** MySQL, mais ce n'est pas MySQL. TLS obligatoire |
| Aiven | À éviter | [Offre MySQL gratuite supprimée le 21 décembre 2026](https://aiven.io/changelog/507f8b1b-dd8f-4841-ac4a-940ac492b688) |

### Base MongoDB

| Hébergeur | Offre gratuite | Limites |
| --- | --- | --- |
| [MongoDB Atlas Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) | 0,5 Go, 500 connexions | Mise en pause après 30 jours sans connexion. Pas de sauvegarde à prévoir sur cette offre |

### Autre solution : un serveur virtuel (VPS)

Un VPS permet de lancer directement `docker compose up`, avec MySQL 8.4. L'offre « Always Free » d'Oracle Cloud existe, mais demande une carte bancaire et plus de réglages (pare-feu, HTTPS, mises à jour). Ses conditions n'ont pas été revérifiées pour ce document.

## 3. Préparer le code

À faire avant de créer les services.

- [ ] Valider et fusionner dans `master` le travail en cours (les hébergeurs lisent le dépôt GitHub).
- [ ] `npm test` (backend), `npm run lint` et `npm run build` (frontend) passent.
- [ ] **Port** (`backend/index.js`) : lire `process.env.PORT`, avec 8800 par défaut.
- [ ] **Adresse de l'API** (`frontend/src/axios/axiosConfig.js`) : lire `import.meta.env.VITE_API_URL`, avec l'adresse locale par défaut. Une variable Vite doit commencer par `VITE_` et elle est fixée au moment du build.
- [ ] **TLS MySQL** (`backend/config/`) : ajouter l'option `ssl` à la connexion, activée par une variable d'environnement pour ne pas casser le local.
- [ ] **Relais** : créer `frontend/vercel.json` (ci-dessous).
- [ ] **Limite de requêtes** (`backend/app.js`) : régler `trust proxy`. Derrière un relais, tous les visiteurs risquent d'avoir la même adresse IP et de partager la limite de 5 connexions par minute. Le nombre de relais à déclarer est à vérifier en ligne avec `req.ip`. Ne pas mettre `true`, qui permettrait de falsifier son adresse.

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://NOM-DU-SERVICE.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

L'ordre compte : la première règle qui correspond est appliquée. La seconde permet à React Router de gérer les adresses ouvertes directement.

## 4. Mise en ligne, étape par étape

Choisir une région européenne (par exemple Francfort) pour chaque service qui le propose.

### Étape 1 : MySQL sur TiDB Cloud

1. Créer une instance Starter.
2. Relever l'hôte, le port, l'utilisateur (avec son préfixe) et le mot de passe.
3. Importer `database/schema.sql`, puis `database/seed.sql`. **Attention :** `schema.sql` supprime les tables avant de les recréer. Ne le lancer que sur une base vide.
4. Vérifier le nombre de tables et de produits, et que les clés étrangères existent (`SHOW CREATE TABLE order_item;`). Leur prise en charge sur l'offre Starter reste à confirmer par ce test.

### Étape 2 : MongoDB Atlas

1. Créer un cluster Free et un utilisateur limité à la base des avis.
2. Dans *Network Access*, autoriser les adresses de sortie de Render. À défaut, `0.0.0.0/0` (tout Internet), avec un mot de passe long et aléatoire.
3. Copier l'adresse de connexion (`mongodb+srv://...`) et y ajouter le nom de la base.

### Étape 3 : backend sur Render

Créer un *Web Service* relié au dépôt GitHub.

| Réglage | Valeur |
| --- | --- |
| Branch | `master` |
| Root Directory | `backend` |
| Build Command | `npm ci --omit=dev` |
| Start Command | `npm start` |

Variables d'environnement, à saisir dans Render (jamais dans Git) :

| Variable | Valeur |
| --- | --- |
| `NODE_ENV` | `production` (le cookie passe en `secure`) |
| `NODE_VERSION` | `24` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` | valeurs de TiDB |
| `DB_DATABASE` | `coffee_site_project` |
| la variable TLS choisie à la partie 3 | activée |
| `MONGO_URL` | adresse Atlas |
| `JWT_SECRET` | nouveau secret : `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | `1d` |
| `CLIENT_URL` | adresse du site Vercel, sans `/` final |
| `PURGE_ENABLED` | `false` au départ |

### Étape 4 : frontend sur Vercel

1. Importer le dépôt GitHub.
2. *Root Directory* : `frontend` ; *Framework* : Vite.
3. Ajouter `VITE_API_URL` = `/api/v1`.
4. Déployer, puis reporter l'adresse obtenue dans `CLIENT_URL` sur Render.

### Étape 5 : compte administrateur

S'inscrire sur le site en ligne, puis exécuter dans l'éditeur SQL de TiDB :

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'adresse@exemple.fr';
```

Se déconnecter puis se reconnecter.

## 5. Vérifications après mise en ligne

| Test | Résultat attendu |
| --- | --- |
| Ouvrir le site | Le catalogue et les images s'affichent |
| Recharger une fiche produit | Pas d'erreur 404 |
| S'inscrire, se connecter, recharger | La session reste ouverte |
| Cookie `token` (outils du navigateur) | `HttpOnly`, `Secure`, `SameSite=Strict` |
| Passer une commande | Commande enregistrée |
| Publier un avis | Avis affiché (MongoDB) |
| Page d'administration avec un compte client | Accès refusé |
| Six connexions ratées en une minute | La sixième est bloquée |
| Affichage à 320 px de large | Pas de défilement horizontal |

## 6. Mettre à jour et revenir en arrière

- Chaque fusion dans `master` redéploie le site (déploiement automatique).
- En cas de problème, Vercel et Render permettent de revenir à un déploiement précédent. Sur les offres gratuites, ce retour peut être limité.
- Une modification de la base se fait avec un fichier de migration dans `database/`, jamais en relançant `schema.sql`.

## 7. Dépannage

| Symptôme | Cause probable |
| --- | --- |
| Première page très lente | Render se réveille |
| Erreur CORS | `CLIENT_URL` différente de l'adresse du site |
| Connexion acceptée puis perdue | Appel direct à Render au lieu de `/api/v1` |
| Le site appelle `localhost` | `VITE_API_URL` absente au moment du build : redéployer |
| Erreur de connexion MySQL | TLS non activé, ou préfixe d'utilisateur oublié |
| Le backend s'arrête au démarrage | `MONGO_URL` fausse, adresse non autorisée ou cluster en pause |

Les journaux (*Logs*) de Render sont le premier endroit à consulter.

## 8. Sécurité et RGPD

- Utiliser en ligne des mots de passe et un `JWT_SECRET` différents de ceux du local.
- Mettre à jour la politique de confidentialité et les mentions légales : nommer les hébergeurs, le pays de stockage des données et les éventuels transferts hors Union européenne.
- Indiquer que le site est un projet de formation avec paiement fictif, et tester avec de fausses données.
- La purge des données est planifiée par le backend. Sur un service qui s'endort, elle n'est pas garantie : la lancer à la main (`npm run purge`) si besoin. Elle efface définitivement.

## 9. Avant la soutenance

- Ouvrir le site quelques minutes avant pour réveiller Render.
- Vérifier que le cluster Atlas n'est pas en pause.
- Garder la version Docker en local comme solution de secours.

**Explication courte pour le jury :** « Le frontend est un ensemble de fichiers statiques hébergé sur Vercel. L'API Express tourne sur Render, et les données sont dans deux bases managées. Les secrets sont dans les variables d'environnement des hébergeurs, jamais dans Git. Un relais fait passer l'API par la même adresse que le site, ce qui me permet de garder un cookie `SameSite=Strict`. »
