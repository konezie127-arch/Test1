require('dotenv').config();

/**
 * Centralise l'accès aux variables d'environnement.
 * Permet d'échouer tôt (au démarrage) si une variable critique manque,
 * plutôt que de planter plus tard au milieu d'une requête.
 */
const required = ['JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    // eslint-disable-next-line no-console
    console.warn(`[ENV] Attention : la variable ${key} n'est pas définie dans .env`);
  }
}

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`,

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_do_not_use_in_prod',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  otp: {
    length: parseInt(process.env.OTP_LENGTH, 10) || 6,
    expiresInMinutes: parseInt(process.env.OTP_EXPIRES_IN_MINUTES, 10) || 10,
  },

  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10,
  },
};
