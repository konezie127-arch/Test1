const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
const env = require('./env');

/**
 * Initialise Firebase Admin une seule fois (singleton).
 * Utilise le fichier de compte de service pointé par
 * GOOGLE_APPLICATION_CREDENTIALS dans .env.
 */
if (!admin.apps.length) {
  const credentialsPath = env.firebase.credentialsPath
    ? path.resolve(process.cwd(), env.firebase.credentialsPath)
    : null;

  if (credentialsPath && fs.existsSync(credentialsPath)) {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const serviceAccount = require(credentialsPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: env.firebase.projectId,
    });
  } else {
    // Fallback : credentials par défaut (utile en environnement cloud type
    // Cloud Run / Cloud Functions où GOOGLE_APPLICATION_CREDENTIALS est géré automatiquement)
    admin.initializeApp({
      projectId: env.firebase.projectId,
    });
    // eslint-disable-next-line no-console
    console.warn(
      '[Firebase] Aucun fichier serviceAccountKey.json trouvé. ' +
        'Utilisation des credentials par défaut de l\'environnement.'
    );
  }
}

const db = admin.firestore();

module.exports = { admin, db };
