# 4. Développement du front-end

## A. Architecture

### Les outils

| Brique | Choix | Pourquoi |
|---|---|---|
| Bibliothèque | React 19 | Composants réutilisables, c'est ce qu'on a vu en formation |
| Outil de build | Vite 8 | Démarrage rapide en développement, build optimisé en production |
| Navigation | React Router 7 | Pages sans rechargement, URL propres |
| Appels API | axios | Une instance configurée une fois (`withCredentials`) |
| Icônes | react-icons | Remplace les emojis (l'audit en avait relevé quelques-uns pour l'œil du mot de passe) |
| Qualité | oxlint, plugin React Compiler | Analyse statique rapide, optimisation automatique des rendus |

Pas de bibliothèque de composants (pas de Bootstrap, pas de Tailwind). Tout le CSS est écrit à la main, par fichier, avec des noms de classes dans le style BEM (`product-detail__title`, `cart-drawer__header`). C'était plus long, mais je voulais comprendre ce que je fabriquais.

### Organisation du dossier `src/`

```
src/
├── main.jsx            point d'entrée ; charge les CSS (responsive.css EN DERNIER)
├── App.jsx             routeur + fournisseurs de contexte + éléments communs
├── axios/              instance axios
├── context/            AuthContext, CartContext
├── routes/paths.js     tous les chemins et les catégories au même endroit
├── pages/              Accueil, ProductPage, ProductDetailPage, SearchPage, CheckoutPage, OrderConfirmationPage, MentionsLegales, Cgv
├── components/
│   ├── admin/          AdminLayout, AdminDashboard, AdminOrders, AdminProducts, AdminCategories, AdminBrands, AdminUsers, ConfirmModal
│   ├── auth/           AuthModal, LoginForm, RegisterForm, AdminRoute
│   ├── cart/           CartDrawer
│   ├── home/           Slider, Selection, SelectionClient, History
│   ├── layout/         NavBar, SubMenu, TopBanner, TrustBadges, Footer, ScrollToTop
│   ├── product/        ProductCard, ProductHeader, ProductDetail, ProductFooter
│   └── user/           UserAccount, UserInformation, UserAddresses, UserSecurity, UserPuscharses
├── helper/             useMediaQuery, search.js (moteur de recherche), shipping.js (frais de livraison), fonctions utilitaires
└── style/              un CSS par zone (+ settings.css et responsive.css)
```

Le 18 octobre j'ai rangé les composants en dossiers par domaine (PR #2). Avant, tout était à plat dans `components/` et je perdais du temps à retrouver un fichier.

### Un seul endroit pour les chemins

`routes/paths.js` contient les chemins du site (`CLIENT_PATHS`), la liste des six catégories (`CATEGORIES`) et deux petites fonctions, `productPath(id)` et `subCategoryPath(parent, nom)`. Dans `App.jsx`, les routes de catégories sont générées avec un `CATEGORIES.map(...)`, donc ajouter une catégorie revient à ajouter une ligne dans un tableau.

### Deux contextes React

Je n'ai pas utilisé Redux. Deux contextes suffisent :

| Contexte | Ce qu'il porte |
|---|---|
| `AuthContext` | `user`, `login`, `register`, `logout`, `isAuthenticated`, `isAdmin`, l'état de la modale de connexion |
| `CartContext` | `items`, `cartId`, `addToCart`, `updateQuantity`, `removeItem`, l'état du panneau du panier |

`AuthContext` vérifie au démarrage si l'utilisateur est déjà connecté en appelant `GET /auth/me` dans un `useEffect`. Pourquoi : React oublie son état à chaque rechargement de page, mais le cookie, lui, est toujours là. Sans cet appel, appuyer sur F5 déconnecterait visuellement la cliente. Un booléen `authLoading` évite de la rediriger avant que la réponse arrive.

`CartContext` dépend d'`AuthContext` : il recharge le panier quand `user` change. Il y a un petit détail que j'aime bien : si un visiteur non connecté clique sur « Ajouter au panier », l'article est gardé dans `pendingItem`, le panneau s'ouvre et l'invite à se connecter, puis l'article est ajouté une fois la connexion faite. Le visiteur ne perd pas son geste.

---

## B. Intégration statique : HTML, CSS, responsive, accessibilité, SEO

### HTML sémantique

Chaque composant utilise la balise qui correspond à son rôle : `<aside role="dialog">` pour le panneau du panier, `<header>` dans le panneau, `<figure>` et `<figcaption>` pour la photo du produit, `<button type="button">` pour les actions (jamais un `<div>` cliquable), `<h1>` unique par page (le nom du produit sur la fiche).

### CSS

- Les couleurs de la charte sont déclarées en variables dans `:root` (`--color-primary`, `--color-secondary`, etc.), voir `style.css`.
- Une classe CSS par composant avec un préfixe de bloc, ce qui évite les collisions entre fichiers.
- `settings.css` contient des classes utilitaires (`font-size-14px`, `text-align-center`, `flex-direction-column`). Je les ai créées tôt et je m'en suis beaucoup servie. L'audit les a pointées du doigt : elles figent des valeurs en pixels, hors d'une échelle d'espacement. Je le sais, c'est dans les perspectives.
- `responsive.css` est importé en dernier dans `main.jsx` (le commentaire dit « en dernier : doit surcharger les styles des composants »). Sinon les règles des composants gagneraient à spécificité égale.

### Responsive

Points de rupture utilisés : 1280, 1100, 900 et 600 px (et 480 px pour le panneau du panier). Le point à 900 px est celui qui compte : en dessous, la barre de navigation devient un menu burger et les sous-menus s'ouvrent en accordéon au clic, parce qu'il n'y a pas de survol sur un écran tactile.

Pour que le JavaScript sache dans quel mode on est, j'ai écrit un petit hook, `useMediaQuery`, qui écoute `window.matchMedia` et se met à jour quand la fenêtre change de taille.

La PR #10 et la PR #11 du 24 octobre corrigent ce que l'audit a trouvé en premier :

| Problème | Correction |
|---|---|
| Un `overflow-x: hidden` sur `html` cassait les éléments `sticky` | `overflow-x: clip` |
| Un bloc dépassait de 46 px de l'écran à 375 px et la page scrollait à l'horizontale | Empilement sous 60 rem, retrait des largeurs « bureau » sur téléphone |
| Le bouton « Ajouter au panier » passait sur 3 lignes à 320 px | Libellé et espacement ajustés |
| Sur écran de 1920 px, le texte du hero collait au bord gauche | Conteneur centré, largeur maximale |
| Carrousel inutilisable au doigt | Changement de slide au glissement (PR #14) |

Je testais sept largeurs : 320, 375, 768, 1024, 1280, 1440 et 1920 px.

[CAPTURE : la page d'accueil à 375 px (mobile) et à 1440 px (bureau).]

### Accessibilité

Ce qui est en place :

- Les boutons qui n'ont qu'une icône ont un `aria-label` (« Fermer le panier », « Diminuer la quantité », « Retirer X du panier »).
- La barre de progression de la livraison offerte est une vraie barre (`aria-valuenow`, `aria-valuemax`).
- La quantité sur la fiche produit est annoncée aux lecteurs d'écran (`aria-live="polite"`).
- Les icônes purement décoratives sont masquées (`aria-hidden="true"`).
- Le bouton « afficher le mot de passe » change son libellé selon l'état.
- Les animations respectent `prefers-reduced-motion`.
- Les images de produit ont un `alt` (le nom du produit).

Ce que l'audit a trouvé en plus, avec l'état à ce jour :

| Constat | État |
|---|---|
| Aucun focus visible sur le champ de recherche | à corriger (`:focus-visible`) |
| Certains textes sous les 4,5:1 de contraste (par exemple 2,01:1 sur « Voir tous nos cafés ») | à corriger |
| Texte de 10 px sur des libellés | à corriger (12 px minimum) |
| Pas d'état `:active` sur la modale | à corriger |

### SEO

Le site est une application d'une seule page (SPA) : le HTML initial est presque vide et le contenu est construit par JavaScript. C'est une limite pour le référencement.

Ce qui est fait : une balise `viewport`, des URL lisibles (`/collection-cafe-grain`, `/produit/27`), des titres de pages structurés (`h1`, `h2`), des `alt` sur les images. Dans `index.html`, j'ai remplacé le `<title>` par défaut de Vite (« frontend ») par un titre qui nomme la boutique et ce qu'elle vend, ajouté une `<meta name="description">` d'environ 150 caractères (la longueur que Google affiche en entier) et passé `lang="en"` à `lang="fr"`, pour que les lecteurs d'écran prononcent le texte en français.

Ce qui manque : le titre et la description sont les mêmes sur toutes les pages, alors qu'une fiche produit devrait avoir les siens (par exemple avec `react-helmet-async`). Il faudrait aussi un `sitemap.xml`, et réfléchir à un rendu côté serveur si le référencement devient un vrai enjeu.

---

## C. Partie dynamique : React, filtres, modales, appels API

### Les appels API

L'instance axios est créée une fois :

```js
const api = axios.create({
    baseURL: "http://localhost:8800/api/v1",
    withCredentials: true,
})
```

Chaque composant importe `api` et appelle `api.get('/products')`, `api.post(...)`. L'adresse du serveur est écrite en dur ici. C'est un défaut : pour un déploiement autre qu'en local, il faut la lire depuis une variable d'environnement (`import.meta.env.VITE_API_URL` avec Vite). Le fichier garde d'ailleurs un commentaire à moitié effacé, `process.env.REACT_APP_API_URL ||`, preuve que j'ai essayé et que ça ne marchait pas, parce que `process.env` est une convention de Create React App et que Vite utilise `import.meta.env`.

### Les filtres de la page catégorie

La page `ProductPage` charge les produits (`GET /products`), garde ceux de la catégorie courante, puis applique **deux filtres cumulables** :

1. **La sous-catégorie**, en haut (« café en grain grand cru », « café en grain biologique »…). Elle vit dans l'URL : `?categorie=café en grain biologique`.
2. **Une caractéristique**, en dessous, qui change selon la catégorie : torréfaction pour le café en grain, mouture pour le café moulu, technologie pour les machines, usage pour les accessoires.

Les deux configurations sont des objets (`FILTERED_CATEGORY` et `FILTERS`) indexés par identifiant de catégorie. Ajouter un filtre ne demande pas de toucher à la logique.

Le choix qui me plaît le plus : mettre la sous-catégorie dans l'URL (via `useSearchParams`) plutôt que dans un `useState`. Le menu de la barre de navigation peut alors ouvrir directement la bonne page déjà filtrée, le bouton « retour » du navigateur fonctionne, et on peut partager le lien. La contrepartie : j'ai dû faire attention à ce que le défilement automatique vers les filtres n'ait lieu qu'à l'arrivée sur la page, sinon chaque clic sur un filtre faisait remonter ou descendre la page.

Pendant le chargement, la page affiche huit cartes grises (« squelettes ») au lieu d'un écran vide, puis les vraies cartes apparaissent en fondu. Le compteur « N produit(s) » apparaît sur la dernière barre de filtres.

Une limite assumée : le filtrage se fait dans le navigateur, sur la liste complète des produits. Avec une centaine de produits c'est invisible. Avec des milliers il faudrait filtrer côté serveur, avec les paramètres dans la requête SQL (c'est la story V3).

### Les modales

Trois éléments flottants : la modale de connexion et d'inscription (`AuthModal`), l'espace client (`UserAccount`) et le panneau du panier (`CartDrawer`).

Le principe est le même pour les trois :

- L'état « ouvert ou fermé » est dans un contexte (`isAuthModalOpen`, `isCartOpen`) pour que n'importe quel composant puisse l'ouvrir. L'icône utilisateur de la barre, le bouton « Ajouter au panier » d'un visiteur ou le lien du panneau appellent la même fonction.
- Un clic sur le fond sombre ferme la fenêtre ; un `stopPropagation` sur la fenêtre empêche qu'un clic à l'intérieur remonte jusqu'au fond.
- `role="dialog"` et `aria-label` sur le conteneur.

### Le panier côté interface

`CartDrawer` calcule le nombre d'articles, le sous-total et la progression vers la livraison offerte **à chaque rendu**, à partir de la liste `items`. Pas de `useState` pour ça : une donnée qu'on peut calculer ne doit pas être stockée, sinon elle risque d'être désynchronisée. Un détail trouvé en route : MySQL renvoie le prix en texte, d'où le `Number(item.price)` avant de multiplier.

Chaque action (ajout, quantité, suppression) envoie une requête, puis **recharge le panier** depuis le serveur plutôt que de modifier l'état local à la main. C'est un aller-retour de plus, mais l'affichage reflète toujours la base. En cas d'erreur, l'état n'est pas touché : le panier affiché reste celui de la base.

Le bouton « − » est désactivé à la quantité 1 et le bouton « + » à la quantité maximale (le stock), ce qui évite d'envoyer des requêtes inutiles.

### Le carrousel de l'accueil

`Slider.jsx` : changement de slide par flèches, par points et, depuis la PR #14, au glissement du doigt sur mobile. Les flèches ont un `aria-label`. C'est le composant sur lequel j'ai le plus bataillé avec la gestion des événements tactiles.

### La recherche de produits

Une barre de recherche est présente dans la `NavBar` sur toutes les pages. Elle propose des **suggestions pendant la frappe** et mène, à la validation, à une **page de résultats** (`/recherche?q=…`). C'est la story V4.

**Où se fait la recherche : dans le navigateur.** Le catalogue est petit (quelques dizaines de produits) et `GET /products` le renvoie déjà en entier. La `NavBar` le charge une fois au démarrage, `SearchPage` aussi, puis le filtrage se fait localement. Pas de nouvelle route, pas d'aller-retour réseau à chaque lettre, et les suggestions apparaissent instantanément. Si la requête échoue, la barre ne montre simplement pas de suggestions (un bonus qui disparaît, pas une erreur à afficher) et la page de résultats affiche « Impossible de charger les produits ».

**Le moteur : `helper/search.js`.** Une seule fonction, `searchProducts(products, query)`, partagée par la barre et la page, pour que les deux donnent toujours le même résultat.

1. *Normalisation* : minuscules et suppression des accents (`normalize('NFD')` puis retrait des signes diacritiques). « The », « Thé » et « thé » se trouvent mutuellement.
2. *Découpage en mots* (`tokenize`) : la saisie et chaque champ du produit sont découpés sans ponctuation. « Café en grain, bio » devient `cafe`, `en`, `grain`, `bio`.
3. *Correspondance par début de mot* : un mot saisi doit **commencer** un mot du produit. « the » trouve « Thé vert » mais plus « Éthiopie », où les lettres « th » sont au milieu d'un mot. C'est ce qui évite des résultats absurdes avec les saisies courtes.
4. *Tous les mots doivent être trouvés* : « café brésil » ne renvoie que les produits qui ont à la fois un mot en « café » et un mot en « brésil ». Un seul mot introuvable écarte le produit.
5. *Tri par pertinence* : chaque champ a un poids, et on garde le meilleur poids de chaque mot, puis on additionne.

| Champ | Poids |
|---|---|
| Nom du produit, catégorie | 3 |
| Marque | 2 |
| Origine, description | 1 |

Un produit dont le nom contient le mot passe donc avant celui qui ne le mentionne que dans sa description. Le tri est stable : à score égal, l'ordre de la base est conservé.

**Les suggestions (`NavBar`).**
- Rien n'est proposé avant **2 lettres** : une seule lettre renverrait presque tout le catalogue.
- Chaque suggestion montre la miniature, l'origine, le nom, la catégorie, la torréfaction et le prix, et mène directement à la fiche produit.
- Au-delà de 5 lignes, la liste défile (réglage CSS) au lieu de s'allonger.
- La liste se ferme au clic en dehors, à la touche Échap et au clic sur une suggestion. Le clic extérieur écoute `mousedown` et pas `onBlur` : le `blur` arrive avant le `click` et fermerait la liste avant que le lien ne reçoive le clic. L'écouteur est retiré au démontage (`removeEventListener` dans le retour du `useEffect`).
- Le formulaire porte `role="search"`, ce qui le signale aux lecteurs d'écran comme une zone de recherche.

**La page de résultats (`SearchPage`).** Elle lit la saisie dans l'URL avec `useSearchParams` : une recherche peut donc être rechargée, partagée ou retrouvée avec le bouton « précédent ». Elle affiche « Résultats pour « … » », le nombre de produits, la grille de cartes `ProductCard` réutilisée de la page catégorie, un squelette pendant le chargement (`aria-busy`) et « Aucun produit ne correspond à votre recherche. » quand la liste est vide. À la validation, le champ de la barre est vidé et le menu mobile refermé.

**Sécurité.** La saisie n'est jamais envoyée à la base : il n'y a donc **aucune requête SQL construite à partir de la recherche**, et le risque d'injection SQL est nul sur cette fonctionnalité. Côté affichage, React échappe le texte inséré dans le JSX, y compris la saisie recopiée dans le titre « Résultats pour … » : une saisie comme `<script>` s'affiche comme du texte. Dans l'URL, la saisie passe par `encodeURIComponent`.

**Limites assumées.** Le filtrage côté navigateur tient tant que le catalogue reste petit. Avec plusieurs milliers de produits, il faudrait une route `GET /products?search=` avec une requête paramétrée (`LIKE ?`) et une pagination côté serveur. Je n'ai pas de tolérance aux fautes de frappe (« cafe » trouve « café », mais « cffé » ne trouve rien).

[CAPTURE : la barre avec ses suggestions pour « the », puis la page de résultats pour « café brésil ».]

### La page Commande (`CheckoutPage`)

Depuis le panneau du panier, le bouton « Passer la commande » mène à `/commande`. La page reprend les maquettes : un parcours **en deux étapes** avec un fil d'Ariane (01 Livraison, 02 Paiement) et, à droite, un récapitulatif qui reste visible pendant tout le parcours.

**Étape 1, Livraison.**
- *Adresse de livraison* : la liste des adresses du client, avec l'adresse par défaut présélectionnée. Un bouton « Modifier mes adresses » ouvre l'espace compte sans quitter la commande ; au retour, la liste est rechargée et le choix déjà fait est conservé s'il existe encore.
- *Mode de livraison* : deux lignes à choisir, avec leur délai et leur prix.

| Mode | Délai affiché | Prix |
|---|---|---|
| Livraison standard | Colissimo, 2 à 4 jours ouvrés | 4,90 €, « Offerte » dès 35 € |
| Livraison express | Chronopost, 1 à 2 jours ouvrés | 8,90 €, jamais offerte |

- Le bouton « Continuer vers le paiement » reste désactivé tant qu'aucune adresse n'est choisie.

**Étape 2, Paiement.**
- *Adresse de facturation* : une case « identique à l'adresse de livraison », cochée par défaut ; en la décochant, on choisit une autre adresse.
- *Moyen de paiement* : carte bancaire, PayPal ou virement (« commande expédiée à réception du virement »).
- Le bouton « Valider la commande » envoie la commande. Pendant l'appel il est désactivé (`isSubmitting`) pour éviter un double clic qui créerait deux commandes. En cas d'erreur (stock insuffisant, adresse invalide), le message du serveur s'affiche sous le bouton et le client peut corriger.

**Le récapitulatif** liste les articles (miniature, quantité, prix de la ligne), le sous-total, la livraison, le total « TVA incluse », et rappelle que *le paiement est fictif : aucun paiement réel n'est effectué*. Le total se met à jour dès que l'on change de mode de livraison.

**Après la validation.** `navigate` envoie vers `/commande/confirmation` en transmettant la commande dans le `state` de la navigation, **avant** de recharger le panier (`loadCart`). L'ordre compte : un panier vide sur la page Commande déclenche une redirection vers l'accueil, qui masquerait la confirmation. La page affiche « Merci pour votre commande ! » avec le numéro (`CMD-2026-0012`). Si on l'ouvre directement ou après un F5, il n'y a pas de commande en mémoire et la page redirige.

**Les gardes.** Visiteur non connecté ou panier vide : redirection vers l'accueil (après `authLoading` et `cartLoading`, pour ne pas rediriger trop tôt). Tous les `useState` sont déclarés avant ces `return`, sinon React refuse un nombre de hooks variable.

**Ce que le navigateur envoie.** Seulement `shipping_address_id`, `billing_address_id`, `shipping_method` et `payment_method`. Le montant affiché est calculé par `helper/shipping.js` avec les mêmes règles que le serveur, mais le total enregistré est celui que le backend recalcule (partie 3). Si les deux divergeaient un jour, c'est le serveur qui ferait foi.

**Un composant pour trois listes.** Une fonction `renderRow` affiche une ligne cliquable avec bouton radio. Elle sert aux adresses, au mode de livraison et au moyen de paiement : les trois ont le même rendu et la même accessibilité, sans copier-coller.

[CAPTURE : l'étape 1 avec le choix du mode de livraison, l'étape 2 avec le moyen de paiement, la page de confirmation avec le numéro de commande.]

### L'espace d'administration

L'administratrice dispose d'un espace sous `/admin`, avec un menu latéral fixe (Tableau de bord, Produits, Catégories, Marques, Commandes, Utilisateurs). Ses chemins sont dans `CLIENT_PATHS` comme les autres.

**Qui peut entrer.** Les routes sont imbriquées dans `App.jsx` : `AdminRoute` (la garde) enveloppe `AdminLayout` (le cadre : menu + `<Outlet/>`), qui enveloppe les six pages. `AdminRoute` lit `isAdmin` dans `AuthContext` et renvoie vers l'accueil si l'utilisateur n'est pas admin. Tant que `GET /auth/me` n'a pas répondu (`authLoading`), elle attend, sinon un admin qui recharge la page serait renvoyé à tort. Ce garde-fou ne sert qu'au confort : un client qui taperait l'URL verrait une page vide, car chaque appel d'API est de toute façon refusé par `authorizeRole('ADMIN')` (partie 3).

**Le tableau de bord** répond à la question « qu'est-ce qui demande mon attention aujourd'hui ? ». Six tuiles de chiffres clés : commandes à expédier, commandes en attente de paiement, chiffre d'affaires du mois (commandes payées, expédiées ou livrées), produits en rupture, stock bas (5 unités ou moins) et nouveaux inscrits sur 30 jours. Dessous, des encarts listent cinq lignes : commandes à expédier, en attente, annulées, produits à réapprovisionner, derniers inscrits. Chaque tuile et chaque « Tout voir » est un lien qui ouvre la page concernée **déjà filtrée** (`?statut=paid`, `?stock=low`, `?inscrits=30`) ; un clic sur une commande ouvre directement son détail (`?commande=<id>`). Les trois listes sont chargées en parallèle avec `Promise.all`, et une liste vide (404) est traitée comme « 0 », pas comme une erreur.

| Écran | Ce que l'administratrice peut faire |
|---|---|
| **Commandes** | rechercher (numéro, nom, email, sans tenir compte des accents ni des majuscules), filtrer par statut, trier, parcourir par pages de 10, ouvrir le détail (articles, adresses, livraison standard ou express), changer le statut ; l'annulation passe par une fenêtre de confirmation et remet les articles en stock |
| **Produits** | liste avec recherche, filtre de catégorie (seulement celles qui contiennent des produits), filtre de stock, tri, pagination ; panneau de création et de modification dont les champs s'adaptent au type (café ou thé, machine, accessoire) ; suppression |
| **Catégories** | catégories principales suivies de leurs sous-catégories ; création, modification, suppression ; le parent proposé est toujours une catégorie principale |
| **Marques** | création, modification, suppression |
| **Utilisateurs** | recherche, tri, pagination, détail ; changer le rôle, activer ou désactiver un compte, corriger l'identifiant et la date d'inscription ; création d'un utilisateur avec un mot de passe temporaire généré |

**Les choix de conception.**

- *Une seule structure pour les cinq écrans.* Liste à gauche ou en haut, panneau de détail qui s'ouvre au clic, message de réussite ou d'erreur au-dessus. Quand un panneau s'ouvre, la page défile jusqu'à lui (commits `91b0bd3` et `ccc166c`) : sur une longue liste, l'utilisatrice ne se demandait plus si son clic avait fonctionné.
- *Filtrer sans appeler l'API.* Chaque liste est chargée une fois, puis la recherche, le filtre, le tri et la pagination sont calculés dans le navigateur avec `filter()` puis `sort()`. Comme `sort()` modifie le tableau qu'on lui donne, il s'applique à la copie renvoyée par `filter()` et jamais à l'état React.
- *Les messages du serveur sont affichés tels quels.* Si le backend répond 409 parce qu'une marque a encore des produits, l'écran montre l'explication au lieu d'un « erreur ». Les règles restent à un seul endroit, le serveur.
- *`ConfirmModal`, une fenêtre de confirmation réutilisable.* Même style que la modale de connexion ; elle reçoit le titre, le message et deux fonctions (`onConfirm`, `onCancel`). Fermable par « Retour », la croix ou un clic sur le fond. Elle protège les actions qu'on ne peut pas défaire facilement, comme annuler une commande.
- *Les statuts de commande sont définis une seule fois* (libellé + classe de couleur) et partagés avec la page « Mes achats » du client : une commande est du même vert ou du même orange des deux côtés.

[CAPTURE : le tableau de bord avec ses six tuiles, la page Commandes avec le détail ouvert, la fenêtre de confirmation d'annulation, la page Produits avec le panneau de modification.]

### Ce qui reste à faire côté interface

Pas de page « Qui sommes-nous » dédiée : le lien du menu fait défiler jusqu'à la section « brûlerie » de l'accueil. Le paiement en ligne est simulé, il n'est pas branché à un prestataire.

[CAPTURE : la page catégorie avec deux filtres actifs, la modale de connexion, le panneau du panier avec la barre de livraison offerte.]
