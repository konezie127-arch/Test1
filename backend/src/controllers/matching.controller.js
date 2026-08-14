const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { computeMatchScore } = require('../utils/matching.util');
const { candidateRef } = require('./candidate.controller');
const { getCompanyOwnedByUser } = require('./company.controller');

/**
 * Renvoie les offres actives triées par score de matching décroissant
 * pour le candidat authentifié.
 * NB perf : lecture de toutes les offres actives puis scoring en mémoire.
 * Convient pour le volume actuel ; à revoir (ex: pré-filtrage, index dédié,
 * job de pré-calcul) si le nombre d'offres devient très important.
 */
async function getOffersForMe(req, res, next) {
  try {
    const candSnap = await candidateRef(req.user.uid).get();
    if (!candSnap.exists) {
      return error(res, { statusCode: 404, message: 'Complétez votre profil candidat avant de voir vos matchs.' });
    }
    const candidate = candSnap.data();

    const offersSnap = await db.collection('offers').where('statut', '==', 'active').get();
    const results = offersSnap.docs
      .map((d) => {
        const offer = { id: d.id, ...d.data() };
        const { total, breakdown } = computeMatchScore(candidate, offer);
        return { offer, score: total, breakdown };
      })
      .sort((a, b) => b.score - a.score);

    return success(res, { data: results });
  } catch (err) {
    return next(err);
  }
}

/**
 * Renvoie, pour une offre appartenant à l'entreprise authentifiée, la liste
 * des candidats triés par score de matching décroissant.
 */
async function getCandidatesForOffer(req, res, next) {
  try {
    const offerSnap = await db.collection('offers').doc(req.params.offerId).get();
    if (!offerSnap.exists) return error(res, { statusCode: 404, message: 'Offre introuvable.' });

    const offer = { id: offerSnap.id, ...offerSnap.data() };

    const company = await getCompanyOwnedByUser(req.user.uid);
    if (!company || company.id !== offer.companyId) {
      return error(res, { statusCode: 403, message: "Vous n'êtes pas propriétaire de cette offre." });
    }

    const candidatesSnap = await db.collection('candidates').get();
    const results = candidatesSnap.docs
      .map((d) => {
        const candidate = { id: d.id, ...d.data() };
        const { total, breakdown } = computeMatchScore(candidate, offer);
        return { candidate, score: total, breakdown };
      })
      .sort((a, b) => b.score - a.score);

    return success(res, { data: results });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getOffersForMe, getCandidatesForOffer };
