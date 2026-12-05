# Protection anti-spam du formulaire de contact

## 1. En bref

Le formulaire de contact combine trois protections, sans service externe.

| Protection | Rôle | Visible pour le visiteur |
|---|---|---|
| Honeypot | piège les robots qui remplissent tous les champs | non |
| Captcha (addition) | arrête les robots qui ne savent pas répondre à la question | oui |
| Limite de débit | 5 envois par minute et par adresse IP | seulement si dépassée |

## 2. Captcha ou honeypot ?

**Un captcha demande au visiteur de prouver qu'il est humain. Un honeypot tend un piège au robot, sans rien demander au visiteur.**

| | Captcha | Honeypot |
|---|---|---|
| Principe | un test à réussir | un champ caché qui doit rester vide |
| Effort demandé | une action | aucun |
| Efficacité | de faible à bonne selon la solution | robots simples seulement |
| Service externe | souvent | non |
| Accessibilité | peut gêner certaines personnes | quasi sans effet si le champ est bien masqué |

## 3. Fonctionnement

### Honeypot

- Le formulaire contient un champ `site_web`, sorti de l'écran, ignoré par la touche Tab et masqué aux lecteurs d'écran.
- S'il est rempli, le serveur répond `201 Message sent` sans rien enregistrer, pour ne pas alerter le robot.

### Captcha

1. Le formulaire demande une question à `GET /api/v1/contact/captcha`.
2. Le serveur renvoie l'addition et un jeton signé (HMAC avec `JWT_SECRET`), qui ne révèle pas la réponse.
3. À l'envoi, le serveur vérifie la réponse avant d'enregistrer le message.
4. Un captcha expire après 10 minutes et ne permet qu'un essai.

### Ordre des contrôles sur `POST /api/v1/contact`

1. Limite de débit
2. Honeypot
3. Captcha
4. Validation des champs, puis enregistrement

## 4. Fichiers concernés

| Fichier | Contenu |
|---|---|
| `backend/services/captchaService.js` | génération et vérification du captcha |
| `backend/controllers/contactController.js` | honeypot et appel de la vérification |
| `backend/routes/contactRoutes.js` | route `/captcha` et limite de débit du contact |
| `backend/app.js` | retrait de l'ancienne limite partagée avec la connexion |
| `backend/test/unit/captchaService.test.js` | 4 tests unitaires |
| `frontend/src/components/home/Contact.jsx` | question, réponse, bouton « Autre question », champ piège |
| `frontend/src/style/contact.css` | styles du bouton et du champ piège |

## 5. Pourquoi pas une simple case « Je ne suis pas un robot » ?

Une case codée soi-même ne protège pratiquement pas : un robot peut la cocher ou appeler directement l'API. La case de Turnstile ou de reCAPTCHA fonctionne parce qu'un service analyse le navigateur, délivre un jeton, et que le serveur vérifie ce jeton.

Cloudflare Turnstile a été envisagé. Il est plus robuste, mais demande un compte, deux clés, un service tiers et une mention dans les mentions légales. Il dispose d'une offre gratuite (tarifs à vérifier avant la mise en ligne).

## 6. Limites

- Un robot écrit pour ce site peut laisser le champ piège vide et résoudre l'addition.
- La liste des captchas déjà utilisés est gardée en mémoire : elle est vidée au redémarrage du serveur et n'est pas partagée entre plusieurs serveurs.
- En cas de spam en production, l'étape suivante serait Turnstile à la place de l'addition.

## 7. Vérifications

| Test | Résultat |
|---|---|
| Honeypot rempli | 201, comme prévu |
| Mauvaise réponse à l'addition | 400 `Captcha is not valid` |
| Bonne réponse, autres champs vides | captcha accepté, puis erreur sur le nom manquant |
| 4 tests unitaires du captcha | réussis |
| Build du frontend | réussi |

### Reste à faire

- [ ] Envoyer un vrai message depuis le navigateur et vérifier qu'il arrive en base.
- [ ] Ajouter un test automatisé pour le honeypot.
- [ ] Dans `backend/package.json`, remplacer `NODE_OPTIONS=experimental-vm-modules` par `NODE_OPTIONS=--experimental-vm-modules` dans les scripts de test.
- [ ] Corriger les suites de tests qui échouaient encore avec cette option (`Cannot read properties of undefined (reading 'get')`).

## 8. Formulation pour la soutenance

> « Le formulaire de contact combine un honeypot, un captcha arithmétique vérifié côté serveur et une limitation de débit. La réponse n'est jamais transmise au client : le serveur la vérifie grâce à une signature HMAC, et chaque captcha expire et ne sert qu'une fois. Aucun service tiers n'est utilisé. »
