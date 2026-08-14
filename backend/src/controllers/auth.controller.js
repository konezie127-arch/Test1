const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { hashPassword, comparePassword } = require('../utils/password.util');
const { signToken } = require('../utils/jwt.util');
const { createOtp, verifyOtp } = require('../utils/otp.util');

const VALID_ROLES = ['candidat', 'entreprise', 'formateur'];

/**
 * Choix de schéma (à valider si tu veux changer) :
 * Collection "users", ID de document = numéro de téléphone SANS le "+"
 * (ex: "+22670123456" -> doc id "22670123456").
 * Avantage : l'unicité du téléphone est garantie nativement par Firestore
 * (impossible de créer deux docs avec le même ID), sans requête de vérification
 * supplémentaire ni risque de race condition.
 */
function phoneToDocId(phone) {
  return phone.replace('+', '');
}

async function getUserByPhone(phone) {
  const snap = await db.collection('users').doc(phoneToDocId(phone)).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

// ---------------------------------------------------------------------------
// REGISTER
// ---------------------------------------------------------------------------
async function register(req, res, next) {
  try {
    const { fullName, phone, password, email, role } = req.body;

    if (!VALID_ROLES.includes(role)) {
      return error(res, {
        statusCode: 422,
        message: `Le rôle doit être l'un de : ${VALID_ROLES.join(', ')}.`,
      });
    }

    const existing = await getUserByPhone(phone);
    if (existing) {
      return error(res, { statusCode: 409, message: 'Un compte existe déjà avec ce numéro.' });
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const userData = {
      fullName,
      phone,
      email: email || null,
      passwordHash,
      roles: [role],
      activeRole: role,
      isPhoneVerified: false,
      blacklisted: false,
      blacklistedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection('users').doc(phoneToDocId(phone)).set(userData);

    // Envoi immédiat d'un OTP de vérification du téléphone
    await createOtp(phone, 'register');

    return success(res, {
      statusCode: 201,
      message: 'Compte créé. Un code de vérification a été envoyé (voir terminal).',
      data: { phone, role },
    });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// VERIFY REGISTRATION OTP
// ---------------------------------------------------------------------------
async function verifyRegistrationOtp(req, res, next) {
  try {
    const { phone, code } = req.body;

    const result = await verifyOtp(phone, 'register', code);
    if (!result.valid) {
      return error(res, { statusCode: 400, message: result.reason });
    }

    const userRef = db.collection('users').doc(phoneToDocId(phone));
    const snap = await userRef.get();
    if (!snap.exists) {
      return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });
    }

    await userRef.update({ isPhoneVerified: true, updatedAt: new Date() });

    const user = { id: snap.id, ...snap.data(), isPhoneVerified: true };
    const token = signToken(user);

    return success(res, {
      message: 'Numéro vérifié avec succès.',
      data: { token, user: sanitizeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// LOGIN (mot de passe)
// ---------------------------------------------------------------------------
async function login(req, res, next) {
  try {
    const { phone, password } = req.body;

    const user = await getUserByPhone(phone);
    if (!user) {
      return error(res, { statusCode: 401, message: 'Numéro ou mot de passe incorrect.' });
    }

    if (user.blacklisted) {
      return error(res, {
        statusCode: 403,
        message: 'Ce compte a été bloqué suite à une violation des règles de la plateforme.',
      });
    }

    const match = await comparePassword(password, user.passwordHash);
    if (!match) {
      return error(res, { statusCode: 401, message: 'Numéro ou mot de passe incorrect.' });
    }

    const token = signToken(user);
    return success(res, { message: 'Connexion réussie.', data: { token, user: sanitizeUser(user) } });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// LOGIN PAR OTP (sans mot de passe)
// ---------------------------------------------------------------------------
async function requestLoginOtp(req, res, next) {
  try {
    const { phone } = req.body;

    const user = await getUserByPhone(phone);
    if (!user) {
      return error(res, { statusCode: 404, message: 'Aucun compte associé à ce numéro.' });
    }

    await createOtp(phone, 'login');
    return success(res, { message: 'Code de connexion envoyé (voir terminal).' });
  } catch (err) {
    return next(err);
  }
}

async function verifyLoginOtp(req, res, next) {
  try {
    const { phone, code } = req.body;

    const result = await verifyOtp(phone, 'login', code);
    if (!result.valid) {
      return error(res, { statusCode: 400, message: result.reason });
    }

    const user = await getUserByPhone(phone);
    if (!user) {
      return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });
    }

    if (user.blacklisted) {
      return error(res, {
        statusCode: 403,
        message: 'Ce compte a été bloqué suite à une violation des règles de la plateforme.',
      });
    }

    const token = signToken(user);
    return success(res, { message: 'Connexion réussie.', data: { token, user: sanitizeUser(user) } });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// RESET PASSWORD
// ---------------------------------------------------------------------------
async function requestPasswordReset(req, res, next) {
  try {
    const { phone } = req.body;

    const user = await getUserByPhone(phone);
    if (!user) {
      return error(res, { statusCode: 404, message: 'Aucun compte associé à ce numéro.' });
    }

    await createOtp(phone, 'reset_password');
    return success(res, { message: 'Code de réinitialisation envoyé (voir terminal).' });
  } catch (err) {
    return next(err);
  }
}

async function confirmPasswordReset(req, res, next) {
  try {
    const { phone, code, newPassword } = req.body;

    const result = await verifyOtp(phone, 'reset_password', code);
    if (!result.valid) {
      return error(res, { statusCode: 400, message: result.reason });
    }

    const passwordHash = await hashPassword(newPassword);
    await db
      .collection('users')
      .doc(phoneToDocId(phone))
      .update({ passwordHash, updatedAt: new Date() });

    return success(res, { message: 'Mot de passe réinitialisé avec succès.' });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

module.exports = {
  register,
  verifyRegistrationOtp,
  login,
  requestLoginOtp,
  verifyLoginOtp,
  requestPasswordReset,
  confirmPasswordReset,
  getUserByPhone,
  phoneToDocId,
  sanitizeUser,
  VALID_ROLES,
};
