const { db } = require('../config/firebase');

/**
 * Collection "fraud_logs" — journal interne des fraudes.
 * Champs :
 *  - level      : 1 (contenu auto) | 2 (communauté/volume) | 3 (décision admin)
 *  - type       : "contenu_suspect" | "volume_anormal" | "signalement_utilisateur"
 *  - targetType : "offer" | "company" | "user"
 *  - targetId   : id de la cible
 *  - ownerId    : uid du compte concerné (recruteur), si connu
 *  - details    : objet libre (mots-clés détectés, motif de signalement, etc.)
 *  - status     : "open" | "reviewed" | "dismissed" | "blacklisted"
 *  - createdAt, reviewedAt, reviewedBy, adminNotes
 */
async function createFraudLog({ level, type, targetType, targetId, ownerId, details }) {
  const now = new Date();
  const data = {
    level,
    type,
    targetType,
    targetId,
    ownerId: ownerId || null,
    details: details || {},
    status: 'open',
    createdAt: now,
    reviewedAt: null,
    reviewedBy: null,
    adminNotes: null,
  };

  const ref = await db.collection('fraud_logs').add(data);
  return { id: ref.id, ...data };
}

module.exports = { createFraudLog };
