const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { sanitizeUser, VALID_ROLES } = require('./auth.controller');

function userRef(uid) {
  return db.collection('users').doc(uid);
}

async function getMe(req, res, next) {
  try {
    const snap = await userRef(req.user.uid).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });

    return success(res, { data: sanitizeUser({ id: snap.id, ...snap.data() }) });
  } catch (err) {
    return next(err);
  }
}

/**
 * Met à jour les champs modifiables du profil de base.
 * On exclut volontairement : phone, roles, activeRole, passwordHash
 * (gérés par des routes dédiées) pour éviter les incohérences.
 */
async function updateMe(req, res, next) {
  try {
    const { fullName, email } = req.body;
    const updates = { updatedAt: new Date() };
    if (fullName !== undefined) updates.fullName = fullName;
    if (email !== undefined) updates.email = email;

    await userRef(req.user.uid).update(updates);
    const snap = await userRef(req.user.uid).get();

    return success(res, { message: 'Profil mis à jour.', data: sanitizeUser({ id: snap.id, ...snap.data() }) });
  } catch (err) {
    return next(err);
  }
}

async function deleteMe(req, res, next) {
  try {
    await userRef(req.user.uid).delete();
    return success(res, { message: 'Compte supprimé.' });
  } catch (err) {
    return next(err);
  }
}

/**
 * Ajoute un rôle supplémentaire au compte (ex: un candidat qui devient aussi formateur).
 * Ne duplique pas si le rôle est déjà présent.
 */
async function addRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!VALID_ROLES.includes(role)) {
      return error(res, { statusCode: 422, message: `Rôle invalide. Valeurs possibles : ${VALID_ROLES.join(', ')}.` });
    }

    const snap = await userRef(req.user.uid).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });

    const roles = snap.data().roles || [];
    if (!roles.includes(role)) roles.push(role);

    await userRef(req.user.uid).update({ roles, updatedAt: new Date() });

    return success(res, { message: `Rôle "${role}" ajouté.`, data: { roles } });
  } catch (err) {
    return next(err);
  }
}

/**
 * Change le rôle actif (celui utilisé pour le contexte de la session en cours).
 * Le rôle demandé doit déjà faire partie des rôles possédés par l'utilisateur.
 * Renvoie un nouveau JWT avec le activeRole mis à jour.
 */
async function switchActiveRole(req, res, next) {
  try {
    const { role } = req.body;
    const snap = await userRef(req.user.uid).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });

    const user = { id: snap.id, ...snap.data() };
    if (!user.roles.includes(role)) {
      return error(res, {
        statusCode: 403,
        message: `Vous ne possédez pas le rôle "${role}". Ajoutez-le d'abord.`,
      });
    }

    await userRef(req.user.uid).update({ activeRole: role, updatedAt: new Date() });

    const { signToken } = require('../utils/jwt.util');
    const token = signToken({ ...user, activeRole: role });

    return success(res, { message: `Rôle actif changé vers "${role}".`, data: { token } });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMe, updateMe, deleteMe, addRole, switchActiveRole };
