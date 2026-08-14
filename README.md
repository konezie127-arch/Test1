# SYMPACT

Plateforme d'emploi, de recrutement et de formation pour le Burkina Faso —
assemblée ici en deux projets qui se parlent :

- **`backend/`** — API Express + Firebase (Firestore) déjà fournie : auth par
  téléphone/OTP, offres, candidatures, formations, notifications, paiements,
  détection de fraude, etc.
- **`mobile/`** — application **React Native (Expo)**, portage complet de la
  maquette web React/Tailwind d'origine (24 écrans, tous les composants),
  connectée à l'API du backend.

## Démarrer le backend

```bash
cd backend
npm install
cp .env.example .env   # à compléter avec tes identifiants Firebase
npm run dev             # démarre sur http://localhost:5000
```

Le backend a besoin d'un projet Firebase (Firestore + un fichier de compte de
service `serviceAccountKey.json`, voir `backend/.env.example` et
`backend/README.md`). Sans ça, il ne démarre pas.

## Démarrer l'application mobile

```bash
cd mobile
npm install
npx expo start
```

Puis ouvre l'app dans Expo Go (scan du QR code), un simulateur iOS ou un
émulateur Android.

### Connecter le mobile au backend

Par défaut le mobile appelle `http://localhost:5000/api` (voir
`mobile/app.json` → `extra.apiUrl`). À adapter :

- **Simulateur iOS** : `localhost` fonctionne tel quel.
- **Émulateur Android** : remplace par `http://10.0.2.2:5000/api`.
- **Téléphone physique / Expo Go** : mets l'adresse IP locale de ta machine,
  ex. `http://192.168.1.10:5000/api`.

Tu peux aussi passer l'URL via une variable d'environnement au lancement :

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api npx expo start
```

### Utiliser l'app dans un navigateur (ordinateur)

L'app est **responsive** : sur un écran large (ordinateur), elle bascule
automatiquement sur une présentation adaptée — barre de navigation latérale
au lieu de la barre du bas, contenu centré dans une carte, listes (offres,
formations, profils, candidatures) affichées en grille à deux colonnes.

```bash
cd mobile
npx expo start --web
```

Ça ouvre l'app dans ton navigateur par défaut. Agrandis ou réduis la fenêtre
pour voir la présentation basculer entre mobile et ordinateur (le seuil est
768px de large).

### Mode démo hors-ligne

L'app fonctionne aussi **sans backend démarré** : l'authentification et les
listes (offres, formations, notifications...) retombent automatiquement sur
des données de démonstration (`mobile/src/data/mock*.ts`) si l'API ne répond
pas. C'est utile pour explorer l'UI sans configurer Firebase. Dès que le
backend répond, l'app bascule sur les vraies données (voir
`mobile/src/context/AuthContext.tsx` et `DataContext.tsx`).

Le compte de démo pré-rempli sur l'écran de connexion est
`70123456` / `123456`.

## Ce qui est branché sur le vrai backend

- **Authentification** : inscription, vérification OTP, connexion par mot de
  passe, connexion par OTP SMS (tel que défini dans
  `backend/src/routes/auth.routes.js`).
- **Offres d'emploi**, **formations**, **notifications** et **candidatures** :
  lecture (et candidature) via l'API, avec un adaptateur
  (`mobile/src/api/adapters.ts`) qui traduit le schéma du backend vers le
  format attendu par l'UI.
- Le reste des routes du backend (entreprises, paiements, certificats,
  messagerie, statistiques, admin...) est déjà couvert par un client typé
  complet dans `mobile/src/api/endpoints.ts`, prêt à être branché aux écrans
  correspondants au fur et à mesure des besoins.

## Structure

```
backend/    API Express + Firebase (fournie, inchangée)
mobile/     App Expo / React Native
  App.tsx               point d'entrée + navigation (state-based, sans lib externe)
  src/api/              client HTTP, endpoints typés, adaptateurs de données
  src/context/          Auth, Data, Nav (contexts React)
  src/components/       composants partagés (Button, Card, Header, Sidebar ...)
  src/hooks/            hooks partagés (détection desktop/mobile)
  src/screens/          les 24 écrans de l'application
  src/data/             données de démonstration (fallback hors-ligne)
```
