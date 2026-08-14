export function calculateMatchScore(candidat: any, offre: any): number {
  if (!candidat || !offre) return 0;

  let score = 0;

  // Métier (40 points)
  if (candidat.metier?.toLowerCase() === offre.poste?.toLowerCase()) {
    score += 40;
  } else if (
  offre.poste?.toLowerCase().includes(candidat.metier?.toLowerCase() || ''))
  {
    score += 20;
  }

  // Zone (20 points)
  if (
  candidat.zoneDeplacement === offre.ville ||
  candidat.ville === offre.ville)
  {
    score += 20;
  }

  // Salaire (20 points)
  const salaireCandidat = parseInt(
    candidat.salaireMinimum?.replace(/\D/g, '') || '0'
  );
  const salaireOffre = parseInt(offre.salaire?.replace(/\D/g, '') || '0');
  if (salaireOffre >= salaireCandidat) {
    score += 20;
  } else if (salaireOffre >= salaireCandidat * 0.8) {
    score += 10;
  }

  // Expérience (10 points)
  const expCandidat = parseInt(candidat.anneesExperience || '0');
  const expRequise = parseInt(offre.niveauRequis?.replace(/\D/g, '') || '0');
  if (expCandidat >= expRequise) {
    score += 10;
  }

  // Disponibilité (10 points)
  if (candidat.disponibilite === 'Immédiate') {
    score += 10;
  } else if (candidat.disponibilite === 'Dans 1 mois') {
    score += 5;
  }

  return Math.min(100, score);
}