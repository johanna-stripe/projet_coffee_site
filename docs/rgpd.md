# RGPD : ce qui a été fait sur « Le temps d'une tasse »

Date : 5 décembre 2026

Le RGPD (Règlement général sur la protection des données) encadre l'usage des données personnelles.
J'ai audité le code du site, puis corrigé les écarts trouvés.
Ces corrections ont été fusionnées dans `master` (pull requests #25 et #26).

## 1. Ce qui était déjà en place

- Mots de passe hachés avec bcrypt.
- Requêtes SQL paramétrées.
- Cookie de connexion `httpOnly` (illisible par JavaScript) et `sameSite: strict`.
- Formulaire de contact avec case de consentement, vérifiée côté serveur.
- Captcha fait maison, sans service externe.

Juste avant l'audit RGPD, j'ai aussi empêché un client d'accéder aux données d'un autre (pull request #25).

## 2. Corrections

| Sujet | Avant | Après | Fichiers principaux |
| --- | --- | --- | --- |
| Droit à l'effacement | Aucun bouton, suppression incomplète | Suppression du compte depuis l'onglet Sécurité | `DeleteAccount.jsx`, `customerService.js`, `customerModel.js` |
| Avis publics | Nom complet affiché | Prénom et initiale (« Marie D. ») | `privateMethods.js`, `reviewService.js` |
| Journaux | Jeton et erreurs complètes affichés | Seul le code de l'erreur est écrit côté serveur | `logError` dans `privateMethods.js` |
| Information | Pas de politique de confidentialité | Page dédiée, liée au pied de page et aux formulaires | `PrivacyPolicy.jsx` |
| Cookies | Boutons Accepter / Refuser sans effet | Simple message d'information | `CookieBanner.jsx` |
| Polices | Chargées depuis Google | Hébergées sur le site (`@fontsource`) | `main.jsx` |
| Newsletter | Formulaire inactif, sans consentement | Retirée | `Footer.jsx` |
| Conservation | Aucune durée | Durées définies et purge | `retentionService.js` |
| Accès et portabilité | Pas d'export | Téléchargement des données en JSON | `ExportData.jsx`, `exportService.js` |

## 3. Le droit à l'effacement

1. Le serveur vérifie que le compte appartient bien à la personne connectée.
2. Elle confirme avec son mot de passe.
3. Ses avis sont supprimés dans MongoDB.
4. Dans MySQL, le compte, le panier, les messages de contact et les adresses sans commande sont supprimés.
5. La fiche client et les adresses liées à une commande sont **anonymisées** : les commandes sont conservées pour la comptabilité.

Les étapes MySQL sont faites dans une **transaction** : tout réussit, ou rien n'est modifié.
Un compte administrateur ne peut pas être supprimé.

## 4. Durées de conservation

| Données | Durée | À la fin |
| --- | --- | --- |
| Messages de contact | 1 an | Supprimés |
| Comptes clients sans connexion | 3 ans | Anonymisés, avis supprimés |
| Commandes | 10 ans | Supprimées |

Ces durées sont des propositions, à vérifier avec les recommandations de la CNIL.

La purge se lance dans `backend/` :

```bash
npm run purge              # simulation : rien n'est effacé
npm run purge -- --apply   # effacement définitif
```

Elle ne devient automatique (une fois par jour) que si `PURGE_ENABLED=true` dans le `.env`.
La valeur par défaut est `false`.

Elle a besoin de la colonne `last_login_at` : le script `database/migration_last_login.sql`
est à lancer une seule fois sur une base existante, après une sauvegarde.
Il a été lancé sur ma base locale le 5 décembre 2026.

## 5. L'export des données

Le fichier `mes-donnees.json` contient le compte, le profil, les adresses, le panier, les commandes et les avis.

- Le mot de passe n'y figure jamais.
- Un client ne peut exporter que ses propres données.
- Les messages de contact sont communiqués sur demande par e-mail : ils sont reliés seulement
  par une adresse que le site ne vérifie pas.

## 6. Tests

Les 65 tests du backend passaient avant les commits. Ils vérifient notamment :

- le nom public affiché sous un avis ;
- le refus de suppression sans le bon mot de passe ;
- qu'un client ne peut ni supprimer ni exporter les données d'un autre ;
- que la simulation de purge n'efface rien.

Ces tests **simulent les bases de données**. À vérifier encore sur le site réel :

- [ ] la suppression d'un compte de test ;
- [ ] l'export des données ;
- [ ] la mise à jour de la date de dernière connexion ;
- [ ] la simulation de purge.

## 7. Ce qui reste à faire

### Information

- [ ] Remplir les passages entre crochets des mentions légales et de la politique de confidentialité.
- [ ] Indiquer à quoi sert la date de naissance, ou la retirer (principe de minimisation).
- [ ] Préciser la user story V12 : le site n'a aucun cookie facultatif.
- [ ] Mettre à jour la partie RGPD du dossier professionnel (`docs/dossier pro/03-backend.md`).

### Sécurité

- [ ] Vérifier les anciens fichiers `.env` dans l'historique Git et changer les vrais secrets exposés.
- [ ] Contrôler côté serveur le nouveau mot de passe et l'e-mail modifié.
- [ ] Vérifier que l'adresse e-mail appartient à la personne, surtout avant de rattacher une fiche « invité ».
- [ ] Synchroniser l'e-mail du compte et celui de la fiche client.
- [ ] Retirer les derniers `console.log(error)` côté navigateur.
- [ ] Avant une mise en ligne : HTTPS, ports des bases non exposés, `NODE_ENV=production`.

## 8. Explication courte pour le jury

> « J'ai audité mon site au regard du RGPD. J'informe les visiteurs, je limite ce que je publie
> et ce que j'écris dans les journaux, et chaque client peut exporter ou supprimer ses données.
> Les commandes sont anonymisées plutôt que supprimées, à cause de l'obligation comptable.
> Chaque donnée a une durée de conservation. Je sais aussi dire ce qu'il reste à améliorer. »
