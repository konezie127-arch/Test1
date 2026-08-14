const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { buildCv } = require('../utils/cv.util');

/**
 * Collection "candidates", doc ID = uid de l'utilisateur (1 profil candidat
 * par utilisateur, cohérent avec le système multi-rôles : le même uid peut
 * aussi avoir un doc dans "companies" ou "trainers").
 */
function candidateRef(uid) {
  return db.collection('candidates').doc(uid);
}

const EDITABLE_FIELDS = [
  'metierRecherche',
  'zoneGeographique',
  'anneesExperience',
  'disponibilite', // "immediate" | "sous_preavis"
  'pretentionSalariale', // { min, max }
  'competences', // array de strings
  'langues', // array de strings
  'experiences', // array de { poste, entreprise, dateDebut, dateFin, description }
  'formations', // array de { diplome, etablissement, annee }
];

function pickEditableFields(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

/**
 * Crée ou met à jour le profil candidat (upsert).
 * Nécessite d'avoir le rôle "candidat" actif ou possédé.
 */
async function upsertMyProfile(req, res, next) {
  try {
    const data = pickEditableFields(req.body);
    const now = new Date();

    const ref = candidateRef(req.user.uid);
    const snap = await ref.get();

    if (snap.exists) {
      await ref.update({ ...data, updatedAt: now });
    } else {
      await ref.set({ ...data, uid: req.user.uid, createdAt: now, updatedAt: now });
    }

    const updated = await ref.get();
    return success(res, {
      statusCode: snap.exists ? 200 : 201,
      message: 'Profil candidat enregistré.',
      data: { id: updated.id, ...updated.data() },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyProfile(req, res, next) {
  try {
    const snap = await candidateRef(req.user.uid).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Profil candidat non créé.' });
    return success(res, { data: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

async function deleteMyProfile(req, res, next) {
  try {
    await candidateRef(req.user.uid).delete();
    return success(res, { message: 'Profil candidat supprimé.' });
  } catch (err) {
    return next(err);
  }
}

/**
 * Génère le CV structuré à partir du compte utilisateur + profil candidat.
 */
async function getMyCv(req, res, next) {
  try {
    const [userSnap, candidateSnap] = await Promise.all([
      db.collection('users').doc(req.user.uid).get(),
      candidateRef(req.user.uid).get(),
    ]);

    if (!userSnap.exists) return error(res, { statusCode: 404, message: 'Utilisateur introuvable.' });
    if (!candidateSnap.exists) {
      return error(res, {
        statusCode: 404,
        message: 'Profil candidat non créé. Complétez-le avant de générer le CV.',
      });
    }

    const cv = buildCv(userSnap.data(), candidateSnap.data());
    return success(res, { message: 'CV généré.', data: cv });
  } catch (err) {
    return next(err);
  }
}

module.exports = { upsertMyProfile, getMyProfile, deleteMyProfile, getMyCv, candidateRef };
