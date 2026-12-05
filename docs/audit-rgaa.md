# Pré-audit RGAA 4.1.2

Date : 5 décembre 2026. Réalisé avec Claude Code. **Ce n'est pas un audit officiel** et la déclaration reste « non conforme » tant qu'il n'est pas vérifié et terminé.

## Méthode et limites

- Pages mesurées dans le navigateur, avec une API simulée : accueil, catégorie, fiche produit, recherche, mentions légales, accessibilité, commandes (administration).
- axe passé aussi sur la connexion, le compte, le panier, la commande et les autres pages d'administration.
- Tests manuels déclarés réussis avec la vraie base : clavier, NVDA, zoom, texte espacé.
- Le reste vient d'une relecture du code. L'état est global, sans grille page par page.
- Intitulés des critères résumés : la référence reste accessibilite.numerique.gouv.fr. Une version 5 du RGAA y était annoncée pour fin 2026 : vérifier si elle est parue.

## Résultat

| État | Nombre |
| --- | --- |
| C (conforme) | 66 |
| NC (non conforme) | 0 |
| NA (non applicable) | 40 |
| NT (non testé) | 0 |
| Total | 106 |

Taux indicatif : C / (C + NC) = 66 / 66 = **100 %**.

**Ce chiffre ne veut pas dire que le site est conforme à 100 %.** L'échantillon est partiel, les données étaient simulées et les états viennent d'un auto-contrôle sans grille page par page.

## Corrections réalisées

Les 12 non-conformités du premier passage (taux indicatif : 81 %) ont été corrigées : 1.2, 6.1, 7.1, 7.5, 9.1, 9.3, 10.4, 10.5, 10.11, 10.13, 11.10, 11.11.

## Reste à faire

- Refaire les tests manuels (clavier, NVDA, zoom, texte espacé) : ils datent d'avant ces corrections.
- Remplir la grille page par page avant de publier un taux.

## Grille des 106 critères

### 1. Images

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 1.1 | Alternative des images porteuses d'information | C | aucune image sans `alt` |
| 1.2 | Images décoratives ignorées | C | icônes masquées globalement (`IconContext`), vérifié |
| 1.3 | Alternative pertinente | C | relecture du code |
| 1.4 | Alternative des images CAPTCHA | NA | la question anti-robot est en texte |
| 1.5 | Autre accès que l'image CAPTCHA | NA | la question anti-robot est en texte |
| 1.6 | Description détaillée si nécessaire | NA | aucune image complexe |
| 1.7 | Description détaillée pertinente | NA | aucune image complexe |
| 1.8 | Images de texte remplacées par du texte | NA | seul le logo contient du texte |
| 1.9 | Légendes reliées aux images | NA | aucune image avec légende : la phrase sous l'image produit est un paragraphe |

### 2. Cadres

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 2.1 | Titre de chaque cadre | NA | aucun cadre sur les pages mesurées |
| 2.2 | Titre de cadre pertinent | NA | aucun cadre sur les pages mesurées |

### 3. Couleurs

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 3.1 | Information pas donnée par la seule couleur | C | relecture : soulignement, forme ou texte en plus de la couleur |
| 3.2 | Contraste des textes | C | mesuré à la main (Johanna) |
| 3.3 | Contraste des composants et graphiques | C | mesuré à la main (Johanna) |

### 4. Multimédia

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 4.1 | Transcription ou audiodescription | NA | aucun média |
| 4.2 | Transcription pertinente | NA | aucun média |
| 4.3 | Sous-titres | NA | aucun média |
| 4.4 | Sous-titres pertinents | NA | aucun média |
| 4.5 | Audiodescription synchronisée | NA | aucun média |
| 4.6 | Audiodescription pertinente | NA | aucun média |
| 4.7 | Média identifiable | NA | aucun média |
| 4.8 | Alternative aux médias non temporels | NA | aucun média |
| 4.9 | Alternative pertinente | NA | aucun média |
| 4.10 | Son automatique contrôlable | NA | aucun média |
| 4.11 | Média temporel contrôlable | NA | aucun média |
| 4.12 | Média non temporel contrôlable | NA | aucun média |
| 4.13 | Compatibilité avec les aides techniques | NA | aucun média |

### 5. Tableaux

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 5.1 | Résumé des tableaux complexes | NA | ni tableau complexe ni tableau de mise en forme |
| 5.2 | Résumé pertinent | NA | ni tableau complexe ni tableau de mise en forme |
| 5.3 | Tableaux de mise en forme compréhensibles | NA | ni tableau complexe ni tableau de mise en forme |
| 5.4 | Titre associé aux tableaux | C | tableaux d'administration nommés |
| 5.5 | Titre pertinent | C | tableaux d'administration nommés |
| 5.6 | En-têtes déclarés | C | `th scope="col"` |
| 5.7 | Cellules associées aux en-têtes | C | `th scope="col"` |
| 5.8 | Pas de balises de données en mise en forme | NA | ni tableau complexe ni tableau de mise en forme |

### 6. Liens

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 6.1 | Liens explicites | C | liens sociaux sans adresse retirés |
| 6.2 | Chaque lien a un intitulé | C | axe |

### 7. Scripts

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 7.1 | Scripts compatibles avec les aides techniques | C | « Qui sommes-nous ? » est un lien |
| 7.2 | Alternatives aux scripts | NA |  |
| 7.3 | Scripts utilisables au clavier | C | test clavier |
| 7.4 | Changements de contexte signalés | C | relecture |
| 7.5 | Messages de statut restitués | C | chargements et confirmations en `role="status"` |

### 8. Éléments obligatoires

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 8.1 | Type de document | C | mesuré |
| 8.2 | Code valide | C | `html-validate` : aucune erreur sur 6 pages (à recouper avec le validateur W3C) |
| 8.3 | Langue présente | C | mesuré |
| 8.4 | Code de langue pertinent | C | mesuré |
| 8.5 | Titre de page présent | C | un titre par page |
| 8.6 | Titre de page pertinent | C | un titre par page |
| 8.7 | Changements de langue indiqués | C | relecture |
| 8.8 | Codes de ces langues valides | NA |  |
| 8.9 | Pas de balises à but visuel | C | relecture |
| 8.10 | Sens de lecture signalé | NA |  |

### 9. Structuration

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 9.1 | Titres appropriés | C | titres du pied de page et des garanties en `h2` |
| 9.2 | Structure cohérente | C | `header`, `nav`, `main`, `footer` |
| 9.3 | Listes structurées | C | moyens de paiement en liste |
| 9.4 | Citations indiquées | NA | aucune citation |

### 10. Présentation

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 10.1 | Présentation faite en CSS | C | relecture |
| 10.2 | Contenu présent sans CSS | C | testé à la main sans CSS : contenu présent ; images affichées en grande taille |
| 10.3 | Compréhensible sans CSS | C | testé à la main sans CSS : ordre de lecture respecté |
| 10.4 | Lisible à 200 % | C | mesuré à 200 % : bienvenue non coupé, carrousel agrandi ; à revérifier à la main |
| 10.5 | Couleurs de fond et de texte déclarées | C | couleur de texte déclarée sur `body` |
| 10.6 | Liens repérables dans le texte | C | relecture |
| 10.7 | Focus visible | C | test clavier |
| 10.8 | Contenus cachés bien ignorés | C | relecture |
| 10.9 | Information pas donnée par la seule forme ou position | C | relecture |
| 10.10 | Règle 10.9 bien appliquée | C | relecture |
| 10.11 | Pas de double défilement à 320 px | C | pas de débordement mesuré à 320 px, administration comprise |
| 10.12 | Espacement du texte modifiable | C | test manuel et mesure ; à revoir avec de longs noms de produits (limités à 2 lignes) |
| 10.13 | Contenus au survol ou focus contrôlables | C | Échap ferme le sous-menu ouvert au survol, mesuré |
| 10.14 | Contenus CSS accessibles au clavier | C | relecture |

### 11. Formulaires

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 11.1 | Chaque champ a une étiquette | C | axe et relecture |
| 11.2 | Étiquettes pertinentes | C | axe et relecture |
| 11.3 | Étiquettes cohérentes | C | axe et relecture |
| 11.4 | Étiquette accolée au champ | C | axe et relecture |
| 11.5 | Champs de même nature regroupés | C | groupes de boutons radio et de notation nommés |
| 11.6 | Groupes avec légende | C | groupes de boutons radio et de notation nommés |
| 11.7 | Légendes pertinentes | C | groupes de boutons radio et de notation nommés |
| 11.8 | Listes de choix regroupées | NA |  |
| 11.9 | Boutons pertinents | C | relecture |
| 11.10 | Obligatoires et erreurs signalés | C | erreurs reliées aux champs, testé en envoyant les formulaires incomplets |
| 11.11 | Suggestions de correction | C | messages avec format ou exemple attendu |
| 11.12 | Données modifiables ou récupérables | C | retour possible entre les étapes de commande |
| 11.13 | Remplissage automatique | C | `autocomplete` sur les données personnelles |

### 12. Navigation

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 12.1 | Deux systèmes de navigation | C | menu et recherche |
| 12.2 | Menu à la même place | C | relecture |
| 12.3 | Plan du site pertinent | NA | pas de plan du site |
| 12.4 | Accès identique au plan du site | NA | pas de plan du site |
| 12.5 | Recherche à la même place | C | relecture |
| 12.6 | Zones atteignables ou évitables | C | relecture |
| 12.7 | Lien d'évitement | C | test clavier |
| 12.8 | Ordre de tabulation cohérent | C | test clavier |
| 12.9 | Aucun piège au clavier | C | test clavier |
| 12.10 | Raccourcis à une touche contrôlables | NA | aucun raccourci à une touche |
| 12.11 | Contenus additionnels atteignables au clavier | C | test clavier du sous-menu |

### 13. Consultation

| Critère | Sujet | État | Constat |
| --- | --- | --- | --- |
| 13.1 | Limites de temps contrôlables | C | session de 24 h par défaut |
| 13.2 | Pas de nouvelle fenêtre imposée | NA | aucune nouvelle fenêtre |
| 13.3 | Documents accessibles | NA |  |
| 13.4 | Version accessible équivalente | NA |  |
| 13.5 | Contenus cryptiques expliqués | NA |  |
| 13.6 | Explication pertinente | NA |  |
| 13.7 | Pas de flashs | NA | aucun flash |
| 13.8 | Contenus en mouvement contrôlables | C | bouton pause du carrousel |
| 13.9 | Portrait et paysage | C | relecture du code, non testé sur appareil |
| 13.10 | Gestes complexes remplaçables | C | relecture du code, non testé sur appareil |
| 13.11 | Clics annulables | C | relecture du code, non testé sur appareil |
| 13.12 | Mouvements de l'appareil remplaçables | NA |  |
