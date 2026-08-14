/**
 * Génère un CV structuré (JSON) à partir des infos du compte utilisateur
 * et du profil candidat. Choix (par défaut, à ajuster si besoin) :
 * on renvoie un objet structuré consommable par le frontend pour affichage
 * ou export, plutôt qu'un PDF — l'export PDF avec mise en page (comme les
 * certificats de la Phase 6) pourra être ajouté plus tard si tu le souhaites.
 */
function buildCv(user, candidate) {
  return {
    identite: {
      nomComplet: user.fullName,
      telephone: user.phone,
      email: user.email || null,
      zoneGeographique: candidate.zoneGeographique || null,
    },
    metierRecherche: candidate.metierRecherche || null,
    anneesExperience: candidate.anneesExperience ?? 0,
    disponibilite: candidate.disponibilite || null,
    pretentionSalariale: candidate.pretentionSalariale || null,
    competences: candidate.competences || [],
    langues: candidate.langues || [],
    experiences: (candidate.experiences || []).slice().sort((a, b) => {
      // Les expériences les plus récentes en premier (dateDebut décroissante)
      return new Date(b.dateDebut || 0) - new Date(a.dateDebut || 0);
    }),
    formations: candidate.formations || [],
    genereLe: new Date().toISOString(),
  };
}

module.exports = { buildCv };
