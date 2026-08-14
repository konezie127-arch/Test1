const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { createFraudLog } = require('../utils/fraudLog.util');
const { sendSms } = require('../utils/sms.util');

// ---------------------------------------------------------------------------
// SIGNALEMENT UTILISATEUR (Niveau 2)
// ---------------------------------------------------------------------------
async function createReport(req, res, next) {
  try {
    const { targetType, targetId, motif, description } = req.body;

    let ownerId = null;
    if (targetType === 'offer') {
      const snap = await db.collection('offers').doc(targetId).get();
      if (!snap.exists) return error(res, { statusCode: 404, message: 'Offre introuvable.' });
      ownerId = snap.data().ownerId;
    } else {
      const snap = await db.collection('companies').doc(targetId).get();
      if (!snap.exists) return error(res, { statusCode: 404, message: 'Entreprise introuvable.' });
      ownerId = snap.data().ownerId;
    }

    const now = new Date();
    const reportData = {
      reporterId: req.user.uid,
      targetType,
      targetId,
      ownerId,
      motif: motif || null,
      description: description || null,
      createdAt: now,
    };
    const reportRef = await db.collection('reports').add(reportData);

    const fraudLog = await createFraudLog({
      level: 2,
      type: 'signalement_utilisateur',
      targetType,
      targetId,
      ownerId,
      details: { reportId: reportRef.id, motif, description, reporterId: req.user.uid },
    });

    return success(res, {
      statusCode: 201,
      message: 'Signalement enregistré, merci pour votre vigilance.',
      data: { report: { id: reportRef.id, ...reportData }, fraudLog },
    });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// ADMIN — JOURNAL DE FRAUDE
// ---------------------------------------------------------------------------
async function listFraudLogs(req, res, next) {
  try {
    let query = db.collection('fraud_logs').orderBy('createdAt', 'desc');
    if (req.query.status) query = query.where('status', '==', req.query.status);
    if (req.query.level) query = query.where('level', '==', Number(req.query.level));

    const snap = await query.get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function updateFraudLog(req, res, next) {
  try {
    const { status, adminNotes } = req.body;
    const ref = db.collection('fraud_logs').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Entrée introuvable.' });

    const updates = { reviewedAt: new Date(), reviewedBy: req.user.uid };
    if (status !== undefined) updates.status = status;
    if (adminNotes !== undefined) updates.adminNotes = adminNotes;

    await ref.update(updates);
    const updated = await ref.get();
    return success(res, { message: 'Entrée mise à jour.', data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// ADMIN — BLACKLIST (Niveau 3 : décision finale)
// ---------------------------------------------------------------------------
async function blacklistFromFraudLog(req, res, next) {
  try {
    const ref = db.collection('fraud_logs').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Entrée introuvable.' });

    const log = snap.data();
    if (!log.ownerId) {
      return error(res, { statusCode: 422, message: "Cette entrée n'est associée à aucun compte utilisateur." });
    }

    const now = new Date();
    await db.collection('users').doc(log.ownerId).update({
      blacklisted: true,
      blacklistedAt: now,
      updatedAt: now,
    });

    const companySnap = await db.collection('companies').where('ownerId', '==', log.ownerId).limit(1).get();
    if (!companySnap.empty) {
      await companySnap.docs[0].ref.update({ blacklisted: true, updatedAt: now });
    }

    await ref.update({ status: 'blacklisted', reviewedAt: now, reviewedBy: req.user.uid });

    // Informe l'utilisateur par SMS (Phase 7 - simulation) : il ne peut plus
    // se connecter pour voir une notification in-app, le SMS reste le seul
    // canal possible pour l'avertir.
    const userSnap = await db.collection('users').doc(log.ownerId).get();
    if (userSnap.exists && userSnap.data().phone) {
      await sendSms(
        userSnap.data().phone,
        "Votre compte SYMPACT a été suspendu suite à une violation des règles de la plateforme. Contactez le support pour plus d'informations."
      );
    }

    return success(res, {
      message: 'Compte mis en liste noire. La connexion est désormais bloquée pour cet utilisateur.',
    });
  } catch (err) {
    return next(err);
  }
}

async function listBlacklist(req, res, next) {
  try {
    const [usersSnap, companiesSnap] = await Promise.all([
      db.collection('users').where('blacklisted', '==', true).get(),
      db.collection('companies').where('blacklisted', '==', true).get(),
    ]);

    return success(res, {
      data: {
        users: usersSnap.docs.map((d) => ({
          id: d.id,
          fullName: d.data().fullName,
          phone: d.data().phone,
          blacklistedAt: d.data().blacklistedAt,
        })),
        companies: companiesSnap.docs.map((d) => ({
          id: d.id,
          nomEntreprise: d.data().nomEntreprise,
          ownerId: d.data().ownerId,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function removeFromBlacklist(req, res, next) {
  try {
    const { type, id } = req.params; // "user" | "company"
    if (!['user', 'company'].includes(type)) {
      return error(res, { statusCode: 422, message: 'type doit être "user" ou "company".' });
    }

    const collection = type === 'user' ? 'users' : 'companies';
    const ref = db.collection(collection).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Introuvable.' });

    await ref.update({ blacklisted: false, updatedAt: new Date() });
    return success(res, { message: 'Retiré de la liste noire.' });
  } catch (err) {
    return next(err);
  }
}

// ---------------------------------------------------------------------------
// ADMIN — VÉRIFICATION IFU
// ---------------------------------------------------------------------------
async function verifyCompany(req, res, next) {
  try {
    const ref = db.collection('companies').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Entreprise introuvable.' });

    if (!snap.data().ifu) {
      return error(res, { statusCode: 422, message: "Cette fiche n'a pas d'IFU renseigné, rien à vérifier." });
    }

    await ref.update({ verified: true, updatedAt: new Date() });
    return success(res, { message: 'Entreprise vérifiée. Son quota de publication est désormais étendu (50/24h).' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReport,
  listFraudLogs,
  updateFraudLog,
  blacklistFromFraudLog,
  listBlacklist,
  removeFromBlacklist,
  verifyCompany,
};
