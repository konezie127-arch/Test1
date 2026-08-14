const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');

/**
 * Collection "trainings" (formations), doc ID auto.
 * Champs : titre, description, prix, categorie, niveau, dureeHeures,
 * modules (array de { titre, ordre }), formateurId, statut.
 * Décision validée : les modules n'ont qu'un titre pour l'instant (pas de
 * contenu/vidéo/fichier), c'est une simple table des matières.
 */
function trainingsCollection() {
  return db.collection('trainings');
}

const EDITABLE_FIELDS = ['titre', 'description', 'prix', 'categorie', 'niveau', 'dureeHeures', 'modules'];

function pickEditable(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

async function createTraining(req, res, next) {
  try {
    const data = pickEditable(req.body);
    const now = new Date();
    const training = {
      ...data,
      modules: data.modules || [],
      formateurId: req.user.uid,
      statut: 'publiee', // "publiee" | "brouillon"
      createdAt: now,
      updatedAt: now,
    };

    const ref = await trainingsCollection().add(training);
    return success(res, { statusCode: 201, message: 'Formation publiée.', data: { id: ref.id, ...training } });
  } catch (err) {
    return next(err);
  }
}

async function listPublishedTrainings(req, res, next) {
  try {
    let query = trainingsCollection().where('statut', '==', 'publiee');
    if (req.query.categorie) query = query.where('categorie', '==', req.query.categorie);
    if (req.query.niveau) query = query.where('niveau', '==', req.query.niveau);

    const snap = await query.get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function listMyTrainings(req, res, next) {
  try {
    const snap = await trainingsCollection().where('formateurId', '==', req.user.uid).get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function getTrainingById(req, res, next) {
  try {
    const snap = await trainingsCollection().doc(req.params.id).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Formation introuvable.' });
    return success(res, { data: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

async function assertOwnership(req) {
  const ref = trainingsCollection().doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) {
    const e = new Error('Formation introuvable.');
    e.statusCode = 404;
    throw e;
  }
  if (snap.data().formateurId !== req.user.uid) {
    const e = new Error("Vous n'êtes pas propriétaire de cette formation.");
    e.statusCode = 403;
    throw e;
  }
  return ref;
}

async function updateTraining(req, res, next) {
  try {
    const ref = await assertOwnership(req);
    const updates = { ...pickEditable(req.body), updatedAt: new Date() };
    if (req.body.statut && ['publiee', 'brouillon'].includes(req.body.statut)) {
      updates.statut = req.body.statut;
    }

    await ref.update(updates);
    const updated = await ref.get();
    return success(res, { message: 'Formation mise à jour.', data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
}

async function deleteTraining(req, res, next) {
  try {
    const ref = await assertOwnership(req);
    await ref.delete();
    return success(res, { message: 'Formation supprimée.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTraining,
  listPublishedTrainings,
  listMyTrainings,
  getTrainingById,
  updateTraining,
  deleteTraining,
  trainingsCollection,
};
