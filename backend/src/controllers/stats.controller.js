const { db } = require('../config/firebase');
const { success } = require('../utils/response.util');
const { getCompanyOwnedByUser } = require('./company.controller');

const TREND_MONTHS = 6;

function groupBy(docs, field) {
  const counts = {};
  docs.forEach((d) => {
    const val = d.data()[field] || 'non_renseigne';
    counts[val] = (counts[val] || 0) + 1;
  });
  return counts;
}

function toMonthKey(value) {
  const d = value && value.toDate ? value.toDate() : new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Regroupe des documents par mois de création, sur les N derniers mois
 * (mois sans données inclus à 0, pour un graphique continu côté frontend).
 */
function monthlyTrend(docs, months = TREND_MONTHS) {
  const now = new Date();
  const keys = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }

  const counts = {};
  keys.forEach((k) => {
    counts[k] = 0;
  });

  docs.forEach((d) => {
    const key = toMonthKey(d.data().createdAt);
    if (counts[key] !== undefined) counts[key] += 1;
  });

  return keys.map((mois) => ({ mois, total: counts[mois] }));
}

/**
 * Rapport global du marché de l'emploi (profondeur "complète" validée avec
 * l'utilisateur : chiffres globaux + tendances mensuelles).
 * Accessible à tout utilisateur authentifié (candidat, entreprise,
 * formateur, admin) — décision par défaut, à restreindre si tu préfères
 * réserver ça à l'admin ou le rendre totalement public.
 */
async function getGlobalStats(req, res, next) {
  try {
    const [usersSnap, offersSnap, applicationsSnap, trainingsSnap, transactionsReussiesSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('offers').get(),
      db.collection('applications').get(),
      db.collection('trainings').get(),
      db.collection('transactions').where('statut', '==', 'reussie').get(),
    ]);

    const roleCounts = { candidat: 0, entreprise: 0, formateur: 0, admin: 0 };
    usersSnap.docs.forEach((d) => {
      (d.data().roles || []).forEach((r) => {
        if (roleCounts[r] !== undefined) roleCounts[r] += 1;
      });
    });

    const chiffreAffairesPlateforme = transactionsReussiesSnap.docs.reduce(
      (sum, d) => sum + (d.data().commissionPlateforme || 0),
      0
    );

    return success(res, {
      data: {
        utilisateurs: { total: usersSnap.size, parRole: roleCounts },
        offres: {
          total: offersSnap.size,
          parStatut: groupBy(offersSnap.docs, 'statut'),
          parMetier: groupBy(offersSnap.docs, 'metier'),
          parZone: groupBy(offersSnap.docs, 'zoneGeographique'),
        },
        candidatures: {
          total: applicationsSnap.size,
          parStatut: groupBy(applicationsSnap.docs, 'statut'),
        },
        formations: { total: trainingsSnap.size },
        paiements: {
          transactionsReussies: transactionsReussiesSnap.size,
          chiffreAffairesPlateforme: Math.round(chiffreAffairesPlateforme * 100) / 100,
        },
        tendances: {
          offresParMois: monthlyTrend(offersSnap.docs),
          candidaturesParMois: monthlyTrend(applicationsSnap.docs),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Stats propres à l'entreprise/recruteur authentifié.
 */
async function getMyCompanyStats(req, res, next) {
  try {
    const company = await getCompanyOwnedByUser(req.user.uid);

    const [offersSnap, applicationsSnap] = await Promise.all([
      db.collection('offers').where('ownerId', '==', req.user.uid).get(),
      db.collection('applications').where('recruiterId', '==', req.user.uid).get(),
    ]);

    const candidaturesParStatut = groupBy(applicationsSnap.docs, 'statut');
    const totalCandidatures = applicationsSnap.size;
    const accepteesCount = candidaturesParStatut.acceptee || 0;
    const tauxConversion = totalCandidatures
      ? Math.round((accepteesCount / totalCandidatures) * 10000) / 100
      : 0;

    return success(res, {
      data: {
        entreprise: company ? { nomEntreprise: company.nomEntreprise, verified: company.verified } : null,
        offres: { total: offersSnap.size, parStatut: groupBy(offersSnap.docs, 'statut') },
        candidatures: { total: totalCandidatures, parStatut: candidaturesParStatut, tauxConversionPourcent: tauxConversion },
        tendances: { offresParMois: monthlyTrend(offersSnap.docs) },
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Stats propres au candidat authentifié.
 */
async function getMyCandidateStats(req, res, next) {
  try {
    const [applicationsSnap, enrollmentsSnap] = await Promise.all([
      db.collection('applications').where('candidateId', '==', req.user.uid).get(),
      db.collection('enrollments').where('buyerId', '==', req.user.uid).get(),
    ]);

    const terminees = enrollmentsSnap.docs.filter((d) => d.data().statut === 'terminee').length;

    return success(res, {
      data: {
        candidatures: { total: applicationsSnap.size, parStatut: groupBy(applicationsSnap.docs, 'statut') },
        formations: { total: enrollmentsSnap.size, terminees },
        tendances: { candidaturesParMois: monthlyTrend(applicationsSnap.docs) },
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getGlobalStats, getMyCompanyStats, getMyCandidateStats };
