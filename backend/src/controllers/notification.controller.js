const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');

function notificationsCollection() {
  return db.collection('notifications');
}

async function listMyNotifications(req, res, next) {
  try {
    const snap = await notificationsCollection()
      .where('userId', '==', req.user.uid)
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const ref = notificationsCollection().doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Notification introuvable.' });
    if (snap.data().userId !== req.user.uid) return error(res, { statusCode: 403, message: 'Accès refusé.' });

    await ref.update({ read: true, readAt: new Date() });
    return success(res, { message: 'Notification marquée comme lue.' });
  } catch (err) {
    return next(err);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    const snap = await notificationsCollection()
      .where('userId', '==', req.user.uid)
      .where('read', '==', false)
      .get();

    const batch = db.batch();
    const now = new Date();
    snap.docs.forEach((d) => batch.update(d.ref, { read: true, readAt: now }));
    await batch.commit();

    return success(res, { message: `${snap.size} notification(s) marquée(s) comme lue(s).` });
  } catch (err) {
    return next(err);
  }
}

/**
 * Enregistre un token FCM d'appareil. Pas encore utilisé activement
 * (simulation), mais structure prête pour brancher les vrais envois push
 * plus tard (voir src/utils/notification.util.js).
 */
async function registerDeviceToken(req, res, next) {
  try {
    const { token, platform } = req.body;
    await db.collection('device_tokens').doc(token).set({
      token,
      uid: req.user.uid,
      platform: platform || 'unknown',
      createdAt: new Date(),
    });

    return success(res, { message: 'Token enregistré.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listMyNotifications, markAsRead, markAllAsRead, registerDeviceToken, notificationsCollection };
