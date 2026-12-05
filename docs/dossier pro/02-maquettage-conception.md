# 2. Maquettage et conception

## A. Charte graphique

La charte complète est dans `docs/brand-guideline.md` (11 sections). Je la reprends ici dans ses grandes lignes.

### L'idée

Le logo associe une tasse et une horloge : le temps d'une tasse. Tout le site tourne autour de cette idée de pause. D'où quatre principes que j'ai écrits au début et que j'ai essayé de tenir jusqu'au bout :

| Principe | Ce que ça donne concrètement |
|---|---|
| Prendre le temps | De l'espace, peu de texte, un message fort par écran |
| Rester concret | L'origine, l'altitude, le profil aromatique : des faits, jamais de superlatifs |
| Soigner le geste | Des alignements nets, un état visible pour chaque bouton |
| Réchauffer sans bruit | Crème, brun, caramel, un seul accent vert, un mouvement discret |

### Couleurs

| Nom | Valeur | Variable CSS | Rôle |
|---|---|---|---|
| Crème | `#F3EBD9` | `--color-primary` | Fond des pages |
| Brun café | `#331B0A` | `--color-secondary` | Texte, titres, barre de navigation |
| Caramel | `#905B27` | `--color-tertiary` | Boutons principaux, liens, icônes |
| Vert sapin | `#305847` | `--color-quaternary` | Accent, bouton « Commander » |
| Brun très foncé | `#1E0F05` | `--color-fifth` | Pied de page |

Proportions visées : environ 60 % crème, 25 % brun, 10 % caramel, 5 % vert et doré. Le texte courant est toujours brun sur crème, avec un contraste d'au moins 4,5:1.

Les couleurs secondaires (crème clair `#FAF5EA`, doré doux `#D9A566`, beige `#B9A98F`, rouge `#C1121F`) sont utilisées dans le code mais elles ne sont pas encore déclarées en variables CSS. C'est un des écarts que j'ai listés à la fin de la charte.

### Typographie

- **Playfair Display** (serif) pour les titres et le nom de la marque.
- **Lato** (sans-serif) pour le texte courant et les interfaces.

Dans le code, ce n'est pas encore homogène : Playfair Display et Lato sont chargées dans certains fichiers (le panier par exemple), mais `style.css` importe Roboto et définit une pile Lucida Sans pour le `body`. Je l'ai noté dans la section « écarts » de `brand-guideline.md`. Deux familles, c'est le maximum que je voulais. L'audit Hallmark a d'ailleurs repéré que `settings.css` en déclare encore six à un endroit (Lato, Playfair, Arial, Roboto, Montserrat…). C'est du reste de mes essais que je n'ai pas nettoyé.

### Voix

Vouvoiement, phrases courtes, un bouton égale un verbe (« Ajouter au panier », « Commander »). Quelques phrases de référence : « Brûlerie artisanale en Provence. Grains sélectionnés à la source, torréfiés avec soin, livrés dans leur fraîcheur. » et « Livraison offerte dès 35 € d'achat. »

### Ce que j'ai vérifié avec l'audit

Le 24 octobre j'ai fait passer le frontend dans un audit (`docs/audit-hallmark.md`, rapport brut dans `frontend/.hallmark/`). Résultat : 163 échecs, 169 « réflexes » et 13 avertissements sur 47 fichiers et 3 pages. Ça fait beaucoup dit comme ça. En lisant le détail, la plupart viennent de deux causes : les couleurs et les espacements écrits en dur (99 et 139 occurrences) et le responsive. J'ai corrigé le responsive en priorité (branches `fix/responsive`, `fix/responsive-2`), parce que c'était ce qui cassait l'usage. Le reste (variables CSS, grille d'espacement de 4 px) est dans mes perspectives.

[CAPTURE : planche de la charte (logo, palette, typo) exportée de Figma ou du fichier `brand-guideline.md`.]

---

## B. Maquettage

Je suis passée par trois niveaux, comme demandé : wireframes, maquettes, prototype.

### Wireframes

Fichiers : `docs/wireframes.md`, `docs/wireframes.html`, images dans `docs/wireframes/`. Chaque page existe en version bureau et en version mobile (sous 900 px). Pour les produire j'ai écrit un prompt par type de rendu (`Prompt_Figma_Wireframes.md`) pour rester cohérente d'une page à l'autre.

Pages dessinées :

| N° | Page | Route |
|---|---|---|
| 01 | Accueil | `/` |
| 02 | Catégorie (liste de produits + filtres) | `/collection-…` |
| 03 | Fiche produit | `/produit/:id` |
| 04 | Panier (plein et vide) | panneau latéral |
| 05 | Connexion et inscription | modale |
| 06 | Espace client | modale |
| 07 | Sous-menus de la navigation | survol de la barre |

Le document `wireframes.md` commence par un plan du site avec les routes et les composants React associés, ce qui m'a servi de pense-bête au moment de coder.

Choix que j'ai faits dès les wireframes :

- **Le panier est un panneau latéral**, pas une page. Un ajout ouvre le panneau, ce qui confirme l'action sans quitter la fiche produit.
- **La connexion est une modale**, pas une page. Un visiteur qui clique sur « Ajouter au panier » sans être connecté voit le panneau l'inviter à se connecter, et son article est gardé en mémoire pour l'ajouter après la connexion.
- **L'espace client aussi est une modale**, avec ses onglets (informations, adresses, achats, sécurité).

### Maquettes

Fichiers : `docs/mockups/`, 20 images (8 pour le bureau, 12 pour le mobile) et les sources HTML dans `docs/mockups/src/`. Les maquettes appliquent la charte : crème, brun, caramel, Playfair Display pour les titres. Les prompts sont dans `Prompt_Figma_Maquette.md` et `Prompt_Figma_Maquette_Mobile.md`.

[CAPTURE : insère ici 3 maquettes : `desktop-01-accueil.png`, `desktop-03-fiche-produit.png`, `mobile-05-panier.png`.]

### Prototype

[À COMPLÉTER : si tu as un prototype Figma cliquable, mets le lien et dis quel parcours il couvre (par exemple : accueil, catégorie, fiche produit, ajout au panier, connexion). Si tu n'en as pas fait, écris-le : le site déployé sert alors de prototype fonctionnel, et c'est une réponse acceptable.]

### Un écart honnête entre maquette et site

La maquette 07 (sous-menus) a été modifiée dans le dépôt récemment et le fichier `desktop-07-sous-menus.png` n'est plus dans `docs/mockups/` (il reste dans `docs/wireframes/`). Je corrigerai les renvois avant le rendu.

---

## C. Modélisation de la base de données

### Méthode

Je suis partie des user stories pour lister les « choses » dont le site a besoin (utilisateur, client, adresse, produit, catégorie, marque, panier, commande), puis j'ai posé les relations et les cardinalités.

> **Remarque sur la source.** J'ai d'abord créé la base à la main, puis écrit des migrations pour la faire évoluer : le dépôt n'avait donc aucun script de création complet. Je l'ai ajouté plus tard en exportant le schéma réel avec `mysqldump --no-data` : c'est `database/schema.sql`. J'avais d'abord écrit le schéma ci-dessous (MLD, types, contraintes) de mémoire. Je l'ai ensuite relu en le comparant à ce fichier et corrigé là où il se trompait. Les fichiers `migration_*.sql` restent là pour garder l'historique des évolutions.

### MCD (modèle conceptuel)

Règles de gestion principales :

- Un **utilisateur** (compte) a **0 ou 1** fiche client. Une fiche client a **0 ou 1** compte (0 pour un invité).
- Un **client** a **0 ou plusieurs** adresses, dont une seule par défaut.
- Un **client** a **0 ou 1** panier et **0 ou plusieurs** commandes.
- Un **panier** contient **0 ou plusieurs** produits, avec une quantité pour chacun.
- Un **produit** appartient à **exactement 1** catégorie et à **0 ou 1** marque.
- Une **catégorie** peut avoir une catégorie parente (arborescence à un niveau : « Café en grain » est le parent de « café en grain grand cru »).
- Un produit a des caractéristiques propres à son type : café, thé et infusion partagent une table ; les machines et les accessoires ont chacune la leur.

```mermaid
erDiagram
    USERS ||--o| CUSTOMER : "possède"
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : "enregistre"
    CUSTOMER ||--o| CART : "remplit"
    CUSTOMER ||--o{ ORDER : "passe"
    CART ||--o{ CART_ITEM : "contient"
    PRODUCT ||--o{ CART_ITEM : "est dans"
    CATEGORY ||--o{ PRODUCT : "classe"
    CATEGORY ||--o{ CATEGORY : "a pour parent"
    BRAND |o--o{ PRODUCT : "fabrique"
    PRODUCT ||--o| COFFEE_TEA_INFUSION : "détail café/thé"
    PRODUCT ||--o| MACHINES : "détail machine"
    PRODUCT ||--o| ACCESSORIES : "détail accessoire"
    CUSTOMER_ADDRESS ||--o{ ORDER : "livraison et facturation"
```

### MLD et MPD (modèles logique et physique)

**Pourquoi je les regroupe.** Le MLD et le MPD décrivent la même chose, les mêmes tables, les mêmes colonnes et les mêmes clés. Seul le niveau de détail change : le MLD ne dépend d'aucun SGBD, le MPD ajoute les types et les contraintes de MySQL. Sur ce projet, le SGBD est fixé dès le départ (MySQL 8.4, pas de changement prévu) et le schéma est petit : un MPD séparé aurait recopié le MLD en ajoutant seulement une colonne « type ». Les garder ensemble évite deux versions à maintenir à chaque migration, et le lecteur voit la structure et son implémentation au même endroit.

**Côté logique.** Clés primaires indiquées par `PK`, clés étrangères par `FK`.

```
users (PK user_id, username, email [unique], password, role, is_active, created_at, updated_at)

customer (PK customer_id, FK user_id [unique, nullable → users], first_name, last_name,
          customer_email, phone, birth_date)

customer_address (PK address_id, FK customer_id → customer, address_name, is_default,
                  street, city, postcode, country)

category (PK category_id, category_name, FK parent_id [nullable → category])

brand (PK brand_id, brand_name)

product (PK product_id, FK category_id → category, FK brand_id → brand,
         product_name, product_description, product_image_url, price, stock,
         created_at, updated_at)

coffee_tea_infusion (PK/FK product_id → product, origin, roast, grind_type, intensity, weight)

machines (PK/FK product_id → product, technology, pressure_power, grinder, tank_capacity)

accessories (PK/FK product_id → product, usage, material, capacity, color)

cart (PK cart_id, FK customer_id → customer, cart_creation_date)

cart_item (PK/FK cart_id → cart, PK/FK product_id → product, quantity)

order (PK order_id, FK customer_id → customer,
       FK shipping_address_id → customer_address, FK billing_address_id → customer_address,
       order_number, order_date, order_total_price, order_status, payment_method,
       shipping_method, shipping_cost)

order_item (FK order_id → order, FK product_id → product, quantity, unit_price)
```

**Côté physique.** Le SGBD est MySQL : la version 8.4 dans Docker, et la 8.0 sur mon poste de développement (la même structure fonctionne sur les deux). Toutes les tables sont en InnoDB, en `utf8mb4`, ce qui accepte les accents et les emojis. Voici les types et contraintes qui comptent, relevés dans `schema.sql` :

| Table | Colonne | Type réel | Contrainte |
|---|---|---|---|
| users | user_id | INT UNSIGNED | clé primaire, auto-incrément |
| users | username | VARCHAR(100) | non nul |
| users | email | VARCHAR(155) | unique, non nul |
| users | password | VARCHAR(255) | non nul, contient le hash bcrypt |
| users | role | ENUM('USER','ADMIN') | `USER` par défaut |
| users | is_active | TINYINT(1) | 1 par défaut (compte actif) |
| users | created_at, updated_at | TIMESTAMP | remplis par MySQL, `updated_at` se met à jour seul |
| customer | user_id | INT UNSIGNED | unique, nullable (un invité n'a pas de compte), clé étrangère vers users |
| customer | first_name, last_name | VARCHAR(150) | non nul |
| customer | customer_email | VARCHAR(100) | unique, non nul |
| customer | phone | VARCHAR(100) | nullable |
| customer | birth_date | DATE | nullable |
| customer_address | is_default | TINYINT(1) | non nul, 0 par défaut |
| customer_address | street, city, postcode, country | VARCHAR | non nul |
| product | price | DECIMAL(10,2) | non nul |
| product | stock | INT | non nul, 0 par défaut |
| product | brand_id | INT | **non nul** : un produit a toujours une marque |
| product | updated_at | DATETIME | `ON UPDATE CURRENT_TIMESTAMP` |
| coffee_tea_infusion | grind_type | ENUM('expresso','filtre','piston','italienne') | nullable (un thé n'a pas de mouture) |
| coffee_tea_infusion | intensity, weight | DECIMAL(5,2) | nullable |
| machines | grinder | TINYINT(1) | nullable (présence d'un broyeur) |
| cart_item | (product_id, cart_id) | INT, INT | clé primaire composée, `quantity` vaut 1 par défaut |
| order | order_number | VARCHAR(20) | `CMD-AAAA-NNNN` |
| order | order_status | ENUM('pending','paid','shipped','delivered','cancelled') | `pending` par défaut |
| order | payment_method | ENUM('card','paypal','transfer') | non nul |
| order | shipping_method | ENUM('standard','express') | `standard` par défaut |
| order | order_total_price, shipping_cost | DECIMAL(10,2) | non nul |
| order_item | (product_id, order_id) | INT, INT | clé primaire composée, `unit_price` DECIMAL(10,2) |
| contact_message | message | TEXT | non nul |

**Les règles de suppression, choisies une par une.** Les clés étrangères n'ont pas toutes le même comportement, et c'est voulu :

| Clé étrangère | Si on supprime le parent | Pourquoi |
|---|---|---|
| `cart`, `cart_item`, `customer_address` → `customer` ou `cart` | **suppression en cascade** | un panier ou une adresse n'a aucun sens sans son propriétaire |
| `coffee_tea_infusion`, `machines`, `accessories` → `product` | **suppression en cascade** | la ligne de détail suit son produit |
| `cart_item` → `product` | **suppression en cascade** | un produit supprimé disparaît des paniers |
| `order_item` → `order` | **suppression en cascade** | les lignes suivent leur commande |
| `order_item` → `product` | **refusée** | on ne supprime pas un produit déjà vendu (c'est le 409 de l'admin) |
| `order` → `customer` et adresses | **refusée** | on ne supprime pas l'historique des ventes |
| `category.parent_id` → `category` | `parent_id` passe à `NULL` | la sous-catégorie ne disparaît pas avec sa catégorie |
| `product` → `category` et `brand` | **refusée** | d'où les 409 sur la suppression d'une marque ou d'une catégorie |

Ces règles sont aussi une conséquence du RGPD : l'`order` → `customer` sans cascade est ce qui rend l'anonymisation nécessaire à la suppression d'un compte (partie 3).

**Conventions de nommage.** Elles ne sont pas parfaitement uniformes : je décris ce qu'il y a vraiment dans la base, y compris les écarts.

- **Tables** : `snake_case`, **au singulier** pour la plupart (`customer`, `product`, `category`, `brand`, `cart`, `order`, `order_item`). Trois exceptions au pluriel : `users`, `machines` et `accessories`. `order` est un mot réservé de SQL : il faut l'écrire entre accents graves (`` `order` ``) dans toutes les requêtes.
- **Champs** : `snake_case`, au singulier (`first_name`, `created_at`).
- **Clés primaires** : `<table>_id` (`product_id`), sauf dans les tables de détail et les tables de liaison, où la clé primaire est une clé étrangère (`product_id` dans `machines`) ou un couple (`product_id`, `cart_id`). Une clé étrangère porte le même nom que la clé qu'elle référence, sauf quand une table pointe deux fois vers la même (`shipping_address_id` et `billing_address_id` dans `order`) ou vers elle-même (`parent_id` dans `category`).
- **Contraintes** : `fk_<table>_<table liée>` (`fk_order_customer`), ce qui rend les messages d'erreur MySQL lisibles.
- **Booléens** : préfixe `is_` (`is_default`, `is_active`). Exception : `grinder` dans `machines`.
- **Dates**, écart connu : `created_at` / `updated_at` dans `users`, `product` et `contact_message`, mais `order_date` dans `order` et `cart_creation_date` dans `cart`. De même, l'email s'appelle `email` dans `users` mais `customer_email` dans `customer`. Je ne les ai pas renommés : chaque renommage toucherait des requêtes dans tout le back-end, pour un gain qui ne justifie pas le risque à ce stade.

### Recréer la base

Un dépôt cloné doit pouvoir démarrer sans que quelqu'un me demande « comment tu as fait ta base ? ». Deux fichiers dans `database/` le permettent :

| Fichier | Contenu |
|---|---|
| `schema.sql` | la structure : la base `coffee_site_project` et les 14 tables, exportées avec `mysqldump --no-data` |
| `seed.sql` | les données du catalogue : 20 marques, 37 catégories, 144 produits avec leurs 3 tables de détail. Les stocks sont tous fixés à 50. |

Dans `docker-compose.yml`, ces deux fichiers sont montés dans `/docker-entrypoint-initdb.d/` sous les noms `01-schema.sql` et `02-seed.sql`. Au premier démarrage, quand le volume est vide, MySQL les exécute **dans l'ordre alphabétique** : les tables d'abord, les données ensuite. Un simple `docker compose up -d` donne donc une base prête, avec un catalogue complet. J'ai vérifié en repartant d'un volume neuf : les 14 tables sont créées.

Trois choses à savoir :

- **Premier démarrage seulement.** Si le volume `mysql_data` existe déjà, les scripts ne sont pas rejoués. Pour repartir de zéro : `docker compose down -v`, qui efface la base **du conteneur**.
- **Pas de données personnelles dans le dépôt.** `seed.sql` ne contient que le catalogue : ni comptes, ni clients, ni commandes, ni messages. Je les ai volontairement exclus de l'export (`users`, `customer`, `order`, `cart`, `contact_message`, etc.), pour des raisons de RGPD. Un compte administrateur se crée donc à part, après l'installation.
- **Les droits MySQL ne sont pas dans ces fichiers.** Le compte restreint `coffee_app` (partie 3) est décrit dans le dossier, pas rejoué automatiquement.

### Les choix que j'assume

**Séparer `users` et `customer`.** C'est la décision qui m'a coûté le plus. Au départ, j'avais tout mis dans `users` : prénom, nom, téléphone, date de naissance, en plus de l'email et du mot de passe. Ça marche jusqu'au moment où on veut des commandes pour un client qui n'a pas de compte, ou un admin qui n'a pas de fiche client. J'ai donc coupé en deux : `users` pour *qui peut se connecter*, `customer` pour *qui achète et où livrer*. Il a fallu écrire une migration (`database/migration_users_customer.sql`) qui copie les données, renomme `user_email` en `email`, supprime les anciennes colonnes et vérifie qu'aucun compte ne reste sans fiche. J'ai fait une sauvegarde avant de la lancer.

**Un héritage par tables de détail.** Plutôt qu'une seule table `product` avec 20 colonnes dont la moitié vides, les caractéristiques spécifiques sont dans `coffee_tea_infusion`, `machines` et `accessories`, reliées par `product_id`. La lecture du catalogue fait des `LEFT JOIN` vers ces trois tables. Le défaut : la requête est longue et chaque nouveau type de produit demande une nouvelle table.

**`LEFT JOIN` vers la marque.** Dans la base, `brand_id` est `NOT NULL` : un produit a toujours une marque. J'ai pourtant gardé un `LEFT JOIN` dans les requêtes, par prudence : avec un `JOIN` simple, un produit dont la marque manquerait un jour disparaîtrait silencieusement de la liste. J'ai mis un commentaire dans le code pour ne pas me refaire piéger. Je l'avais d'abord pensée facultative, c'est le schéma exporté qui m'a corrigée.

**Clé composée sur `cart_item`.** Le couple (panier, produit) est unique. Ça permet d'écrire `INSERT … ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)` : si le produit est déjà dans le panier, sa quantité augmente au lieu de créer une deuxième ligne.

**Adresse par défaut.** Une colonne `is_default` ajoutée par une seconde migration (`database/migration_default_address.sql`). La migration promeut la plus ancienne adresse de chaque client en adresse par défaut, puis une requête de vérification contrôle qu'il y en a bien une seule par client.

### Les lignes de commande

Une table `order_item` (`order_id`, `product_id`, `quantity`, `unit_price`) garde ce qui a été acheté. Le point important est `unit_price` : le prix du produit **au moment de l'achat** est copié dans la ligne. Si le prix change dans le catalogue le mois suivant, l'historique et le montant d'une commande passée ne bougent pas. La table `order` porte aussi `shipping_method` (`standard` ou `express`) et `shipping_cost`, et deux colonnes sont des `ENUM` (`order_status`, `payment_method`) pour que la base refuse toute autre valeur. Ces évolutions ont leurs migrations : `migration_order_enum_and_number.sql`, `migration_order_number_varchar.sql` et `migration_order_shipping_method.sql`.

Conséquence assumée : un produit présent dans une commande ne peut plus être supprimé (clé étrangère). L'administratrice le met en rupture de stock à la place.

[CAPTURE : le MCD dessiné proprement (Looping, Mocodo ou draw.io) et le diagramme du MLD généré par l'IDE.]
