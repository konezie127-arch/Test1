/**
 * Niveau 1 de détection : analyse automatique du texte de l'offre à la
 * création. Liste de mots-clés non exhaustive, pensée pour le contexte
 * burkinabè/francophone — à enrichir avec le temps (idéalement via un
 * fichier de config externalisé une fois qu'on aura des vrais cas remontés).
 */
const SUSPICIOUS_KEYWORDS = [
  'frais de dossier',
  'frais d\'inscription',
  'frais de formation obligatoire',
  'kit de démarrage payant',
  'paiement à l\'avance',
  'avance de fonds',
  'avancer de l\'argent',
  'virement avant',
  'deposer de l\'argent',
  'déposer de l\'argent',
  'western union',
  'moneygram',
  'numero de carte',
  'numéro de carte',
  'code otp',
  'code de verification',
  'garantie de gagner',
  'argent facile',
  'gain rapide',
  'devenir riche',
  'payer pour etre recrute',
  'payer pour être recruté',
  'payer pour postuler',
  'sans aucune experience salaire eleve',
];

const SUSPICIOUS_LINK_PATTERNS = [/bit\.ly/i, /tinyurl\.com/i, /is\.gd/i, /cutt\.ly/i, /shorte\.st/i];

const OFFER_RISK_THRESHOLD = 40;

function normalize(str) {
  return (str || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * @returns {{ score: number, matchedKeywords: string[], hasSuspiciousLinks: boolean }}
 */
function analyzeOfferContent({ titre, description, competencesRequises }) {
  const rawText = [titre, description, (competencesRequises || []).join(' ')].join(' ');
  const text = normalize(rawText);

  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => text.includes(normalize(kw)));
  const matchedLinks = SUSPICIOUS_LINK_PATTERNS.filter((re) => re.test(rawText));

  const score = Math.min(matchedKeywords.length * 20 + matchedLinks.length * 30, 100);

  return { score, matchedKeywords, hasSuspiciousLinks: matchedLinks.length > 0 };
}

module.exports = { analyzeOfferContent, SUSPICIOUS_KEYWORDS, OFFER_RISK_THRESHOLD };
