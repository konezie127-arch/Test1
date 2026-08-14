const { db } = require('../config/firebase');
const logger = require('./logger.util');

/**
 * Collection "notifications" : historique interne, consultable via
 * GET /api/notifications/mine (utile même sans push, ex: web).
 *
 * Simulation (validé avec l'utilisateur) : on affiche la notification en
 * terminal au lieu d'appeler réellement Firebase Cloud Messaging. Le jour où
 * des tokens d'appareils réels seront enregistrés (voir
 * POST /api/notifications/device-token), il suffira de remplacer le bloc
 * `logger.info(...)` ci-dessous par un appel à
 * `admin.messaging().sendEachForMulticast(...)` avec les tokens de
 * l'utilisateur — le reste du code (déclenchement, contenu, stockage
 * Firestore) n'aura pas à changer.
 */
async function sendNotification({ userId, title, body, type, data }) {
  const now = new Date();
  const notif = {
    userId,
    title,
    body,
    type: type || 'general',
    data: data || {},
    read: false,
    readAt: null,
    createdAt: now,
  };

  const ref = await db.collection('notifications').add(notif);

  logger.info('\n========== NOTIFICATION PUSH SIMULÉE (SYMPACT) ==========');
  logger.info(`Utilisateur : ${userId}`);
  logger.info(`Titre       : ${title}`);
  logger.info(`Message     : ${body}`);
  logger.info('============================================================\n');

  return { id: ref.id, ...notif };
}

module.exports = { sendNotification };
