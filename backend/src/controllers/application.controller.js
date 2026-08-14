const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { sendNotification } = require('../utils/notification.util');

/**
 * Collection "applications" (candidatures), doc ID auto.
 * Flux de statuts validé avec l'utilisateur :
 *   envoyee -> vue -> preselection -> entretien -> acceptee / refusee
 * Le candidat peut à tout moment passer sa candidature à "retiree"
 * (tant qu'elle n'est pas déjà dans un état final).
 *
 * Choix par défaut (à ajuster si besoin) : pas d'ordre strict imposé côté
 * serveur pour les statuts recruteur (ex: passer directement de "envoyee" à
 * "entretien" est autorisé) — en pratique un recruteur peut vouloir sauter
 * des étapes. Seule règle dure : impossible de changer un statut déjà final.
 */
const TERMINAL_STATUSES = ['acceptee', 'refusee', 'retiree'];
const COMPANY_ALLOWED_STATUSES = ['vue', 'preselection', 'entretien', 'acceptee', 'refusee'];
const ALL_STATUSES = ['envoyee', ...COMPANY_ALLOWED_STATUSES, 'retiree'];

function applicationsCollection() {
  return db.collection('applications');
}

async function applyToOffer(req, res, next) {
  try {
    const offerId = req.params.id;
    const { message } = req.body;

    const offerSnap = await db.collection('offers').doc(offerId).get();
    if (!offerSnap.exists) return error(res, { statusCode: 404, message: 'Offre introuvable.' });

    const offer = offerSnap.data();
    if (offer.statut !== 'active') {
      return error(res, { statusCode: 400, message: "Cette offre n'accepte plus de candidatures." });
    }

    const candidateSnap = await db.collection('candidates').doc(req.user.uid).get();
    if (!candidateSnap.exists) {
      return error(res, { statusCode: 400, message: 'Complétez votre profil candidat avant de postuler.' });
    }

    const existing = await applicationsCollection()
      .where('offerId', '==', offerId)
      .where('candidateId', '==', req.user.uid)
      .limit(1)
      .get();
    if (!existing.empty) {
      return error(res, { statusCode: 409, message: 'Vous avez déjà postulé à cette offre.' });
    }

    const now = new Date();
    const data = {
      offerId,
      candidateId: req.user.uid,
      recruiterId: offer.ownerId,
      companyId: offer.companyId || null,
      statut: 'envoyee',
      message: message || null,
      statusHistory: [{ statut: 'envoyee', changedAt: now, changedBy: req.user.uid }],
      createdAt: now,
      updatedAt: now,
    };

    const ref = await applicationsCollection().add(data);

    // Crée automatiquement la conversation liée à cette candidature (Phase 4 - chat)
    await db
      .collection('conversations')
      .doc(ref.id)
      .set({
        applicationId: ref.id,
        offerId,
        candidateId: req.user.uid,
        recruiterId: offer.ownerId,
        createdAt: now,
        lastMessageAt: null,
        lastMessagePreview: null,
        candidateLastReadAt: null,
        recruiterLastReadAt: null,
      });

    // Notifie le recruteur (Phase 7 - simulation)
    await sendNotification({
      userId: offer.ownerId,
      title: 'Nouvelle candidature reçue',
      body: `Vous avez reçu une nouvelle candidature pour l'offre "${offer.titre}".`,
      type: 'candidature_recue',
      data: { applicationId: ref.id, offerId },
    });

    return success(res, {
      statusCode: 201,
      message: 'Candidature envoyée. Une conversation a été ouverte avec le recruteur.',
      data: { id: ref.id, ...data },
    });
  } catch (err) {
    return next(err);
  }
}

async function listMyApplications(req, res, next) {
  try {
    const snap = await applicationsCollection().where('candidateId', '==', req.user.uid).get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function listReceivedApplications(req, res, next) {
  try {
    let query = applicationsCollection().where('recruiterId', '==', req.user.uid);
    if (req.query.offerId) query = query.where('offerId', '==', req.query.offerId);

    const snap = await query.get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function getApplicationById(req, res, next) {
  try {
    const ref = applicationsCollection().doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Candidature introuvable.' });

    const app = snap.data();
    if (app.candidateId !== req.user.uid && app.recruiterId !== req.user.uid) {
      return error(res, { statusCode: 403, message: 'Accès refusé.' });
    }

    return success(res, { data: { id: snap.id, ...app } });
  } catch (err) {
    return next(err);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    const ref = applicationsCollection().doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Candidature introuvable.' });

    const app = snap.data();
    const { statut } = req.body;

    const isCandidate = app.candidateId === req.user.uid;
    const isRecruiter = app.recruiterId === req.user.uid;
    if (!isCandidate && !isRecruiter) return error(res, { statusCode: 403, message: 'Accès refusé.' });

    if (TERMINAL_STATUSES.includes(app.statut)) {
      return error(res, { statusCode: 400, message: 'Cette candidature est déjà dans un état final.' });
    }

    if (isCandidate && !isRecruiter) {
      if (statut !== 'retiree') {
        return error(res, {
          statusCode: 403,
          message: 'En tant que candidat, vous pouvez seulement retirer votre candidature ("retiree").',
        });
      }
    } else if (isRecruiter) {
      if (!COMPANY_ALLOWED_STATUSES.includes(statut)) {
        return error(res, {
          statusCode: 422,
          message: `Statut invalide. Valeurs possibles pour un recruteur : ${COMPANY_ALLOWED_STATUSES.join(', ')}.`,
        });
      }
    }

    const now = new Date();
    await ref.update({
      statut,
      updatedAt: now,
      statusHistory: [...(app.statusHistory || []), { statut, changedAt: now, changedBy: req.user.uid }],
    });

    // Notifie l'autre partie du changement de statut (Phase 7 - simulation)
    const notifyUserId = isRecruiter ? app.candidateId : app.recruiterId;
    await sendNotification({
      userId: notifyUserId,
      title: 'Mise à jour de candidature',
      body: isRecruiter
        ? `Votre candidature est passée au statut "${statut}".`
        : 'Le candidat a retiré sa candidature.',
      type: 'candidature_statut',
      data: { applicationId: ref.id, statut },
    });

    const updated = await ref.get();
    return success(res, { message: 'Statut mis à jour.', data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  applyToOffer,
  listMyApplications,
  listReceivedApplications,
  getApplicationById,
  updateApplicationStatus,
  applicationsCollection,
  ALL_STATUSES,
};
