# Audit des bases du SEO

Date : 6 décembre 2026. Réalisé avec Claude Code. **Ce n'est pas un audit professionnel** : il vérifie les bases du référencement naturel du site https://le-temps-d-une-tasse.vercel.app. Le détail du travail est dans `referencement-seo.md`.

## Méthode et limites

- **Relecture du code** du frontend (`grep` des `<h1>`, des `<img>` et des routes).
- **Tests en ligne** avec `curl` : `robots.txt`, `sitemap.xml`, fichier de vérification Google, code de réponse d'une adresse inconnue.
- **Build** du frontend (`npm run build`) : réussi.
- **Non fait** : Lighthouse, test des balises dans le navigateur page par page, test des aperçus de partage, mesure de vitesse. Ces points sont dans « À faire ».
- Le sitemap est envoyé à Google, mais l'indexation n'est pas encore mesurée : les résultats viendront dans plusieurs jours.

## Résultat

| Contrôle | État | Détail |
| --- | --- | --- |
| Langue de la page | OK | `lang="fr"` dans `index.html` |
| Titre unique par page | OK | composant `Seo`, titres dans `PageTitle.jsx` et `ProductDetailPage.jsx` |
| Description unique par page | OK | accueil, 6 catégories, pages légales, fiches produit (coupée à 155 caractères) |
| Un seul `<h1>` par page | OK | accueil (caché visuellement), catégories, fiche produit, recherche, pages légales, commande |
| Hiérarchie des titres (accueil) | OK | h1 caché, h2 par section, h3 dans les cartes |
| Textes `alt` | OK | 14 images, toutes avec l'attribut `alt` |
| Images décoratives | OK | `alt=""` voulu : cartes produit (nom dans le texte voisin), diaporama, icônes de confiance, vignettes de l'administration |
| URL canonique | OK | une adresse par page, sans paramètres |
| Balises Open Graph | OK avec limite | par page pour Google, par défaut dans `index.html` pour les réseaux sociaux (voir limites) |
| `robots.txt` | OK | en ligne (code 200), exclut `/admin`, `/commande`, `/recherche` |
| `sitemap.xml` | OK | en ligne (code 200), 155 pages dont 144 produits |
| Vérification Google | OK | fichier en ligne (code 200), propriété validée |
| Pages privées | OK | `noindex` (admin, commande, confirmation, recherche, adresses inconnues) |
| Page 404 | Corrigé | `NotFound.jsx` et route `*`, en `noindex` |
| Pages légales | OK | informations fictives, mention « Site fictif » visible |
| Liens internes | À améliorer | un `<a href>` au lieu de `<Link>` dans les mentions légales : la page se recharge entièrement |

## Problèmes trouvés

| Problème | Gravité | État |
| --- | --- | --- |
| Même titre et même description sur toutes les pages (SPA) | Forte | Corrigé : composant `Seo` |
| Aucun `robots.txt` ni `sitemap.xml` | Forte | Corrigé |
| Adresse inconnue : page vide (« soft 404 ») | Moyenne | Corrigé : page 404 et `noindex` |
| Pages légales avec des `[...]` à compléter, publiques et indexables | Moyenne | Corrigé : informations fictives et mention |
| Code HTTP 200 sur une adresse inconnue | Faible | Non corrigeable avec une SPA sur Vercel : le `noindex` compense |
| Aperçu de partage identique pour toutes les fiches produit | Faible | Non corrigé (voir limites) |

## Limites connues

- **Code 200 sur les adresses inconnues.** Mesuré : `/nimporte-quoi` répond 200, car Vercel renvoie tout vers `index.html` (`vercel.json`). Google lit le `noindex` de la page, donc elle n'est pas gardée.
- **Aperçu de partage des produits.** Les robots de Facebook ou WhatsApp n'exécutent pas le JavaScript : ils lisent seulement `index.html` et affichent l'aperçu général du site. Seul le rendu côté serveur (Next.js) règle ce point, hors du périmètre du projet.
- **`robots.txt` et `noindex` ensemble.** Une page bloquée par `robots.txt` n'est pas explorée : Google ne lit donc pas son `noindex`. Ce n'est pas gênant pour l'administration et la commande, qui sont aussi protégées par l'authentification. `robots.txt` n'est pas une protection.
- **Indexation non garantie.** Google choisit lui-même les pages qu'il retient.

## À faire

1. Lancer **Lighthouse** (Chrome, mobile) sur l'accueil et une fiche produit, noter les scores et garder des captures d'écran.
2. Vérifier le `<head>` d'une fiche produit dans le navigateur (titre, description, canonical, `og:image`).
3. Dans une semaine : menus « Sitemaps » et « Pages » de Search Console, et recherche `site:le-temps-d-une-tasse.vercel.app`.
4. Ajouter des données structurées **JSON-LD** (`Product`, `Organization`) pour afficher prix et notes dans Google.
5. Remplacer le `<a href>` des mentions légales par `<Link>`.
6. Vérifier les régions des hébergeurs (TiDB, Render, Atlas) pour la politique de confidentialité.

## Pour la soutenance (DWWM)

> « J'ai contrôlé les bases du référencement : titres et descriptions uniques, un seul h1 par page, textes alternatifs, `robots.txt`, sitemap, pages privées en `noindex` et page 404. J'ai corrigé les défauts trouvés, puis déclaré le site dans Google Search Console. Je sais que l'aperçu de partage des fiches produit est limité par le fait que le site est une SPA. »

Notions à savoir expliquer :
- **Soft 404** : une page d'erreur qui répond « 200 » au lieu de « 404 ».
- **`noindex` ou `robots.txt`** : le premier empêche l'indexation, le second empêche l'exploration.
- **SPA et SEO** : pourquoi le contenu rendu en JavaScript est plus difficile à lire pour certains robots.
