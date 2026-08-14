const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { generatePaymentCode } = require('../utils/payment.util');
const logger = require('../utils/logger.util');
const { sendNotification } = require('../utils/notification.util');
const { trainingsCollection } = require('./training.controller');

/**
 * Commission validée avec l'utilisateur : le formateur reçoit 90% du prix,
 * la plateforme garde 10%.
 */
const COMMISSION_FORMATEUR_RATE = 0.9;

// Même durée de validité que l'OTP de la Phase 1, pour rester cohérent.
const PAYMENT_CODE_EXPIRES_MINUTES = 10;
const MAX_ATTEMPTS = 5;

const VALID_METHODS = ['orange_money', 'moov_money', 'wave'];

function transactionsCollection() {
  return db.collection('transactions');
}

function stripSensitive(doc) {
  const data = { id: doc.id, ...doc.data() };
  delete data.paymentCode;
  return data;
}

/**
 * Initie un paiement simulé. Génère un code de confirmation affiché en
 * terminal (comme l'OTP) — à remplacer plus tard par les vraies API
 * Orange Money / Moov Money / Wave.
 */
async function purchaseTraining(req, res, next) {
  try {
    const trainingSnap = await trainingsCollection().doc(req.params.id).get();
    if (!trainingSnap.exists) return error(res, { statusCode: 404, message: 'Formation introuvable.' });

    const training = trainingSnap.data();
    if (training.statut !== 'publiee') {
      return error(res, { statusCode: 400, message: "Cette formation n'est pas disponible à l'achat." });
    }

    const { methode, numeroTelephone } = req.body;

    const enrollmentId = `${req.params.id}_${req.user.uid}`;
    const enrollmentSnap = await db.collection('enrollments').doc(enrollmentId).get();
    if (enrollmentSnap.exists) {
      return error(res, { statusCode: 409, message: 'Vous avez déjà accès à cette formation.' });
    }

    const montant = training.prix;
    const montantFormateur = Math.round(montant * COMMISSION_FORMATEUR_RATE * 100) / 100;
    const commissionPlateforme = Math.round((montant - montantFormateur) * 100) / 100;

    const code = generatePaymentCode();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + PAYMENT_CODE_EXPIRES_MINUTES * 60 * 1000);

    const data = {
      trainingId: req.params.id,
      buyerId: req.user.uid,
      formateurId: training.formateurId,
      montant,
      montantFormateur,
      commissionPlateforme,
      methode,
      numeroTelephone: numeroTelephone || null,
      statut: 'en_attente', // en_attente | reussie | echouee
      paymentCode: code,
      paymentCodeExpiresAt: expiresAt,
      attempts: 0,
      createdAt: now,
      updatedAt: now,
      confirmedAt: null,
    };

    const ref = await transactionsCollection().add(data);

    // Simulation d'envoi du code de confirmation (remplacé en Phase 7 / intégration réelle)
    logger.logOtp(numeroTelephone || req.user.uid, code, `paiement_formation:${methode}`);

    const publicData = { id: ref.id, ...data };
    delete publicData.paymentCode;

    return success(res, {
      statusCode: 201,
      message: 'Paiement initié. Un code de confirmation a été envoyé (voir terminal).',
      data: publicData,
    });
  } catch (err) {
    return next(err);
  }
}

async function confirmPayment(req, res, next) {
  try {
    const ref = transactionsCollection().doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Transaction introuvable.' });

    const tx = snap.data();
    if (tx.buyerId !== req.user.uid) return error(res, { statusCode: 403, message: 'Accès refusé.' });
    if (tx.statut !== 'en_attente') {
      return error(res, { statusCode: 400, message: `Cette transaction est déjà "${tx.statut}".` });
    }

    if (tx.attempts >= MAX_ATTEMPTS) {
      await ref.update({ statut: 'echouee', updatedAt: new Date() });
      return error(res, { statusCode: 400, message: 'Trop de tentatives. Paiement annulé, veuillez recommencer.' });
    }

    const expiresAtMs = tx.paymentCodeExpiresAt.toDate
      ? tx.paymentCodeExpiresAt.toDate().getTime()
      : new Date(tx.paymentCodeExpiresAt).getTime();
    if (Date.now() > expiresAtMs) {
      await ref.update({ statut: 'echouee', updatedAt: new Date() });
      return error(res, { statusCode: 400, message: 'Le code a expiré. Veuillez relancer le paiement.' });
    }

    const { code } = req.body;
    if (code !== tx.paymentCode) {
      await ref.update({ attempts: tx.attempts + 1 });
      return error(res, { statusCode: 400, message: 'Code incorrect.' });
    }

    const now = new Date();
    await ref.update({ statut: 'reussie', confirmedAt: now, updatedAt: now });

    const enrollmentId = `${tx.trainingId}_${tx.buyerId}`;
    await db.collection('enrollments').doc(enrollmentId).set({
      trainingId: tx.trainingId,
      buyerId: tx.buyerId,
      transactionId: ref.id,
      enrolledAt: now,
      // "en_cours" jusqu'à validation manuelle du formateur (Phase 6),
      // qui déclenche l'émission du certificat.
      statut: 'en_cours',
      completedAt: null,
      validatedBy: null,
    });

    const updated = await ref.get();

    // Notifie l'acheteur et le formateur (Phase 7 - simulation)
    const trainingSnap = await trainingsCollection().doc(tx.trainingId).get();
    const trainingTitre = trainingSnap.exists ? trainingSnap.data().titre : 'la formation';

    await Promise.all([
      sendNotification({
        userId: tx.buyerId,
        title: 'Paiement confirmé',
        body: `Votre accès à "${trainingTitre}" est activé.`,
        type: 'paiement_confirme',
        data: { transactionId: ref.id, trainingId: tx.trainingId },
      }),
      sendNotification({
        userId: tx.formateurId,
        title: 'Nouvelle vente',
        body: `Votre formation "${trainingTitre}" vient d'être achetée.`,
        type: 'vente_formation',
        data: { transactionId: ref.id, trainingId: tx.trainingId },
      }),
    ]);

    return success(res, {
      message: 'Paiement confirmé. Vous avez maintenant accès à la formation.',
      data: stripSensitive(updated),
    });
  } catch (err) {
    return next(err);
  }
}

async function listMyTransactions(req, res, next) {
  try {
    const [asBuyer, asFormateur] = await Promise.all([
      transactionsCollection().where('buyerId', '==', req.user.uid).get(),
      transactionsCollection().where('formateurId', '==', req.user.uid).get(),
    ]);

    return success(res, {
      data: {
        achats: asBuyer.docs.map(stripSensitive),
        ventes: asFormateur.docs.map(stripSensitive),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  purchaseTraining,
  confirmPayment,
  listMyTransactions,
  transactionsCollection,
  COMMISSION_FORMATEUR_RATE,
  VALID_METHODS,
};
