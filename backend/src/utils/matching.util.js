/**
 * Algorithme de matching — barème validé avec l'utilisateur :
 *   - Métier              : 40 pts (correspondance exacte, normalisée)
 *   - Zone géographique   : 20 pts (égalité, ou "indifférent"/"national" = plein score)
 *   - Salaire             : 20 pts si les fourchettes se chevauchent, sinon 0
 *   - Expérience          : 10 pts proportionnels : 10 × min(candidat/offre, 1)
 *                           (jamais 0 si candidat > 0 ; si l'offre n'exige pas
 *                           d'expérience minimale, score plein)
 *   - Disponibilité       : 10 pts selon la grille validée (voir plus bas)
 */

function normalize(str) {
  return (str || '')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // enlève les accents
}

const FLEXIBLE_ZONES = ['indifferent', 'national', 'toutes zones', 'tout le burkina'];

function scoreMetier(candidateMetier, offerMetier) {
  return normalize(candidateMetier) === normalize(offerMetier) && normalize(candidateMetier) !== '' ? 40 : 0;
}

function scoreZone(candidateZone, offerZone) {
  const cz = normalize(candidateZone);
  const oz = normalize(offerZone);
  if (FLEXIBLE_ZONES.includes(cz) || FLEXIBLE_ZONES.includes(oz)) return 20;
  return cz === oz && cz !== '' ? 20 : 0;
}

function scoreSalaire(candidatePretention, offerFourchette) {
  if (!candidatePretention || !offerFourchette) return 0;
  const { min: cMin, max: cMax } = candidatePretention;
  const { min: oMin, max: oMax } = offerFourchette;
  if ([cMin, cMax, oMin, oMax].some((v) => v === undefined || v === null)) return 0;

  const overlap = cMin <= oMax && oMin <= cMax;
  return overlap ? 20 : 0;
}

function scoreExperience(candidateYears, offerMinYears) {
  const cYears = Number(candidateYears) || 0;
  const oMin = Number(offerMinYears) || 0;

  if (oMin <= 0) return 10; // l'offre n'exige pas d'expérience minimale
  if (cYears <= 0) return 0;

  const ratio = Math.min(cYears / oMin, 1);
  return Math.round(ratio * 10 * 100) / 100; // arrondi à 2 décimales
}

/**
 * Grille disponibilité validée :
 *  - offre "urgent" + candidat "immediate"     -> 10
 *  - offre "urgent" + candidat "sous_preavis"  -> 0
 *  - offre "normal" + candidat "immediate"     -> 10
 *  - offre "normal" + candidat "sous_preavis"  -> 10
 */
function scoreDisponibilite(candidateDispo, offerUrgence) {
  const dispo = normalize(candidateDispo);
  const urgence = normalize(offerUrgence);

  if (urgence === 'urgent') {
    return dispo === 'immediate' ? 10 : 0;
  }
  // "normal" ou valeur non définie : pas de contrainte forte
  return 10;
}

/**
 * Calcule le score complet de matching entre un candidat et une offre.
 * @param {object} candidate - document Firestore de "candidates"
 * @param {object} offer - document Firestore de "offers"
 * @returns {{ total: number, breakdown: object }}
 */
function computeMatchScore(candidate, offer) {
  const metier = scoreMetier(candidate.metierRecherche, offer.metier);
  const zone = scoreZone(candidate.zoneGeographique, offer.zoneGeographique);
  const salaire = scoreSalaire(candidate.pretentionSalariale, {
    min: offer.salaireMin,
    max: offer.salaireMax,
  });
  const experience = scoreExperience(candidate.anneesExperience, offer.experienceRequise);
  const disponibilite = scoreDisponibilite(candidate.disponibilite, offer.urgence);

  const total = Math.round((metier + zone + salaire + experience + disponibilite) * 100) / 100;

  return {
    total,
    breakdown: { metier, zone, salaire, experience, disponibilite },
  };
}

module.exports = { computeMatchScore, scoreMetier, scoreZone, scoreSalaire, scoreExperience, scoreDisponibilite };
