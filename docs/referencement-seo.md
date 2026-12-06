# Référencement (SEO) : Le temps d'une tasse

Site : https://le-temps-d-une-tasse.vercel.app

## L'idée en deux phrases

Le site est une SPA (une seule page HTML, React change l'affichage). Sans réglage, Google voit les mêmes titre et description partout.
J'ai donc donné à **chaque page ses propres balises**, et j'ai ajouté les fichiers qui guident les moteurs de recherche.

## Ce qui a été fait

| Élément | Fichier | Rôle |
| --- | --- | --- |
| Composant `Seo` | `frontend/src/components/layout/Seo.jsx` | Écrit dans le `<head>` : `title`, `description`, lien canonique, Open Graph, `noindex` |
| Titres et descriptions des pages | `frontend/src/components/layout/PageTitle.jsx` | Un tableau avec le titre, la description et l'indexation de chaque page |
| Fiche produit | `frontend/src/pages/ProductDetailPage.jsx` | Titre, description et image du produit chargé |
| Balises par défaut | `frontend/index.html` | Open Graph statique pour les robots qui n'exécutent pas le JavaScript |
| `robots.txt` | `frontend/public/robots.txt` | Pages à ne pas explorer + adresse du sitemap |
| `sitemap.xml` | `frontend/public/sitemap.xml` | Liste des 155 pages (11 fixes + 144 produits) |
| Générateur du sitemap | `frontend/scripts/generate-sitemap.mjs` | Lit les produits dans l'API et réécrit le sitemap |
| Bibliothèque | `react-helmet-async` (`main.jsx`) | Permet à chaque page de modifier le `<head>` |
| Vérification Google | `frontend/public/google9128f63d6af836a2.html` | Prouve à Google que le site est à moi (à ne pas supprimer) |
| Pages légales | `MentionsLegales.jsx`, `Cgv.jsx`, `PrivacyPolicy.jsx` | Hébergeurs cités, informations fictives et mention « site fictif » |

## Les balises, une par une

- **`<title>`** : le titre de l'onglet et du résultat Google. Unique par page.
- **`meta description`** : le texte sous le titre dans Google (155 caractères maximum, la fiche produit coupe proprement).
- **`link rel="canonical"`** : « l'adresse officielle de cette page ». Évite les doublons (`?q=...`, `?categorie=...`).
- **Open Graph (`og:title`, `og:description`, `og:image`, `og:url`)** : l'aperçu quand on partage un lien sur WhatsApp, Facebook, LinkedIn.
- **`meta robots noindex`** : « ne pas mettre cette page dans Google ». Utilisé pour l'admin, la commande, la confirmation, la recherche et les pages inconnues.

## Qui est indexé ou non

- **Indexées** : accueil, 6 catégories, 144 fiches produit, mentions légales, CGV, confidentialité, accessibilité.
- **Non indexées** : `/admin/*`, `/commande*`, `/recherche`, les adresses inconnues.

## Mettre à jour le sitemap

Quand des produits sont ajoutés, dans `frontend/` :

```bash
npm run sitemap
```

Puis commiter `public/sitemap.xml` et redéployer.

## Google Search Console

Fait :
1. Propriété ajoutée (« Préfixe d'URL ») et validée avec le fichier HTML de vérification.
2. Sitemap `sitemap.xml` envoyé : « Sitemap submitted successfully ».
3. Demande d'indexation de l'accueil : refusée le jour même (quota quotidien dépassé). Elle n'est pas nécessaire, le sitemap suffit.

À faire :
1. Dans une semaine : menu « Sitemaps » (statut « Réussite ») et menu « Pages » (pages indexées et exclues).
2. Rechercher `site:le-temps-d-une-tasse.vercel.app` dans Google pour voir ce qui est indexé.
3. Tester un aperçu de partage avec https://www.opengraph.xyz.
4. Mesurer avec Lighthouse (outils de Chrome, onglet Lighthouse) : performance, accessibilité, bonnes pratiques, SEO. Garder une capture d'écran.

## Pages légales : informations fictives

Les pages légales étaient publiques avec des `[...]` à compléter. Le site est un projet de formation : j'ai mis des informations **inventées mais réalistes**, avec une mention visible « Site fictif réalisé dans le cadre d'une formation » en haut de chaque page.

- Société : Le Temps d'une tasse SAS, 12 rue des Torréfacteurs, 13100 Aix-en-Provence (adresse inventée).
- SIRET, RCS et TVA : numéros en `000…`, pour ne pas reprendre ceux d'une vraie entreprise.
- Livraison dans les CGV : mêmes règles que le code (`helper/shipping.js`) : 4,90 € offerts dès 35 €, express 8,90 €, Colissimo et Chronopost.
- Paiement : indiqué comme simulé, aucune donnée bancaire conservée.
- Hébergeurs cités : Vercel, Render, TiDB Cloud (PingCAP) et MongoDB Atlas, avec une section sur les transferts hors Union européenne.

À vérifier : les régions choisies chez chaque hébergeur (TiDB prévu à Francfort, Render et Atlas non notés).

## Audit des bases du SEO

Le détail est dans `audit-seo.md` : contrôles, problèmes trouvés, limites et suite à donner.

## Limites à connaître

- Google exécute le JavaScript, mais plus lentement. Les robots des réseaux sociaux ne le font pas : pour eux, c'est `index.html` qui compte. Un partage de fiche produit affichera donc l'aperçu général du site, pas celui du produit. La vraie solution est le rendu côté serveur (Next.js), hors du périmètre du projet.
- Le référencement demande du temps : comptez plusieurs semaines avant de voir des résultats.
- Les informations des pages légales sont fictives : la mention « Site fictif » les signale.
- Même avec un sitemap, Google choisit lui-même ce qu'il indexe : toutes les pages ne seront pas forcément retenues.

## Pour la soutenance (DWWM)

> « J'ai travaillé le référencement naturel d'une application React. Chaque page a un titre et une description uniques grâce à un composant `Seo` (react-helmet-async). J'ai ajouté les balises Open Graph pour le partage, un `robots.txt` qui exclut les pages privées, et un `sitemap.xml` généré par un script à partir de l'API. Les pages privées sont en `noindex`. J'ai ensuite déclaré le site dans Google Search Console. »

Notions à savoir expliquer :
- **SPA et SEO** : pourquoi une seule page HTML pose problème, et comment Helmet change le `<head>`.
- **Canonical** : une seule adresse officielle par page.
- **`robots.txt` ou `noindex`** : le premier empêche l'exploration, le second empêche l'indexation. `robots.txt` n'est pas une protection : l'admin reste protégé par l'authentification.
- **Lien avec l'accessibilité** : `lang="fr"`, titres de page uniques (RGAA 8.6), un seul `<h1>`, textes `alt`.
