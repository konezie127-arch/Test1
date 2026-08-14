const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { trainingsCollection } = require('./training.controller');
const { createCertificateForEnrollment } = require('./certificate.controller');
const { sendNotification } = require('../utils/notification.util');

function enrollmentsCollection() {
  return db.collection('enrollments');
}

async function listMyEnrollments(req, res, next) {
  try {
    const snap = await enrollmentsCollection().where('buyerId', '==', req.user.uid).get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

/**
 * Liste les candidats inscrits à une formation, pour que le formateur
 * puisse valider leur complétion.
 */
async function listTrainingEnrollments(req, res, next) {
  try {
    const trainingSnap = await trainingsCollection().doc(req.params.trainingId).get();
    if (!trainingSnap.exists) return error(res, { statusCode: 404, message: 'Formation introuvable.' });
    if (trainingSnap.data().formateurId !== req.user.uid) {
      return error(res, { statusCode: 403, message: "Vous n'êtes pas propriétaire de cette formation." });
    }

    const snap = await enrollmentsCollection().where('trainingId', '==', req.params.trainingId).get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

/**
 * Le formateur valide manuellement qu'un candidat a terminé la formation
 * (décision validée avec l'utilisateur). Déclenche l'émission automatique
 * du certificat PDF/QR code (Phase 6).
 */
async function validateCompletion(req, res, next) {
  try {
    const ref = enrollmentsCollection().doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Inscription introuvable.' });

    const enrollment = snap.data();
    const trainingSnap = await trainingsCollection().doc(enrollment.trainingId).get();
    if (!trainingSnap.exists) return error(res, { statusCode: 404, message: 'Formation introuvable.' });
    if (trainingSnap.data().formateurId !== req.user.uid) {
      return error(res, { statusCode: 403, message: "Vous n'êtes pas propriétaire de cette formation." });
    }

    if (enrollment.statut === 'terminee') {
      return error(res, { statusCode: 400, message: 'Cette formation est déjà marquée comme terminée.' });
    }

    const now = new Date();
    await ref.update({ statut: 'terminee', completedAt: now, validatedBy: req.user.uid });

    const certificate = await createCertificateForEnrollment({
      enrollmentId: ref.id,
      training: trainingSnap.data(),
      trainingId: enrollment.trainingId,
      buyerId: enrollment.buyerId,
      formateurId: req.user.uid,
    });

    // Notifie le candidat (Phase 7 - simulation)
    await sendNotification({
      userId: enrollment.buyerId,
      title: 'Certificat émis',
      body: `Félicitations ! Votre certificat pour "${trainingSnap.data().titre}" est disponible.`,
      type: 'certificat_emis',
      data: { certificateCode: certificate.code },
    });

    return success(res, {
      message: 'Formation validée. Certificat émis.',
      data: {
        enrollment: { id: ref.id, ...enrollment, statut: 'terminee', completedAt: now },
        certificate,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listMyEnrollments, listTrainingEnrollments, validateCompletion, enrollmentsCollection };
