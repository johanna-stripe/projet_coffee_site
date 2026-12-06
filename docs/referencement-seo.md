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

## À faire à la main (je ne peux pas le faire à ta place)

1. Aller sur https://search.google.com/search-console et ajouter le site (propriété « Préfixe d'URL »).
2. Valider la propriété (balise meta ou fichier HTML fourni par Google, à placer dans `frontend/public/`).
3. Menu « Sitemaps » : envoyer `sitemap.xml`.
4. Menu « Inspection de l'URL » : demander l'indexation de la page d'accueil.
5. Après le déploiement, vérifier que ces adresses s'affichent :
   - `/robots.txt`
   - `/sitemap.xml`
6. Tester un aperçu de partage avec un outil comme https://www.opengraph.xyz.
7. Mesurer avec Lighthouse (outils de Chrome, onglet Lighthouse) : performance, accessibilité, SEO.

## Limites à connaître

- Google exécute le JavaScript, mais plus lentement. Les robots des réseaux sociaux ne le font pas : pour eux, c'est `index.html` qui compte. Un partage de fiche produit affichera donc l'aperçu général du site, pas celui du produit. La vraie solution est le rendu côté serveur (Next.js), hors du périmètre du projet.
- Le référencement demande du temps : comptez plusieurs semaines avant de voir des résultats.
- Les mentions légales et la politique de confidentialité contiennent encore des passages `[...]` à compléter. Ils sont publics et indexés.

## Pour la soutenance (DWWM)

> « J'ai travaillé le référencement naturel d'une application React. Chaque page a un titre et une description uniques grâce à un composant `Seo` (react-helmet-async). J'ai ajouté les balises Open Graph pour le partage, un `robots.txt` qui exclut les pages privées, et un `sitemap.xml` généré par un script à partir de l'API. Les pages privées sont en `noindex`. J'ai ensuite déclaré le site dans Google Search Console. »

Notions à savoir expliquer :
- **SPA et SEO** : pourquoi une seule page HTML pose problème, et comment Helmet change le `<head>`.
- **Canonical** : une seule adresse officielle par page.
- **`robots.txt` ou `noindex`** : le premier empêche l'exploration, le second empêche l'indexation. `robots.txt` n'est pas une protection : l'admin reste protégé par l'authentification.
- **Lien avec l'accessibilité** : `lang="fr"`, titres de page uniques (RGAA 8.6), un seul `<h1>`, textes `alt`.
