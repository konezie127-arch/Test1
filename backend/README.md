# SYMPACT Backend — Phase 1 (Authentification & Utilisateurs)

## Démarrage
```bash
npm install
cp .env.example .env
# Remplir .env avec ton vrai serviceAccountKey.json Firebase (Firestore doit être activé)
npm run dev
```

## Choix techniques faits pendant cette phase

1. **Rôles multiples par utilisateur** (validé avec toi) : un utilisateur a un
   tableau `roles` (ex: `["candidat", "formateur"]`) + un `activeRole` qui
   détermine le contexte de la session en cours. Le JWT encode `activeRole`.
   Changer de rôle actif (`PATCH /api/users/me/active-role`) régénère un token.

2. **Téléphone = identifiant unique** (validé avec toi, format `+226XXXXXXXX`
   strict) : l'ID du document Firestore dans `users` est le numéro sans le
   `+`. Ça garantit l'unicité nativement, sans requête de vérification
   supplémentaire.

3. **OTP simulé** : stocké dans la collection Firestore `otps`
   (`{phone}_{purpose}`), valide 10 minutes (validé avec toi), max 5
   tentatives de vérification avant blocage. Le code est affiché dans le
   terminal — sera remplacé par Twilio en Phase 7.

4. **JWT** : durée de vie 7 jours, pas de refresh token pour l'instant
   (choix par défaut, simple à faire évoluer plus tard si tu veux un système
   d'expiration plus courte + refresh).

5. **Vérification du téléphone à l'inscription non bloquante pour le login** :
   un utilisateur peut se connecter par mot de passe même si `isPhoneVerified`
   est `false`. Ce flag existe pour pouvoir, plus tard, restreindre certaines
   actions (ex: publier une offre) aux comptes vérifiés. *(Choix par défaut,
   à confirmer si tu veux au contraire bloquer le login tant que le
   téléphone n'est pas vérifié.)*

## Endpoints disponibles

### Auth (`/api/auth`)
- `POST /register` — `{ fullName, phone, password, email?, role }`
- `POST /verify-registration-otp` — `{ phone, code }`
- `POST /login` — `{ phone, password }`
- `POST /login-otp/request` — `{ phone }`
- `POST /login-otp/verify` — `{ phone, code }`
- `POST /reset-password/request` — `{ phone }`
- `POST /reset-password/confirm` — `{ phone, code, newPassword }`

### Users (`/api/users`, protégé par JWT)
- `GET /me`
- `PATCH /me` — `{ fullName?, email? }`
- `DELETE /me`
- `POST /me/roles` — `{ role }` (ajoute un rôle)
- `PATCH /me/active-role` — `{ role }` (change le rôle actif, renvoie un nouveau token)

## Point en attente de ta décision
Vérifie le point 5 ci-dessus (login autorisé même sans vérification du
téléphone) — dis-moi si tu veux plutôt bloquer.

---

# Phase 2 — Candidats, entreprises, offres, matching

## Choix techniques faits pendant cette phase

1. **IFU = ID du document Firestore** dans `companies` (même logique que le
   téléphone en Phase 1) : unicité garantie nativement. Format validé avec
   toi : 7 à 15 chiffres.

2. **"Vérification IFU"** = pour l'instant, uniquement la validation de
   format + l'unicité. Pas d'appel à une API gouvernementale réelle (pas
   mentionné dans la spec) — le champ `verified` est prêt à être branché
   sur un vrai service de vérification plus tard si tu le souhaites.

3. **CV auto-généré** : renvoyé en JSON structuré (`GET /api/candidates/me/cv`),
   pas en PDF. L'export PDF avec mise en page pourra être ajouté plus tard,
   sur le même principe que les certificats de la Phase 6.

4. **Algorithme de matching** (`src/utils/matching.util.js`), barème validé
   avec toi :
   - Métier (40 pts) : correspondance exacte normalisée (insensible à la
     casse/accents). Pas de correspondance partielle pour l'instant.
   - Zone géographique (20 pts) : égalité, ou score plein si l'une des deux
     parties indique "indifferent"/"national"/"toutes zones".
   - Salaire (20 pts) : binaire, selon chevauchement des fourchettes
     candidat/offre.
   - Expérience (10 pts) : proportionnel `10 × min(candidat/offre, 1)`,
     jamais 0 si le candidat a de l'expérience ; score plein si l'offre
     n'exige pas d'expérience minimale (validé avec toi).
   - Disponibilité (10 pts) : grille validée avec toi — offre "urgent" +
     candidat "immediate" = 10, offre "urgent" + candidat "sous_preavis" = 0,
     offre "normal" = toujours 10 quelle que soit la disponibilité du
     candidat.

5. **Un profil entreprise par utilisateur** (rôle "entreprise") : choix par
   défaut cohérent avec le modèle multi-rôles (1 rôle = 1 entité métier).

6. **Matching calculé à la volée**, sans pré-calcul ni cache : lecture de
   toutes les offres actives (ou tous les candidats) puis scoring en
   mémoire. Convient au volume actuel ; à revoir si la base grossit
   beaucoup (pré-filtrage, job de calcul périodique, etc.).

⚠️ **Note Firestore** : certaines requêtes combinées (`/api/offers?metier=X&zone=Y`)
peuvent nécessiter la création d'un index composite Firestore — la console
Firebase te donnera un lien direct pour le créer si une requête échoue avec
une erreur "index requis".

## Nouveaux endpoints

### Candidats (`/api/candidates`, rôle "candidat" requis)
- `POST /me` — upsert du profil (métier recherché, zone, expérience, dispo, prétentions salariales, compétences, langues, expériences, formations)
- `GET /me`
- `DELETE /me`
- `GET /me/cv` — CV structuré généré automatiquement

### Entreprises (`/api/companies`)
- `POST /me` — création (rôle "entreprise"), `{ ifu, nomEntreprise, ... }`
- `GET /me`, `PATCH /me`, `DELETE /me`
- `GET /:ifu` — consultation publique

### Offres (`/api/offers`)
- `GET /` — liste des offres actives (filtres `?metier=&zone=`)
- `GET /mine` — mes offres (rôle "entreprise")
- `POST /` — créer une offre (rôle "entreprise", fiche entreprise requise)
- `GET /:id`
- `PATCH /:id`, `DELETE /:id` — propriétaire uniquement

### Matching (`/api/matching`)
- `GET /offers-for-me` — (candidat) offres triées par score
- `GET /offers/:offerId/candidates` — (entreprise, propriétaire de l'offre) candidats triés par score

## Point en attente de ta décision
Le matching "métier" est en correspondance exacte stricte (ex: "Développeur"
≠ "Développeur web"). Dis-moi si tu préfères une correspondance partielle
(mots-clés / contient) — c'est un changement simple à faire dans
`scoreMetier()`.

---

# Phase 3 — Cybersécurité

## Choix techniques faits pendant cette phase (tous validés avec toi)

1. **IFU devenu optionnel** (changement rétroactif sur la Phase 2) : le rôle
   "entreprise" suffit pour publier une offre. Si un IFU est fourni, il doit
   être valide/unique, mais la fiche passe en attente de **vérification
   manuelle par un admin** (`verified` ne se met plus à `true`
   automatiquement, contrairement à la Phase 2 initiale).

2. **3 niveaux de détection**, tels que définis avec toi :
   - **Niveau 1 (auto, à la création de l'offre)** : analyse du texte
     (`src/utils/fraudDetection.util.js`) contre une liste de mots-clés
     suspects + détection de raccourcisseurs de liens louches. Score sur
     100 ; si ≥ 40, l'offre est créée avec `statut: "en_revision"` (masquée
     du public) et une entrée est ajoutée au journal de fraude.
   - **Niveau 2 (communauté + volume)** : `POST /api/reports` pour les
     signalements utilisateurs, et quota anti-spam automatique à la
     création d'offre : **5 offres/24h** pour un compte non vérifié, **50/24h**
     pour un compte avec IFU vérifié par un admin. Dépassement = offre
     rejetée + entrée au journal de fraude (pas de blacklist automatique).
   - **Niveau 3 (admin)** : `/api/admin/fraud-logs` pour consulter/traiter
     les entrées des niveaux 1 et 2, avec option de blacklist définitive.

3. **Blacklist = blocage total du compte** (login refusé), comme validé.
   Elle se déclenche uniquement via décision admin
   (`POST /api/admin/fraud-logs/:id/blacklist`), jamais automatiquement.

4. **Rôle "admin"** : ajouté, mais **volontairement exclu** de l'inscription
   publique et de `POST /users/me/roles`. Pour créer le premier admin, il
   faut ajouter manuellement `"admin"` au tableau `roles` du document
   Firestore de l'utilisateur (Firebase Console), puis appeler
   `PATCH /api/users/me/active-role` avec `{ "role": "admin" }`.

## Nouveaux endpoints

### Signalements (`/api/reports`, tout utilisateur authentifié)
- `POST /` — `{ targetType: "offer"|"company", targetId, motif, description? }`

### Admin (`/api/admin`, rôle "admin" requis)
- `GET /fraud-logs` — filtres `?status=&level=`
- `PATCH /fraud-logs/:id` — `{ status?, adminNotes? }`
- `POST /fraud-logs/:id/blacklist` — blackliste le compte lié à cette entrée
- `GET /blacklist` — liste des comptes/entreprises bloqués
- `DELETE /blacklist/:type/:id` — retire de la liste noire (`type` = `user`|`company`)
- `PATCH /companies/:id/verify` — valide l'IFU d'une entreprise

## ⚠️ Index Firestore requis
La requête de quota (`offers` filtrée par `ownerId` + `createdAt >=`) et les
filtres du journal de fraude (`status` + `level`) nécessiteront probablement
la création d'index composites Firestore. Si une requête échoue avec une
erreur "the query requires an index", la console Firebase fournit un lien
direct pour le créer en un clic.

## Prochaine étape
Phase 4 : Messagerie (chat candidat/entreprise) + gestion des candidatures
avec statuts. Je m'arrêterai avant de coder si les statuts de candidature ou
les règles de messagerie ne sont pas assez précis.

---

# Phase 4 — Candidatures & Messagerie

## Choix techniques faits pendant cette phase (validés avec toi)

1. **Flux de statuts** : `envoyee → vue → preselection → entretien →
   acceptee / refusee`, plus `retiree` (réservé au candidat). Une fois un
   statut final atteint (`acceptee`, `refusee`, `retiree`), plus aucune
   modification n'est possible.

2. **Pas d'ordre strict imposé côté serveur** pour les statuts recruteur
   (choix par défaut) : un recruteur peut passer directement de `envoyee`
   à `entretien` sans repasser par `vue`/`preselection`. Seule règle dure :
   impossible de modifier un statut déjà final. Dis-moi si tu veux au
   contraire forcer l'ordre séquentiel strict.

3. **Le candidat ne peut faire évoluer le statut que vers `retiree`** — toute
   autre valeur est rejetée avec une 403. Le recruteur peut choisir parmi
   `vue, preselection, entretien, acceptee, refusee`.

4. **1 conversation = 1 candidature** : créée automatiquement (même ID que
   la candidature) dès que le candidat postule. Sous-collection Firestore
   `conversations/{id}/messages`. Champs `candidateLastReadAt` /
   `recruiterLastReadAt` sur la conversation pour gérer les indicateurs de
   lecture côté frontend.

5. **Doublon de candidature bloqué** : un candidat ne peut postuler qu'une
   seule fois à une même offre (vérifié par requête `offerId` + `candidateId`).

6. **Profil candidat requis avant de postuler** (même logique que pour
   publier une offre côté entreprise).

## Nouveaux endpoints

### Candidatures (`/api/candidatures`)
- `POST /api/offers/:id/apply` — (candidat) postuler, `{ message? }`
- `GET /mine` — (candidat) mes candidatures
- `GET /received` — (entreprise) candidatures reçues, filtre `?offerId=`
- `GET /:id` — détail (candidat ou recruteur concerné)
- `PATCH /:id/status` — `{ statut }`

### Messagerie (`/api/conversations`)
- `GET /mine` — mes conversations, triées par dernier message
- `GET /:id` — détail d'une conversation
- `GET /:id/messages` — historique des messages
- `POST /:id/messages` — `{ content }`
- `PATCH /:id/read` — marquer comme lu

## ⚠️ Index Firestore requis
Les filtres `applications` (`recruiterId` + `offerId`) et les requêtes
`conversations` par `candidateId`/`recruiterId` peuvent nécessiter des index
composites — même remarque qu'en Phase 3, la console Firebase fournira le
lien direct si besoin.

## Point en attente de ta décision
Vérifie le point 2 ci-dessus (pas d'ordre strict imposé sur les statuts) —
dis-moi si tu préfères forcer la séquence.

## Prochaine étape
Phase 5 : Formations (marketplace) + Paiements (Orange Money, Moov Money,
Wave, commission 90/10). Je m'arrêterai avant de coder pour clarifier le
modèle de commission exact et l'intégration des paiements mobiles (mode
simulation ou vraies API sandbox).

---

# Phase 5 — Formations & Paiements (simulés)

## Choix techniques faits pendant cette phase (validés avec toi)

1. **Commission 90/10** : le formateur reçoit 90% du prix, la plateforme
   garde 10%. Calculé et stocké sur chaque transaction
   (`montantFormateur`, `commissionPlateforme`) — pas de virement réel bien
   sûr, juste la comptabilité.

2. **Formations avec structure de modules** : `modules: [{ titre, ordre }]`,
   simple table des matières sans contenu/vidéo/fichier pour l'instant.
   Visible publiquement (fait office de "programme" pour donner envie
   d'acheter).

3. **Paiement simulé façon OTP** (comme demandé, en attendant les vraies
   API Orange Money / Moov Money / Wave) :
   - `POST /api/trainings/:id/purchase` crée une transaction `en_attente`
     et affiche un code de confirmation en terminal (10 min de validité,
     5 tentatives max — mêmes règles que l'OTP Phase 1, pour rester cohérent).
   - `POST /api/transactions/:id/confirm` avec `{ code }` valide le paiement,
     passe la transaction à `reussie`, et crée automatiquement l'accès à la
     formation (`enrollments/{trainingId}_{buyerId}`).
   - Le code n'est jamais renvoyé dans les réponses API (uniquement affiché
     côté serveur), pour rester réaliste par rapport à un vrai flux mobile
     money.

4. **Point d'intégration future clairement isolé** : toute la logique
   spécifique à la simulation est dans `payment.controller.js`
   (génération/vérification du code). Le jour où tu auras les identifiants
   marchands réels, il suffira de remplacer l'appel à `logger.logOtp(...)`
   par un vrai appel API (Orange Money / Moov Money / Wave), sans toucher
   au reste du flux (statuts, commission, accès formation).

## Nouveaux endpoints

### Formations (`/api/trainings`)
- `GET /` — liste publique des formations publiées (filtres `?categorie=&niveau=`)
- `GET /mine` — (formateur) mes formations, tous statuts
- `POST /` — créer une formation (formateur)
- `GET /:id` — détail (public)
- `PATCH /:id`, `DELETE /:id` — propriétaire uniquement
- `POST /:id/purchase` — (candidat) initier un achat, `{ methode, numeroTelephone }`

### Transactions (`/api/transactions`)
- `GET /mine` — mes achats (candidat) et mes ventes (formateur)
- `POST /:id/confirm` — `{ code }` confirme le paiement et débloque l'accès

## Prochaine étape
Phase 6 : Certificats PDF avec QR code + tableau de bord statistiques +
rapports du marché de l'emploi. Je m'arrêterai avant de coder pour clarifier
le contenu exact du certificat, le format des statistiques attendues, et si
un rapport "ZIC SARL" personnalisé (comme indiqué dans tes préférences) doit
s'appliquer à un type de document en particulier.

---

# Phase 6 — Certificats & Statistiques

## Choix techniques faits pendant cette phase (validés avec toi)

1. **Identité visuelle** : "ZIC SARL" écarté (confirmé hors sujet) — tous les
   documents SYMPACT (certificats, futurs rapports) utilisent l'identité
   propre à la plateforme : logo texte "SP", bleu marine `#1A3A5C`, orange
   `#FF6B35`, nom "SYMPACT". Centralisée dans `src/config/brand.js` pour
   être réutilisée facilement par les futurs documents générés.

2. **Émission du certificat = validation manuelle du formateur** : après
   inscription/paiement, l'inscription reste `"en_cours"`. Le formateur
   consulte ses inscrits (`GET /api/enrollments/training/:trainingId`) et
   valide individuellement (`POST /api/enrollments/:id/validate`), ce qui
   déclenche automatiquement la création du certificat.

3. **PDF généré à la volée** (pas de stockage binaire dans Firestore/Storage) :
   chaque appel à `GET /api/certificates/:code/pdf` régénère le PDF avec
   `pdfkit`. Le QR code est généré avec la librairie `qrcode` et pointe vers
   `GET /api/certificates/verify/:code`.

4. **Vérification et téléchargement du PDF sont publics** (pas
   d'authentification requise), comme validé — c'est ce qui est scanné par
   un tiers (recruteur, etc.) via le QR code. Le code du certificat
   (`SYMPACT-XXXXXXXX`) sert directement d'ID de document Firestore.

5. **Statistiques "profondeur complète"** (validé) :
   - `GET /api/stats/global` : effectifs par rôle, offres (par statut/métier/
     zone), candidatures par statut, formations, chiffre d'affaires
     plateforme (somme des commissions), + tendances mensuelles (6 derniers
     mois) sur les offres et candidatures.
   - `GET /api/stats/my-company` : mêmes indicateurs limités à l'entreprise
     authentifiée, + taux de conversion candidatures → embauches.
   - `GET /api/stats/my-candidate` : mes candidatures par statut, mes
     formations suivies/terminées, tendance mensuelle de mes candidatures.
   - Choix par défaut : `/stats/global` est accessible à **tout utilisateur
     authentifié**, pas seulement l'admin (pensé comme un rapport public du
     marché de l'emploi). Dis-moi si tu préfères le restreindre.

## Nouveaux endpoints

### Inscriptions aux formations (`/api/enrollments`)
- `GET /mine` — (candidat) mes inscriptions
- `GET /training/:trainingId` — (formateur, propriétaire) inscrits à valider
- `POST /:id/validate` — (formateur) valide la complétion → émet le certificat

### Certificats (`/api/certificates`)
- `GET /mine` — (candidat) mes certificats
- `GET /verify/:code` — **public**, vérifie l'authenticité (données JSON)
- `GET /:code/pdf` — **public**, télécharge/affiche le PDF avec QR code

### Statistiques (`/api/stats`)
- `GET /global` — rapport global du marché de l'emploi
- `GET /my-company` — (entreprise)
- `GET /my-candidate` — (candidat)

## ⚠️ Dépendances ajoutées
`pdfkit` (génération PDF) et `qrcode` (génération QR code) — déjà dans
`package.json`, installées et testées (rendu du certificat vérifié
visuellement).

## Point en attente de ta décision
Vérifie le point 5 (dernière puce) — `/api/stats/global` ouvert à tous les
rôles authentifiés plutôt que réservé à l'admin.

## Prochaine étape
Phase 7 : Notifications push (Firebase Cloud Messaging) + SMS (vrais
identifiants Twilio). Je m'arrêterai avant de coder pour clarifier quels
événements déclenchent une notification et si tu as déjà tes identifiants
Twilio/FCM ou si on reste en simulation comme pour les phases précédentes.

---

# Phase 7 — Notifications & SMS (simulation)

## Choix techniques faits pendant cette phase (validés avec toi)

1. **`/api/stats/global` restreint au rôle admin** (correction de la Phase 6,
   comme demandé).

2. **Simulation complète**, comme l'OTP et les paiements : ni FCM ni Twilio
   ne sont réellement appelés pour l'instant. Chaque notification est quand
   même **enregistrée dans Firestore** (`notifications`), donc l'historique
   fonctionne dès maintenant même sans vrai push — seul l'envoi physique
   est simulé (affiché en terminal).

3. **Point d'intégration future clairement isolé**, même logique que pour
   les paiements (Phase 5) :
   - `src/utils/notification.util.js` → à remplacer par un vrai appel
     `admin.messaging().sendEachForMulticast(...)` (le SDK Firebase Admin
     est déjà initialisé, donc FCM ne demandera pas de nouvelles
     credentials — juste de décommenter l'appel réel).
   - `src/utils/sms.util.js` → à remplacer par un vrai appel au client
     Twilio une fois `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` et
     `TWILIO_FROM_NUMBER` renseignés dans `.env` (déjà présents en
     placeholders).

4. **Événements déclenchant une notification** (choix par défaut, liste
   ouverte à extension) :
   - Candidature reçue → notifie le recruteur
   - Changement de statut de candidature → notifie le candidat (ou le
     recruteur si c'est le candidat qui retire sa candidature)
   - Nouveau message dans une conversation → notifie le destinataire
   - Paiement de formation confirmé → notifie l'acheteur ET le formateur
   - Certificat émis → notifie le candidat
   - Offre mise en revue (Niveau 1 cybersécurité) → notifie le recruteur

5. **SMS utilisé spécifiquement pour la mise en liste noire** : comme le
   compte bloqué ne peut plus se connecter pour voir une notification
   in-app, c'est le seul cas où un SMS (simulé) est envoyé automatiquement,
   pour informer l'utilisateur de la suspension.

## Nouveaux endpoints

### Notifications (`/api/notifications`)
- `GET /mine` — historique (100 dernières)
- `PATCH /:id/read` — marquer une notification comme lue
- `PATCH /read-all` — tout marquer comme lu
- `POST /device-token` — enregistrer un token FCM d'appareil (prêt pour
  l'intégration réelle, pas encore utilisé activement)

## 🎉 Backend complet (Phases 1 à 7)
Toutes les phases demandées sont maintenant implémentées : Auth, Candidats/
Entreprises/Offres/Matching, Cybersécurité, Messagerie/Candidatures,
Formations/Paiements, Certificats/Statistiques, Notifications/SMS.

## Points d'intégration réelle à prévoir plus tard (actuellement simulés)
- OTP (Phase 1) → Twilio SMS réel
- Paiements (Phase 5) → API Orange Money / Moov Money / Wave
- Notifications push (Phase 7) → Firebase Cloud Messaging réel
- SMS (Phase 7) → Twilio réel
- Vérification IFU (Phase 3) → éventuelle API gouvernementale (actuellement
  validation manuelle par un admin)

## Prochaines étapes possibles (hors périmètre initial)
- Tests automatisés (unitaires/intégration)
- Déploiement (Cloud Run, Render, etc.) + configuration des index Firestore
  composites listés dans ce README
- Documentation API interactive (Swagger/OpenAPI)
