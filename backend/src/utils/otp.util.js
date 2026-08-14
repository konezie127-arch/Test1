const { db } = require('../config/firebase');
const env = require('../config/env');
const logger = require('./logger.util');

/**
 * Collection Firestore : "otps"
 * ID de document : `${phone}_${purpose}`  (ex: "+22670123456_register")
 * -> un seul OTP actif par (numéro, objet) à la fois, le nouveau écrase l'ancien.
 *
 * Champs :
 *  - code            : string (6 chiffres par défaut)
 *  - phone           : string
 *  - purpose         : "register" | "login" | "reset_password"
 *  - expiresAt       : Timestamp Firestore
 *  - used            : boolean
 *  - attempts        : number (nombre de tentatives de vérification ratées)
 *  - createdAt       : Timestamp Firestore
 *
 * Sécurité (choix par défaut, à valider si besoin) : max 5 tentatives de
 * vérification par OTP généré, au-delà l'OTP est invalidé et il faut en redemander un.
 */
const MAX_ATTEMPTS = 5;

function generateCode(length = env.otp.length) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}

function otpDocId(phone, purpose) {
  return `${phone}_${purpose}`;
}

async function createOtp(phone, purpose) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + env.otp.expiresInMinutes * 60 * 1000);

  await db
    .collection('otps')
    .doc(otpDocId(phone, purpose))
    .set({
      code,
      phone,
      purpose,
      expiresAt,
      used: false,
      attempts: 0,
      createdAt: new Date(),
    });

  // Simulation d'envoi SMS : affichage terminal (remplacé en Phase 7 par Twilio)
  logger.logOtp(phone, code, purpose);

  return { code, expiresAt };
}

/**
 * Vérifie un OTP. Retourne { valid: boolean, reason?: string }
 */
async function verifyOtp(phone, purpose, code) {
  const ref = db.collection('otps').doc(otpDocId(phone, purpose));
  const snap = await ref.get();

  if (!snap.exists) {
    return { valid: false, reason: 'OTP introuvable, veuillez en redemander un.' };
  }

  const otp = snap.data();

  if (otp.used) {
    return { valid: false, reason: 'Ce code a déjà été utilisé.' };
  }

  if (otp.attempts >= MAX_ATTEMPTS) {
    return { valid: false, reason: 'Trop de tentatives. Veuillez redemander un code.' };
  }

  const expiresAtMs = otp.expiresAt.toDate ? otp.expiresAt.toDate().getTime() : new Date(otp.expiresAt).getTime();
  if (Date.now() > expiresAtMs) {
    return { valid: false, reason: 'Ce code a expiré. Veuillez en redemander un.' };
  }

  if (otp.code !== code) {
    await ref.update({ attempts: otp.attempts + 1 });
    return { valid: false, reason: 'Code incorrect.' };
  }

  await ref.update({ used: true });
  return { valid: true };
}

module.exports = { createOtp, verifyOtp, generateCode };
