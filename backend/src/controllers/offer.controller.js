const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { getCompanyOwnedByUser } = require('./company.controller');
const { analyzeOfferContent, OFFER_RISK_THRESHOLD } = require('../utils/fraudDetection.util');
const { createFraudLog } = require('../utils/fraudLog.util');
const { sendNotification } = require('../utils/notification.util');

/**
 * Quotas anti-spam (Niveau 2 de la cybersécurité, validés avec l'utilisateur) :
 *  - Compte non vérifié (pas d'IFU validé par un admin, ou pas de fiche du tout) : 5 offres / 24h
 *  - Compte entreprise vérifié (IFU validé par un admin)                        : 50 offres / 24h
 */
const QUOTA_NON_VERIFIE = 5;
const QUOTA_VERIFIE = 50;

/**
 * Collection "offers", doc ID auto-généré par Firestore.
 * Champs principaux :
 *  - companyId (= IFU), ownerId (uid)
 *  - titre, metier, description
 *  - zoneGeographique
 *  - typeContrat (CDI, CDD, Stage, Freelance...)
 *  - salaireMin, salaireMax
 *  - experienceRequise (années, nombre)
 *  - urgence : "urgent" | "normal"  (utilisé par le matching disponibilité)
 *  - competencesRequises (array)
 *  - statut : "active" | "fermee"
 */
function offersCollection() {
  return db.collection('offers');
}

async function createOffer(req, res, next) {
  try {
    // Double vérification anti-blacklist (en plus du blocage au login, au cas
    // où un token émis avant le blacklistage serait encore valide).
    const userSnap = await db.collection('users').doc(req.user.uid).get();
    if (userSnap.exists && userSnap.data().blacklisted) {
      return error(res, { statusCode: 403, message: 'Votre compte est bloqué.' });
    }

    // La fiche entreprise est désormais optionnelle (particuliers/petits
    // commerces autorisés à publier avec le simple rôle "entreprise").
    const company = await getCompanyOwnedByUser(req.user.uid);
    if (company && company.blacklisted) {
      return error(res, { statusCode: 403, message: 'Cette fiche entreprise est bloquée.' });
    }

    // --- Niveau 2 : quota anti-spam selon le statut de vérification ---
    const isVerified = !!(company && company.verified);
    const quotaLimit = isVerified ? QUOTA_VERIFIE : QUOTA_NON_VERIFIE;

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentSnap = await offersCollection()
      .where('ownerId', '==', req.user.uid)
      .where('createdAt', '>=', since)
      .get();

    if (recentSnap.size >= quotaLimit) {
      await createFraudLog({
        level: 2,
        type: 'volume_anormal',
        targetType: 'user',
        targetId: req.user.uid,
        ownerId: req.user.uid,
        details: { offresDernieres24h: recentSnap.size, quotaLimit, verified: isVerified },
      });
      return error(res, {
        statusCode: 429,
        message: `Limite de publication atteinte (${quotaLimit} offres / 24h). Ce volume a été signalé pour revue par notre équipe.`,
      });
    }

    const {
      titre,
      metier,
      description,
      zoneGeographique,
      typeContrat,
      salaireMin,
      salaireMax,
      experienceRequise,
      urgence,
      competencesRequises,
    } = req.body;

    // --- Niveau 1 : analyse automatique du contenu ---
    const { score, matchedKeywords, hasSuspiciousLinks } = analyzeOfferContent({
      titre,
      description,
      competencesRequises,
    });
    const statut = score >= OFFER_RISK_THRESHOLD ? 'en_revision' : 'active';

    const now = new Date();
    const data = {
      companyId: company ? company.id : null,
      ownerId: req.user.uid,
      titre,
      metier,
      description: description || null,
      zoneGeographique: zoneGeographique || null,
      typeContrat: typeContrat || null,
      salaireMin: salaireMin ?? null,
      salaireMax: salaireMax ?? null,
      experienceRequise: experienceRequise ?? 0,
      urgence: urgence === 'urgent' ? 'urgent' : 'normal',
      competencesRequises: competencesRequises || [],
      statut, // "active" | "en_revision" (masquée du public tant qu'un admin ne tranche pas)
      riskScore: score,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await offersCollection().add(data);

    if (statut === 'en_revision') {
      await createFraudLog({
        level: 1,
        type: 'contenu_suspect',
        targetType: 'offer',
        targetId: ref.id,
        ownerId: req.user.uid,
        details: { matchedKeywords, hasSuspiciousLinks, score },
      });

      // Notifie le recruteur (Phase 7 - simulation)
      await sendNotification({
        userId: req.user.uid,
        title: 'Offre en cours de revue',
        body: `Votre offre "${titre}" est en attente de validation avant publication.`,
        type: 'offre_en_revision',
        data: { offerId: ref.id },
      });
    }

    return success(res, {
      statusCode: 201,
      message:
        statut === 'active'
          ? 'Offre publiée.'
          : 'Offre reçue mais mise en attente de revue (contenu potentiellement suspect détecté).',
      data: { id: ref.id, ...data },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Liste les offres actives, avec filtres optionnels ?metier=&zone=
 */
async function listActiveOffers(req, res, next) {
  try {
    let query = offersCollection().where('statut', '==', 'active');

    if (req.query.metier) {
      query = query.where('metier', '==', req.query.metier);
    }
    if (req.query.zone) {
      query = query.where('zoneGeographique', '==', req.query.zone);
    }

    const snap = await query.get();
    const offers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    return success(res, { data: offers });
  } catch (err) {
    return next(err);
  }
}

async function getOfferById(req, res, next) {
  try {
    const snap = await offersCollection().doc(req.params.id).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Offre introuvable.' });
    return success(res, { data: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

async function listMyOffers(req, res, next) {
  try {
    const company = await getCompanyOwnedByUser(req.user.uid);
    if (!company) return success(res, { data: [] });

    const snap = await offersCollection().where('companyId', '==', company.id).get();
    const offers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    return success(res, { data: offers });
  } catch (err) {
    return next(err);
  }
}

async function assertOwnership(req) {
  const ref = offersCollection().doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) {
    const e = new Error('Offre introuvable.');
    e.statusCode = 404;
    throw e;
  }
  if (snap.data().ownerId !== req.user.uid) {
    const e = new Error("Vous n'êtes pas propriétaire de cette offre.");
    e.statusCode = 403;
    throw e;
  }
  return ref;
}

const EDITABLE_OFFER_FIELDS = [
  'titre',
  'metier',
  'description',
  'zoneGeographique',
  'typeContrat',
  'salaireMin',
  'salaireMax',
  'experienceRequise',
  'urgence',
  'competencesRequises',
  'statut', // permet de passer en "fermee"
];

async function updateOffer(req, res, next) {
  try {
    const ref = await assertOwnership(req);

    const updates = { updatedAt: new Date() };
    for (const field of EDITABLE_OFFER_FIELDS) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    await ref.update(updates);
    const updated = await ref.get();

    return success(res, { message: 'Offre mise à jour.', data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
}

async function deleteOffer(req, res, next) {
  try {
    const ref = await assertOwnership(req);
    await ref.delete();
    return success(res, { message: 'Offre supprimée.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createOffer,
  listActiveOffers,
  getOfferById,
  listMyOffers,
  updateOffer,
  deleteOffer,
  offersCollection,
};
