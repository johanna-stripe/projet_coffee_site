# 3. Développement du back-end

## A. Architecture MVC

### Pourquoi cette organisation

Le back-end est une API REST en Node.js avec Express 5. Je l'ai découpé en couches, une par responsabilité. Ce n'est pas du MVC pur (il n'y a pas de vue côté serveur, la « vue » est le front React) mais l'idée est la même : chaque fichier fait une seule chose.

```
Requête HTTP
    │
    ▼
 routes/        associe une URL + une méthode à un contrôleur, et pose les middlewares
    │
    ▼
 middlewares    authenticate, authorizeRole, checkCustomerOwner, checkCartOwner
    │
    ▼
 controllers/   lit req.params / req.body, appelle le service, choisit le code HTTP
    │
    ▼
 services/      règles métier : validation, liste blanche de champs, assemblage des données
    │
    ▼
 models/        envoie les requêtes SQL à MySQL (mysql2) et renvoie les lignes
    │
    ▼
 constantes/    le texte des requêtes SQL, rangé à part
```

Un exemple suivi de bout en bout, l'ajout au panier :

1. `POST /api/v1/cart/:customer_id` arrive dans `cartRoutes.js`.
2. `authenticate` lit le cookie, vérifie le JWT, charge l'utilisateur en base.
3. `checkCustomerOwner` compare `req.user.customer_id` à `:customer_id`. Si ça ne colle pas : 403.
4. `addItemToCart` (contrôleur) passe le corps de la requête au service.
5. `addNewItemToCart` (service) cherche le panier du client, le crée s'il n'existe pas, puis ajoute la ligne.
6. `createANewOrderItem` (modèle) exécute `INSERT … ON DUPLICATE KEY UPDATE`.

### Les routes de l'API

Toutes sont préfixées par `/api/v1`.

| Ressource | Lecture | Écriture |
|---|---|---|
| `/products` | publique (liste, fiche) | ADMIN : POST, PUT, PATCH, DELETE |
| `/categories` | publique (liste, une catégorie, ses produits) | ADMIN |
| `/brand` | publique (liste, une marque, ses produits) | ADMIN |
| `/auth` | `GET /me` (connecté) | `POST /register`, `/login`, `/logout` |
| `/customer` | connecté : profil, adresses | connecté : modifier, adresses ; ADMIN : créer un client |
| `/cart` | propriétaire : panier, produits | propriétaire : ajouter, modifier la quantité, supprimer |
| `/order` | connecté : liste, détail | connecté : créer ; ADMIN : modifier le statut |
| `/users` | ADMIN | ADMIN : créer, changer le rôle, activer, désactiver ; connecté : modifier son compte |

Une règle que j'ai apprise à mes dépens : dans `customerRoutes.js`, `GET /me` doit être déclarée **avant** `GET /:id`. Sinon Express lit « me » comme un identifiant. J'ai laissé un commentaire à cet endroit.

Pourquoi `GET /customer/me` existe : le client n'envoie pas son identifiant, le serveur le retrouve à partir du jeton. Il n'y a donc aucun identifiant à falsifier pour lire la fiche d'un autre, ce qui est plus sûr qu'un `GET /customer/:id` où il faudrait vérifier à chaque appel que l'id demandé est bien le sien. Elle ne remplace pas `GET /auth/me`, qui renvoie le *compte* (identité et rôle) alors que `/customer/me` renvoie la *fiche client* (nom, téléphone, adresses), deux choses séparées depuis la scission `users` / `customer`.

### Conventions

- **Versionnage** : `/api/v1/` dans l'URL, pour pouvoir faire évoluer l'API sans casser le front.
- **Codes HTTP** : 200 et 201 pour le succès, 400 pour une entrée invalide, 401 sans jeton valide, 403 pour un droit manquant, 404 pour une ressource absente, 409 pour un conflit (email déjà pris).
- **Erreurs** : une petite fonction `errorBuilder(message, statusCode)` crée une erreur avec son code. Les services la lancent, le contrôleur l'attrape et répond avec `error.statusCode || 500`.
- **Modules ES** : `"type": "module"` dans `package.json`, donc `import` / `export` partout.

### Le pool de connexions

`config/database.js` crée un pool avec `mysql.createPool` plutôt qu'une connexion unique. Le pool garde plusieurs connexions ouvertes et les réutilise, ce qui évite de rouvrir une connexion à chaque requête. Les paramètres viennent de variables d'environnement lues par `dotenv`.

---

## B. Base de données : scripts SQL, utilisateurs et droits

### Scripts

| Fichier | Rôle |
|---|---|
| `database/schema.sql` | **La structure complète** : la base et ses 14 tables, exportées avec `mysqldump --no-data`. C'est le seul fichier nécessaire pour recréer la base. |
| `database/seed.sql` | **Les données du catalogue** : 20 marques, 37 catégories, 144 produits et leurs caractéristiques. Aucune donnée personnelle. |
| `database/migration_users_customer.sql` | Sépare `users` et `customer` (voir partie 2) |
| `database/migration_default_address.sql` | Ajoute `is_default` aux adresses |
| `database/migration_order_enum_and_number.sql`, `migration_order_number_varchar.sql`, `migration_order_shipping_method.sql` | Statut et paiement des commandes en `ENUM`, numéro de commande `CMD-AAAA-NNNN`, mode de livraison |
| `database/migration_contact_message.sql`, `migration_contact_message_phone.sql` | Table des messages du formulaire de contact, puis ajout du téléphone |
| `coffee_tea_infusion_insert.sql` | Ancien jeu de données, limité aux caractéristiques des cafés et thés. Remplacé par `seed.sql`, qui contient tout le catalogue. |

**Schéma ou migrations ?** `schema.sql` est la base *telle qu'elle est aujourd'hui*, migrations comprises : pour une installation neuve, on ne lance que lui. Les fichiers `migration_*.sql` sont ceux que j'ai lancés un par un sur ma propre base pour la faire évoluer ; je les garde pour l'historique et pour justifier mes choix (partie 2), pas pour les rejouer. Ils suivent tous la même méthode :

1. Un commentaire en tête dit « à lancer **une seule fois** » et, pour la première, rappelle de faire un `mysqldump` avant.
2. Les modifications se font par étapes numérotées, chacune commentée.
3. Une dernière étape de vérification (`DESCRIBE`, ou une requête qui doit renvoyer 0 ligne).

**Création automatique avec Docker.** `docker-compose.yml` monte `schema.sql` et `seed.sql` dans `/docker-entrypoint-initdb.d/` (sous les noms `01-schema.sql` et `02-seed.sql`). Au premier démarrage, MySQL les exécute dans cet ordre : un `docker compose up -d` suffit pour avoir la base et son catalogue. Ça ne se produit qu'une fois, tant que le volume `mysql_data` est vide.

### Requêtes paramétrées

Toutes les valeurs venant de l'extérieur passent par des `?` :

```js
const [rows] = await db.query(FIND_PRODUCT_FULL_INFO_BY_ID, [productId])
```

Le texte SQL contient `WHERE p.product_id = ?` et la valeur est envoyée à part. Un utilisateur qui tape `1; DROP TABLE product` dans l'URL ne fait pas exécuter ce SQL : la chaîne est traitée comme une valeur.

Il y a une exception, les requêtes `PATCH` dont la liste de colonnes change selon ce que le client envoie (`PATCH_PRODUCT(fields)`, `PATCH_CART(fields)`, `PATCH_ORDER(fields)`). Là, les **noms de colonnes** sont insérés dans le texte SQL, et un `?` ne peut pas remplacer un nom de colonne. Pour que ce soit sûr, chaque service filtre d'abord les champs avec une liste blanche :

```js
const allowed_updates = ['quantity']
allowed_updates.forEach((field) => {
    if (changes[field] !== undefined) { ... }
})
```

Un champ qui n'est pas dans la liste est ignoré, donc ne peut jamais arriver dans la requête. Ça protège aussi contre le « mass assignment » : un client ne peut pas envoyer `"role": "ADMIN"` dans un `PATCH` et espérer que ça passe.

### Exemples de requêtes

Les requêtes sont rangées dans `backend/constantes/`, une par constante. En voici trois, choisies parce qu'elles montrent chacune une idée différente. La transaction d'inscription, elle, est présentée juste après.

**1. Lire le catalogue avec des jointures** (`productDBConstantes.js`)

```sql
SELECT p.*, c.category_name, b.brand_name,
       ct.origin, ct.roast, ct.intensity, ct.weight,
       m.technology, m.pressure_power, a.material, a.color
FROM product p
     JOIN category c ON c.category_id = p.category_id
     LEFT JOIN brand b ON b.brand_id = p.brand_id
     LEFT JOIN coffee_tea_infusion ct ON ct.product_id = p.product_id
     LEFT JOIN machines m ON m.product_id = p.product_id
     LEFT JOIN accessories a ON a.product_id = p.product_id
```

[CAPTURE : cette requête exécutée dans l'IDE avec son résultat.]

Un produit a toujours une catégorie, donc `JOIN` suffit. Une marque est facultative, et les caractéristiques n'existent que pour le bon type de produit (le poids n'a pas de sens pour une machine) : avec un `JOIN` simple, ces produits disparaîtraient de la liste. D'où les `LEFT JOIN`, qui gardent tous les produits et laissent `NULL` là où la donnée n'existe pas.

**2. Ajouter au panier sans doublon** (`cartDBConstantes.js`)

```sql
INSERT INTO cart_item(cart_id, product_id, quantity)
VALUES (?, ?, ?)
ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
```

[CAPTURE : la table `cart_item` avant et après deux ajouts du même produit.]

Cette requête s'appuie sur la clé primaire composée (`cart_id`, `product_id`). Si le produit n'est pas encore dans le panier, la ligne est créée. S'il y est déjà, la quantité augmente : avec 2 en panier et 3 ajoutés, on obtient 5. Je n'ai pas besoin d'un `SELECT` préalable pour savoir si la ligne existe, ce qui évite aussi qu'un double clic crée deux lignes.

**3. Lire le panier avec les infos produit** (`cartDBConstantes.js`)

```sql
SELECT ci.quantity, p.product_name, p.price, p.stock, cti.origin, cti.weight
FROM cart_item ci
     JOIN product p ON p.product_id = ci.product_id
     LEFT JOIN coffee_tea_infusion cti ON cti.product_id = ci.product_id
WHERE ci.cart_id = ?
```

[CAPTURE : le résultat pour un panier contenant un café et une machine, avec `origin` et `weight` à `NULL` pour la machine.]

Le `?` reçoit l'identifiant du panier, comme expliqué plus haut. La requête rassemble en une fois ce que la page panier affiche : la quantité vient de `cart_item`, le nom et le prix de `product`, l'origine et le poids de la table de détail.

### Transactions

L'inscription crée deux lignes : un compte (`users`) et une fiche (`customer`). Si la seconde échoue, je ne veux pas d'un compte orphelin. `saveUserWithCustomer` ouvre une transaction :

```js
const connection = await db.getConnection()
try {
    await connection.beginTransaction()
    // INSERT users, puis INSERT ou rattachement customer
    await connection.commit()
} catch (error) {
    await connection.rollback()
    throw error
} finally {
    connection.release()
}
```

Il y a un cas particulier que j'ai prévu : si une fiche « invité » existe déjà avec le même email, elle est rattachée au nouveau compte au lieu d'en créer une deuxième. Si cette fiche est déjà liée à un autre compte, l'inscription est refusée avec un 409.

### Passer la commande : `POST /order/:customer_id`

C'est l'opération la plus délicate du site, parce qu'elle touche quatre tables en même temps (`order`, `order_item`, `product`, `cart_item`) et qu'elle engage de l'argent. J'ai appliqué un principe : **le navigateur propose, le serveur décide**.

**Ce que le client envoie, et seulement cela** : l'adresse de livraison, l'adresse de facturation, le mode de livraison (`standard` ou `express`) et le moyen de paiement (`card`, `paypal` ou `transfer`). Il n'envoie ni articles, ni prix, ni frais de port, ni total, ni statut. Un client qui ajouterait `"order_total_price": 0` dans sa requête serait simplement ignoré.

**Ce que le serveur recalcule** (`createNewOrder`, dans `orderService.js`) :

1. il retrouve le panier du client et ses articles en base ; un panier vide renvoie 400 ;
2. il calcule le sous-total avec les prix de la base (`quantité × prix`, arrondi au centime) ;
3. il détermine les frais de port :

| Mode | Frais |
|---|---|
| Standard | 4,90 €, **offerts dès 35 € d'achats** |
| Express | 8,90 €, toujours payant, même au-dessus de 35 € |

4. il ajoute les frais au sous-total pour obtenir le total, et fixe le statut à `pending`.

Le seuil et les tarifs sont écrits à deux endroits : dans `orderService.js` (qui fait foi) et dans `frontend/src/helper/shipping.js` (pour afficher le montant avant validation). Le commentaire du fichier front le rappelle : le calcul du navigateur n'est qu'un affichage, le total enregistré est toujours celui du serveur.

**La transaction** (`createOrderWithItems`, dans `orderModel.js`). Tout ou rien :

| Étape | Action | Si ça échoue |
|---|---|---|
| a | vérifier que les deux adresses appartiennent bien au client | 400 `Address not valid` |
| b | insérer la commande avec un numéro provisoire unique | |
| c | remplacer par le vrai numéro `CMD-<année>-<id sur 4 chiffres>` (ex. `CMD-2026-0012`) | |
| d | pour chaque article : diminuer le stock, puis insérer une ligne `order_item` avec la quantité et le **prix unitaire du moment** | 400 `Not enough stock for …` |
| e | vider le panier | |

Si une étape échoue, `rollback()` annule tout : pas de commande sans lignes, pas de stock décrémenté pour rien, pas de panier vidé sans commande. Deux détails :

- *Le stock est protégé par la requête elle-même.* Le `UPDATE product SET stock = stock - ? … WHERE product_id = ? AND stock >= ?` ne modifie aucune ligne si le stock est insuffisant. Le serveur le détecte (`affectedRows === 0`) et annule. Deux clients qui commandent le dernier paquet en même temps ne peuvent donc pas tous les deux l'obtenir, sans que j'aie besoin de verrou explicite.
- *Le numéro de commande est calculé par le backend, sans trigger* (commit `37374e9`). Il faut l'identifiant de la commande pour fabriquer le numéro, donc on insère d'abord avec un numéro provisoire aléatoire (la colonne est `UNIQUE`), puis on le remplace dans la même transaction.

**Qui a le droit de commander.** Le contrôleur compare `req.user.customer_id` à l'identifiant de l'URL : un client ne peut commander que pour lui-même (403 sinon), l'admin peut tout faire. L'identité vient du jeton, pas du corps de la requête.

**Le paiement est fictif.** Le site enregistre le moyen de paiement choisi, mais n'appelle aucun prestataire et ne reçoit aucun numéro de carte. La commande naît en `pending` ; c'est l'administratrice qui la passe à `paid`, `shipped` puis `delivered` depuis son espace. Brancher un prestataire certifié (Stripe) est dans mes perspectives. Ne jamais manipuler soi-même un numéro de carte est précisément ce qui évite d'entrer dans le périmètre PCI-DSS.

**Annulation.** Passer une commande à `cancelled` (route admin `PATCH /order/:id`) remet les articles en stock dans la même transaction, pour que l'annulation ne fasse pas « disparaître » des produits.

### Utilisateurs MySQL et droits

Avec Docker, l'image `mysql:8.4` crée deux comptes au premier démarrage à partir de variables d'environnement :

| Compte | Variable | Droits |
|---|---|---|
| `root` | `MYSQL_ROOT_PASSWORD` | tous les droits sur le serveur |
| utilisateur applicatif | `MYSQL_USER` / `MYSQL_PASSWORD` | tous les droits **sur la base `MYSQL_DATABASE` uniquement** |

L'application se connecte avec le compte applicatif, jamais avec `root`. Si quelqu'un vole ses identifiants, il peut lire et modifier cette base mais pas créer d'autres bases ni gérer les comptes.

Pour ne plus administrer la base avec `root`, et pour que le site n'utilise pas mon propre compte, j'ai séparé deux usages : `admin`, réservé à mon usage (WebStorm, MySQL Workbench), et `coffee_app`, utilisé par le backend avec seulement `SELECT, INSERT, UPDATE, DELETE` :

```sql
-- compte du backend : lecture et écriture des données uniquement
CREATE USER 'coffee_app'@'%' IDENTIFIED BY '...';
GRANT SELECT, INSERT, UPDATE, DELETE ON coffee_site_project.* TO 'coffee_app'@'%';

-- mon compte d'administration : tout sur la base, sauf DROP
GRANT ALL PRIVILEGES ON coffee_site_project.* TO 'admin'@'%';
REVOKE DROP ON coffee_site_project.* FROM 'admin'@'%';
```

| Compte | Usage | Portée |
|---|---|---|
| `root` | opérations exceptionnelles, via `docker exec` | tout le serveur |
| `admin` | administration quotidienne de la base | `coffee_site_project` uniquement, sans `DROP` |
| `coffee_app` (`MYSQL_USER`) | le backend | `coffee_site_project`, `SELECT / INSERT / UPDATE / DELETE` uniquement |

J'ai retiré le droit `DROP` à `admin` pour qu'une fausse manipulation dans WebStorm ne puisse pas supprimer la base ou une table. `admin` garde `CREATE`, `ALTER`, `INDEX` et les droits sur les données, ce qui suffit pour faire évoluer le schéma. Dans MySQL, `DROP` couvre à la fois `DROP DATABASE` et `DROP TABLE` : les deux sont donc réservés à `root`. `TRUNCATE`, qui demande aussi ce droit, est remplacé par `DELETE`.

Le compte est créé en `'%'` et non en `'localhost'` : depuis WebStorm ou un autre conteneur, la connexion passe par le réseau Docker et n'est jamais vue comme locale. Chaque compte n'a que les droits dont il a besoin, ce qui limite les dégâts en cas de fuite d'un mot de passe.

Si le backend est compromis (une injection SQL, par exemple), l'attaquant ne peut ni supprimer ni modifier la structure de la base : seules les données sont atteignables.

### Une base NoSQL pour les avis : MongoDB

Le site utilise deux bases. **MySQL** garde tout ce qui est relationnel : comptes, clients, adresses, catalogue, paniers, commandes. **MongoDB** ne contient qu'une chose, les **avis clients** sur les produits. Je n'ai rien déplacé de MySQL vers MongoDB : les deux fonctionnent côte à côte, et le backend choisit la bonne base selon la route.

**Pourquoi MongoDB pour les avis, et pas pour le reste.**

- Un avis est un **document autonome** : une note, un commentaire, un auteur, une date. On le lit et on l'écrit en entier, sans le recomposer à partir de plusieurs tables.
- Le schéma peut évoluer (réponse du vendeur, photos, « avis utile ») sans migration SQL ni `ALTER TABLE`.
- À l'inverse, les commandes, le stock et les paniers ont besoin de **transactions** (voir la section sur la commande) et de **clés étrangères** : une commande ne doit pas pouvoir référencer un produit supprimé, un stock ne doit pas passer sous zéro. MySQL le garantit, MongoDB demande de le reconstruire à la main. Les mettre dans MongoDB aurait été un pas en arrière.
- Un avis ne déclenche aucune opération en cascade. Si un avis est perdu ou incomplet, rien d'autre ne casse, ce qui en fait un bon premier usage d'une base NoSQL.

[À CONFIRMER : ajoute ici tes vraies motivations, par exemple l'exigence du référentiel sur le NoSQL ou ce que tu voulais apprendre. Un avis aurait aussi pu tenir dans une table MySQL ; le jury peut te le faire remarquer, il vaut mieux assumer que le choix est aussi pédagogique.]

**Mise en place avec Docker.** Le fichier `docker-compose.yml` déclare un troisième service, `mongo`, à côté de `mysql` et `backend` :

| Élément | Valeur | Rôle |
|---|---|---|
| Image | `mongo:7` | version officielle de MongoDB |
| Volume | `mongo_data` | les données survivent à la recréation du conteneur |
| Réseau | `project_coffee_site_network` | le même que le backend : il joint la base par le nom `mongo` |
| Variables | `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_DATABASE` | utilisateur créé au premier démarrage, et base `coffee_reviews` |

Le backend reçoit une seule variable, `MONGO_URL`, qui contient tout :

```
mongodb://<utilisateur>:<mot de passe>@mongo:27017/coffee_reviews?authSource=admin
```

Deux détails à connaître :

- **`authSource=admin`** est indispensable : l'utilisateur créé par l'image est enregistré dans la base `admin`, et sans ce paramètre l'authentification échoue même avec le bon mot de passe.
- **L'hôte change selon l'endroit où tourne le backend.** Dans Docker, c'est `mongo` (le nom du service). Quand je lance le backend à la main avec `npm run dev`, c'est `localhost`, car le nom `mongo` n'existe que dans le réseau Docker. Le `.env` de `backend/` utilise donc `localhost`, et le compose utilise `mongo`.

Les trois variables `MONGO_*` sont dans `.env.example` avec des valeurs factices, comme celles de MySQL. Le vrai `.env` n'est pas suivi par Git.

**La connexion : `config/mongo.js`.** Comme `config/database.js` pour MySQL, un seul fichier gère la connexion. Il utilise le pilote officiel `mongodb` et expose deux fonctions :

- `connectMongo()` : se connecte **une seule fois** et garde la base en mémoire. Elle est appelée dans `index.js`, avant `app.listen`.
- `getDb()` : renvoie la base déjà connectée, pour les modèles. Elle lance une erreur claire si on l'appelle avant `connectMongo()`.

Si MongoDB est injoignable au démarrage, le serveur affiche l'erreur et **s'arrête** (`process.exit(1)`), plutôt que de tourner à moitié et de répondre par des erreurs aux visiteurs. Avec `restart: unless-stopped`, Docker le relance, ce qui laisse à MongoDB le temps de démarrer.

**Un avis, concrètement.** MongoDB range les avis dans une collection `reviews`, créée toute seule à la première insertion. Chaque avis est un document :

```json
{
  "_id": "6740f1c2a1b2c3d4e5f60718",
  "productId": 3,
  "userId": 12,
  "username": "johanna",
  "rating": 5,
  "comment": "Très bon café, aromatique.",
  "createdAt": "2026-11-17T17:42:10.000Z"
}
```

`productId` et `userId` sont les identifiants **MySQL** du produit et de l'utilisateur. MongoDB ne vérifie pas qu'ils existent : c'est le service qui le fait avant d'écrire (voir plus bas). Le nom d'utilisateur est recopié dans l'avis (`username`) pour l'afficher sans interroger MySQL à chaque lecture. Si l'utilisateur change de nom plus tard, ses anciens avis gardent l'ancien : c'est le prix de cette duplication.

**Les routes.** Elles suivent le même découpage que le reste de l'API : route, contrôleur, service, modèle.

| Méthode | URL | Accès | Résultat |
|---|---|---|---|
| `GET` | `/api/v1/products/:productId/reviews` | public | liste des avis du produit, du plus récent au plus ancien |
| `POST` | `/api/v1/products/:productId/reviews` | connecté (`authenticate`) | crée l'avis, renvoie 201 |

La route est montée **avant** `productRoutes` dans `app.js`, avec `express.Router({ mergeParams: true })` pour que le routeur des avis puisse lire `:productId`, défini plus haut dans l'URL.

Voici ce qui se passe quand une cliente publie un avis (`POST /products/3/reviews`) :

1. `authenticate` lit le cookie, vérifie le jeton et charge l'utilisatrice depuis MySQL (`req.user`).
2. `postProductReview` (contrôleur) passe l'id du produit, `req.user` et le corps de la requête au service.
3. `createReview` (service) vérifie que le produit **existe dans MySQL**, puis valide la note et le commentaire.
4. Le service cherche s'il existe déjà un avis de cette utilisatrice sur ce produit (`findOne`).
5. `insertReview` (modèle) fait l'`insertOne` dans MongoDB.
6. Le contrôleur répond 201 avec l'avis, sans `userId`.

**Les règles de gestion** sont dans `reviewService.js`, jamais dans le front :

| Règle | Réponse |
|---|---|
| L'identifiant du produit doit être un entier positif | 400 |
| Le produit doit exister dans MySQL | 404 |
| La note doit être un **entier** de 1 à 5 | 400 |
| Le commentaire doit être une chaîne de 3 à 1000 caractères (espaces retirés) | 400 |
| Un seul avis par utilisateur et par produit | 409 |
| Pas de jeton valide | 401 |

**Sécurité.** Une base NoSQL n'a pas d'injection SQL, mais elle a ses propres pièges :

- **Injection d'opérateurs.** Si le serveur passait tel quel `req.body` ou `req.params` à une requête MongoDB, un client pourrait envoyer `{"$gt": ""}` à la place d'une valeur et faire correspondre tous les documents. Je l'évite en vérifiant le **type** de chaque champ : `productId` est converti avec `Number()` et doit être un entier, `rating` doit être un entier, `comment` doit être une chaîne (`typeof`). Un objet est rejeté avant d'atteindre MongoDB.
- **L'auteur vient du jeton, jamais du corps de la requête.** `userId` et `username` sont lus dans `req.user`, déjà chargé depuis MySQL. Un client ne peut pas écrire un avis au nom d'un autre.
- **L'identifiant interne n'est pas public.** Une projection (`{ userId: 0 }`) retire `userId` des avis renvoyés au public, et le service le supprime de la réponse du `POST`. Seuls `username`, la note, le commentaire et la date sont visibles.
- **Pas de XSS.** Les commentaires sont affichés par React, qui échappe le texte : un `<script>` écrit dans un avis s'affiche comme du texte.
- **Lecture publique, écriture connectée.** Même principe que pour les produits : tout le monde peut lire, il faut un compte pour écrire.

**Côté front.** Le composant `ProductReviews` est affiché sous la fiche produit (`ProductDetailPage`). Il charge les avis avec `GET`, calcule la **note moyenne** côté navigateur et affiche la liste. Un visiteur non connecté voit un bouton « Me connecter » qui ouvre la modale de connexion existante. Une personne connectée voit un formulaire (cinq étoiles cliquables, un commentaire). Les erreurs du serveur sont traduites : un 409 devient « Vous avez déjà donné votre avis sur ce produit ». Les étoiles sont de vrais boutons avec une étiquette (`aria-label`) et les erreurs sont annoncées aux lecteurs d'écran (`role="alert"`).

**Ce que j'ai testé.** Avec Postman, après connexion (le cookie est conservé d'une requête à l'autre) :

| Test | Résultat attendu | Obtenu |
|---|---|---|
| `GET /products/3/reviews` sans avis | 200, `[]` | conforme |
| `GET /products/99999/reviews` | 404 | conforme |
| `POST` connectée, note 5 et commentaire valide | 201 | conforme |
| `POST` identique une deuxième fois | 409 | conforme |
| `POST` avec `rating: 9` | 400 | conforme |
| `POST` avec un commentaire d'un caractère | 400 | conforme |

J'ai aussi vérifié à l'écran l'affichage de la liste et l'envoi d'un avis depuis le formulaire. **Je n'ai pas écrit de tests automatisés (Jest, supertest) pour ces routes** : par manque de temps, je les ai laissés de côté. Un test devra remplacer `getDb()` par une fausse base pour ne pas dépendre d'un MongoDB lancé.

**Les limites que je connais.** Je préfère les écrire plutôt que de les laisser découvrir :

| Limite | Conséquence | Correction prévue |
|---|---|---|
| Pas d'index unique sur `(productId, userId)` : la règle « un avis par personne » repose sur un `findOne` suivi d'un `insertOne`, deux opérations séparées | Deux envois simultanés pourraient passer tous les deux et créer un doublon | Créer l'index unique, et laisser MongoDB refuser le doublon |
| Le backend se connecte avec le compte administrateur créé par l'image (`MONGO_USER`, dans la base `admin`) | Contrairement à MySQL, où `coffee_app` n'a que `SELECT / INSERT / UPDATE / DELETE` sur une seule base, une faille donnerait tous les droits sur MongoDB | Créer un utilisateur limité à `coffee_reviews` (rôle `readWrite`) |
| Le port `27017` est publié sur la machine hôte | Utile en développement pour inspecter la base, inutile et risqué en production | Retirer `ports` du service `mongo` en production |
| Un avis ne peut être ni modifié ni supprimé | Une erreur de frappe reste visible, et un avis abusif ne peut pas être retiré | Routes `PATCH` et `DELETE` (propriétaire ou ADMIN) |
| Pas de pagination | La liste d'un produit très commenté deviendrait lourde | `limit` et `skip` sur le `GET` |
| `username` copié dans l'avis, et `userId` conservé après la suppression d'un compte | Les avis d'un compte supprimé resteraient en ligne, avec son nom | Anonymiser ou supprimer les avis dans la route de suppression de compte (RGPD) |
| L'image Docker du backend doit être reconstruite et republiée | L'image `johannastripe/project_coffee_site-backend:latest` publiée avant cette fonctionnalité ne contient pas les avis | `docker build` puis `docker push` avant tout déploiement |

---

## C. Sécurité et protection des données

J'ai écrit les exigences de sécurité avant de coder les routes (15 lignes, S1 à S15 dans `docs/user-stories.md`), puis je les ai comparées à ce que j'avais fait. Voici le bilan, ligne par ligne, avec ce qui est vraiment en place et ce qui ne l'est pas.

### Authentification

**Hachage des mots de passe.** `bcrypt` avec 12 tours de sel (`SALT_ROUNDS = 12`). Le mot de passe n'est jamais stocké ni renvoyé en clair, et l'objet `req.user` reconstruit explicitement chaque champ pour ne pas laisser passer le hash.

**Jeton JWT dans un cookie.** À la connexion, le serveur signe un jeton avec `JWT_SECRET` (durée : `JWT_EXPIRES_IN`, 1 jour par défaut) et le dépose dans un cookie :

```js
res.cookie('token', result.token, {
    httpOnly: true,                                  // illisible depuis JavaScript
    secure: process.env.NODE_ENV === 'production',   // HTTPS uniquement en production
    sameSite: 'strict',                              // pas envoyé depuis un autre site
    maxAge: 24 * 60 * 60 * 1000
})
```

J'ai choisi le cookie plutôt que le `localStorage`, parce qu'un script malveillant injecté dans la page (XSS) peut lire le `localStorage` mais pas un cookie `HttpOnly`. Du côté React, `axios` est configuré avec `withCredentials: true` pour que le navigateur renvoie le cookie. Le front ne manipule jamais le jeton.

**Le jeton ne contient presque rien.** Il porte l'identifiant, l'email et le rôle. À chaque requête, `authenticate` recharge l'utilisateur en base, ce qui permet de refuser un compte désactivé même si son jeton est encore valide. C'est un compromis : une requête SQL de plus par appel, contre la certitude de toujours travailler avec le rôle à jour.

### Autorisation, à deux niveaux

| Niveau | Middleware | Question | Réponse si non |
|---|---|---|---|
| Rôle | `authorizeRole('ADMIN')` | Cet utilisateur a-t-il le bon rôle ? | 403 |
| Propriété | `checkCustomerOwner`, `checkCartOwner` | Cette ressource est-elle bien la sienne ? | 403 |

Le contrôle de rôle ne suffit pas. Sans la vérification de propriété, n'importe quelle cliente connectée pourrait appeler `GET /cart/2` et lire le panier de quelqu'un d'autre. `checkCustomerOwner` compare l'identifiant client du jeton à celui de l'URL ; `checkCartOwner` va chercher le panier du client en base et compare son `cart_id` à celui de l'URL.

L'ordre compte : `authenticate` d'abord (401 si pas connecté), puis le rôle ou la propriété (403 sinon). Un visiteur reçoit donc un 401, une cliente qui sort de son périmètre un 403.

### Limitation de débit, en-têtes, CORS

```js
app.use(helmet())                                   // en-têtes de sécurité HTTP
app.use(limiter)                                    // 100 requêtes par minute et par IP
app.use('/api/v1/auth/login',    authLimiter)       // 5 par minute
app.use('/api/v1/auth/register', authLimiter)       // 5 par minute
```

- **helmet** pose des en-têtes (par exemple `X-Content-Type-Options`, `Strict-Transport-Security`) qui ferment des attaques classiques. Sans configuration, les valeurs par défaut sont déjà utiles.
- **express-rate-limit** protège contre la force brute. La limite générale est large parce qu'une seule page de mon site fait plusieurs requêtes (profil, adresses, panier). La limite stricte ne vise que la connexion et l'inscription.
- **CORS** n'autorise qu'une origine, avec `credentials: true`, indispensable pour que le cookie circule.

### Validation des entrées

Dans `registerUser` : champs obligatoires, longueur du mot de passe (8 à 16 caractères), email non déjà utilisé. Des fonctions de normalisation (`normalizeEmailAddress`, `normalizePhoneNumber`, dans `privateMethods.js`) nettoient et contrôlent les emails et les numéros de téléphone. Le rôle est imposé par le serveur à l'inscription : un visiteur ne peut pas envoyer `"role": "ADMIN"`.

### Protection des données personnelles (RGPD)

Ce qui est en place : minimisation (je ne demande que prénom, nom, email, mot de passe ; téléphone et date de naissance sont facultatifs), mot de passe haché, cookie non lisible par JavaScript.

Ce qui manque : pages de mentions légales et de politique de confidentialité, bandeau de consentement aux cookies, route pour supprimer son compte avec anonymisation des commandes. Ces points sont dans les user stories (V12, C6) et dans mes perspectives.

### Les règles de gestion de l'administration

L'interface d'administration (partie 4) ne fait que montrer les données et envoyer des requêtes : **toutes les règles sont appliquées par le backend**. Un écran caché ou un bouton grisé ne protège de rien, c'est `authorizeRole('ADMIN')` qui décide.

| Règle | Où | Réponse |
|---|---|---|
| Un client ou un visiteur ne peut pas créer, modifier ni supprimer un produit, une catégorie ou une marque | middlewares `authenticate` + `authorizeRole('ADMIN')` | 401 / 403 |
| Un produit déjà présent dans une commande ne peut pas être supprimé : le message conseille de passer son stock à 0 | `productService`, erreur MySQL 1451 (clé étrangère) | 409 |
| Une catégorie qui contient des produits ou des sous-catégories ne peut pas être supprimée | `categoriesService` | 409 |
| Une marque qui a encore des produits ne peut pas être supprimée | `brandService` | 409 |
| Le parent d'une catégorie doit être une catégorie principale ; une catégorie ne peut pas être son propre parent ni devenir sous-catégorie si elle a des enfants | `categoriesService` | 400 |
| Le type d'un produit (café, machine, accessoire) vient de la base, jamais de la requête | `PUT /products/:id` | ignoré |
| Un admin ne peut ni changer son propre rôle, ni désactiver son propre compte (pour ne pas se retrouver sans administrateur) | `userService` | refusé |
| Seul un admin peut corriger l'identifiant et la date d'inscription d'un utilisateur ; un client qui envoie ce champ est ignoré | `patchUser`, liste blanche + `isAdmin` | ignoré |
| Les champs d'un produit sont validés (nom, description, prix ≥ 0, stock entier ≥ 0, URL d'image commençant par `/` ou `http(s)://`) | `productService`, mêmes règles à la création et à la modification | 400 |
| Le statut d'une commande doit appartenir à la liste autorisée ; annuler une commande remet les articles en stock | `orderService` | 400 |

Deux choix que je voulais pouvoir expliquer :

- **Refuser plutôt que supprimer en cascade (409).** Supprimer une marque ou un produit déjà commandé ferait disparaître l'historique des ventes. Le serveur répond 409 avec un message lisible, et l'interface l'affiche tel quel à l'administratrice.
- **Création d'un utilisateur par l'admin.** L'écran génère un mot de passe temporaire de 12 caractères (sans `0`, `O`, `1`, `l`, `I`, pour éviter les erreurs à la dictée) que l'admin transmet à la personne. Côté serveur, il passe par les mêmes contrôles que l'inscription (8 à 16 caractères, email unique, rôle dans une liste blanche), puis il est haché avec bcrypt. Il n'est jamais stocké en clair.

### Ce que j'ai trouvé en me relisant

Je préfère l'écrire ici que laisser un jury le trouver. En relisant mon code avec la liste S1 à S15, voici les écarts :

| Écart | Où | Conséquence | Correction prévue |
|---|---|---|---|
| Pas de contrôle de propriété sur le profil, les adresses, les commandes | routes `/customer/:id…` et `/order/…` : seulement `authenticate` | Une cliente connectée peut lire la fiche ou les commandes d'une autre en changeant l'identifiant (IDOR) | Ajouter `checkCustomerOwner` et vérifier que la commande appartient au client |
| Les erreurs d'authentification renvoient 500 | `authController.js` répond `500` à toute erreur | Une mauvaise connexion devrait donner 401, pas 500 | Utiliser `error.statusCode \|\| 500` comme dans les autres contrôleurs |
| « The email already exists » | `registerUser` | Permet de deviner quels emails ont un compte | Message identique dans tous les cas |
| Mot de passe limité à 16 caractères, sans règle de complexité | `registerUser` | Une limite haute n'a pas de raison d'être et affaiblit | Minimum 12 caractères, limite haute large (64) |
| Rôle créé : `USER`, alors que les user stories parlent de `CUSTOMER` | `authService.js` | Incohérence de vocabulaire | Choisir un mot et le garder partout |
| `console.log(decoded)` dans `authenticate` | `authMiddleware.js` | Le contenu du jeton finit dans les logs | Retirer |
| Origine CORS écrite en dur : `http://localhost:5173` | `app.js` | Le site déployé sur un autre port serait bloqué | Lire `CLIENT_URL` |
| Fichiers `.env` toujours suivis par Git | dépôt | Voir ci-dessous | Retirer du suivi, changer les secrets |

**Le point `.env`.** Le 18 août, j'ai retiré `.env` du suivi Git et ajouté un `.gitignore`. Mais en vérifiant aujourd'hui avec `git ls-files`, trois fichiers `.env` (à la racine, dans `backend/` et dans `frontend/`) sont de nouveau listés comme suivis. Même si le fichier est retiré plus tard, ses anciennes versions restent dans l'historique. Il faut :

1. `git rm --cached .env backend/.env frontend/.env` ;
2. vérifier que `.gitignore` les couvre (il n'y a pas de `.gitignore` à la racine aujourd'hui) ;
3. considérer les secrets comme compromis : en changer le contenu (mot de passe MySQL, `JWT_SECRET`), parce que l'historique Git garde l'ancienne version ;
4. fournir un `.env.example` avec des valeurs factices.

Le dépôt suit aussi les dossiers `node_modules` (plus de 7 000 fichiers). C'est lourd et inutile : même correction, `git rm -r --cached` puis un `.gitignore`.

Ces points sont gênants pour un dossier de sécurité. Ils sont aussi, je crois, ce que j'ai le plus appris : la sécurité, c'est de la vérification répétée, pas une fonctionnalité qu'on coche.
