const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { isValidIfu } = require('../utils/ifu.util');

/**
 * Collection "companies", doc ID = IFU (garantit nativement l'unicité de
 * l'IFU sans requête de vérification préalable, même logique que pour le
 * téléphone des utilisateurs en Phase 1).
 * Champ "ownerId" = uid du compte utilisateur (rôle "entreprise") propriétaire.
 */
function companyRef(ifu) {
  return db.collection('companies').doc(ifu);
}

async function getCompanyOwnedByUser(uid) {
  const snap = await db.collection('companies').where('ownerId', '==', uid).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

/**
 * Crée le profil entreprise/recruteur. Un utilisateur "entreprise" ne peut
 * avoir qu'une seule fiche (choix par défaut cohérent avec le modèle
 * "un utilisateur = une entité métier par rôle").
 *
 * IFU optionnel (décision validée) : la plateforme accepte aussi les
 * particuliers et petits commerces sans IFU. S'il est fourni, il doit être
 * valide et unique, et la fiche passe en attente de vérification par un
 * administrateur (Phase 3). Sans IFU, la fiche reste "non vérifiée" en
 * permanence — ça n'empêche pas de publier des offres, mais ça limite le
 * quota anti-spam (voir offer.controller.js).
 */
async function createMyCompany(req, res, next) {
  try {
    const { ifu, nomEntreprise, secteurActivite, zoneGeographique, description, siteWeb, taille } = req.body;

    let providedIfu = null;
    if (ifu !== undefined && ifu !== null && ifu !== '') {
      if (!isValidIfu(ifu)) {
        return error(res, { statusCode: 422, message: 'IFU invalide (7 à 15 chiffres attendus).' });
      }
      providedIfu = ifu;
    }

    const existingForUser = await getCompanyOwnedByUser(req.user.uid);
    if (existingForUser) {
      return error(res, {
        statusCode: 409,
        message: 'Vous avez déjà une fiche entreprise. Modifiez-la plutôt que d\'en créer une nouvelle.',
      });
    }

    let ref;
    if (providedIfu) {
      ref = companyRef(providedIfu);
      const snap = await ref.get();
      if (snap.exists) {
        return error(res, { statusCode: 409, message: 'Cet IFU est déjà enregistré par une autre entreprise.' });
      }
    } else {
      ref = db.collection('companies').doc(); // ID auto-généré pour les profils sans IFU
    }

    const now = new Date();
    const data = {
      ifu: providedIfu,
      ownerId: req.user.uid,
      nomEntreprise,
      secteurActivite: secteurActivite || null,
      zoneGeographique: zoneGeographique || null,
      description: description || null,
      siteWeb: siteWeb || null,
      taille: taille || null,
      // "verified" = validé par un administrateur (voir Phase 3 /api/admin/companies/:id/verify).
      // Ne se met plus à true automatiquement, même avec un IFU au bon format.
      verified: false,
      blacklisted: false,
      createdAt: now,
      updatedAt: now,
    };

    await ref.set(data);
    return success(res, {
      statusCode: 201,
      message: providedIfu
        ? 'Fiche entreprise créée. En attente de vérification de l\'IFU par un administrateur.'
        : 'Fiche recruteur créée (sans IFU). Un quota de publication réduit s\'applique tant qu\'aucun IFU n\'est vérifié.',
      data: { id: ref.id, ...data },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyCompany(req, res, next) {
  try {
    const company = await getCompanyOwnedByUser(req.user.uid);
    if (!company) return error(res, { statusCode: 404, message: 'Aucune fiche entreprise trouvée.' });
    return success(res, { data: company });
  } catch (err) {
    return next(err);
  }
}

async function updateMyCompany(req, res, next) {
  try {
    const company = await getCompanyOwnedByUser(req.user.uid);
    if (!company) return error(res, { statusCode: 404, message: 'Aucune fiche entreprise trouvée.' });

    const { nomEntreprise, secteurActivite, zoneGeographique, description, siteWeb, taille } = req.body;
    const updates = { updatedAt: new Date() };
    if (nomEntreprise !== undefined) updates.nomEntreprise = nomEntreprise;
    if (secteurActivite !== undefined) updates.secteurActivite = secteurActivite;
    if (zoneGeographique !== undefined) updates.zoneGeographique = zoneGeographique;
    if (description !== undefined) updates.description = description;
    if (siteWeb !== undefined) updates.siteWeb = siteWeb;
    if (taille !== undefined) updates.taille = taille;

    await companyRef(company.id).update(updates);
    const updated = await companyRef(company.id).get();

    return success(res, { message: 'Fiche entreprise mise à jour.', data: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
}

async function deleteMyCompany(req, res, next) {
  try {
    const company = await getCompanyOwnedByUser(req.user.uid);
    if (!company) return error(res, { statusCode: 404, message: 'Aucune fiche entreprise trouvée.' });

    await companyRef(company.id).delete();
    return success(res, { message: 'Fiche entreprise supprimée.' });
  } catch (err) {
    return next(err);
  }
}

async function getCompanyByIfu(req, res, next) {
  try {
    const snap = await companyRef(req.params.ifu).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Entreprise introuvable.' });
    return success(res, { data: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createMyCompany,
  getMyCompany,
  updateMyCompany,
  deleteMyCompany,
  getCompanyByIfu,
  getCompanyOwnedByUser,
  companyRef,
};
