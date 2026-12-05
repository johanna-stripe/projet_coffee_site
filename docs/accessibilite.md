# Accessibilité (RGAA)

État au 5 décembre 2026. Le site n'est **pas déclaré conforme** : l'audit complet des 106 critères n'a pas été fait.

## Ce qui a été mis en place

| Sujet | Correction | Fichiers principaux |
| --- | --- | --- |
| Navigation | lien « Aller au contenu », zones `header`, `nav`, `main` | `App.jsx`, `NavBar.jsx` |
| Changement de page | titre d'onglet propre, focus replacé sur le contenu | `PageTitle.jsx`, `ScrollToTop.jsx` |
| Clavier | menu, icônes, menu du compte et lignes des tableaux en vrais boutons | `NavBar.jsx`, `UserAccount.jsx`, `Admin*.jsx` |
| Fenêtres | focus à l'entrée, Tab retenu, Échap, retour du focus | `helper/useDialog.js` |
| Focus visible | même cadre partout | `style/accessibility.css` |
| Carrousel | bouton pause, arrêt au survol et au focus, diapositives cachées non lues | `Slider.jsx` |
| Titres | un `h1` par page, niveaux ordonnés | composants et pages |
| Images | `alt` vide pour le décoratif | composants |
| Formulaires | libellés reliés, `autocomplete`, erreurs annoncées | `Contact.jsx`, connexion, compte |
| Contrastes | textes et contours renforcés | feuilles `style/` |
| Champs de formulaire | un seul trait en bas, épaissi et vert quand le champ est actif | `style/accessibility.css` |
| Confort | animations réduites si demandé, taille de texte du navigateur respectée | `accessibility.css`, `style.css` |
| Déclaration | page `/accessibilite` et lien dans le pied de page | `pages/Accessibility.jsx` |

## Vérifications automatiques

axe-core (règles WCAG 2.1 A et AA) sur les pages publiques, la commande, le compte, le panier, la fenêtre de connexion et l'administration, avec une API simulée : aucune violation détectée.
Tests clavier automatisés : lien d'évitement, fenêtre de connexion, sous-menu, erreurs du formulaire de contact, étapes de commande.

## Tests manuels

Ces tests précèdent la correction des 12 non-conformités du pré-audit : à refaire.

Réalisés avec la vraie base de données. Résultats notés le 5 décembre 2026.

| Test | Résultat | Détails à compléter |
| --- | --- | --- |
| Navigation au clavier | OK | pages testées : [à compléter] |
| Lecteur d'écran NVDA | OK | version de NVDA, navigateur, pages : [à compléter] |
| Zoom | OK | niveau de zoom, pages : [à compléter] |
| Texte espacé | OK | outil utilisé, pages : [à compléter] |

## Ce qui reste à faire

Détail des critères : `docs/audit-rgaa.md`.

- Refaire les tests manuels : ils datent d'avant la correction des 12 non-conformités.
- Remplir la grille page par page, puis mettre à jour la déclaration.
- Vérifier l'expiration de session et valider le HTML avec le validateur du W3C.
- Faire respecter le réglage « réduire les animations » au défilement lancé en JavaScript.
- Brancher ou retirer la lettre d'information ; remettre les réseaux sociaux quand les adresses existeront.
- Compléter les mentions légales.
