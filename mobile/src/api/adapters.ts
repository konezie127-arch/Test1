/**
 * The UI (screens/components/mock data) was designed against a French,
 * UI-friendly data shape (see src/data/mock*.ts). The real backend
 * (backend/src/controllers) uses its own Firestore schema. These adapters
 * translate backend responses into the shape the UI already understands, so
 * screens can consume live data without being rewritten field by field.
 */

function timeAgo(value: any): string {
  if (!value) return '';
  const date = value?._seconds ? new Date(value._seconds * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Hier';
  return `Il y a ${days} j`;
}

function toDateString(value: any): string {
  if (!value) return '';
  const date = value?._seconds ? new Date(value._seconds * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function adaptUser(user: any) {
  if (!user) return user;
  const [prenom, ...rest] = (user.fullName || '').split(' ');
  const phone = String(user.phone || '').replace(/^\+226/, '');
  return {
    id: user.id,
    prenom: prenom || user.fullName || '',
    nom: rest.join(' '),
    telephone: phone,
    ville: user.ville || '',
    typeProfile: user.activeRole || user.roles?.[0] || null,
    motDePasse: undefined,
    photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || '?')}&background=1A3A5C&color=fff`,
    dateInscription: toDateString(user.createdAt),
    email: user.email || null,
    roles: user.roles || [],
  };
}

function formatSalaire(min?: number | null, max?: number | null) {
  if (!min && !max) return 'Non précisé';
  if (min && max && min !== max) return `${min.toLocaleString()} - ${max.toLocaleString()} FCFA`;
  return `${(min || max)!.toLocaleString()} FCFA`;
}

export function adaptOffer(offer: any) {
  if (!offer) return offer;
  return {
    id: offer.id,
    entrepriseId: offer.companyId,
    ownerId: offer.ownerId,
    poste: offer.titre,
    metier: offer.metier,
    salaire: formatSalaire(offer.salaireMin, offer.salaireMax),
    niveauRequis: offer.experienceRequise ? `${offer.experienceRequise} an(s)` : 'Débutant',
    typeContrat: offer.typeContrat || 'Non précisé',
    description: offer.description || '',
    ville: offer.zoneGeographique || 'Non précisée',
    competencesRequises: offer.competencesRequises || [],
    urgence: offer.urgence || 'normal',
    datePublication: toDateString(offer.createdAt),
    dateLimite: '',
    statut: offer.statut === 'active' ? 'active' : offer.statut,
    scoreSecurite: Math.max(0, 100 - (offer.riskScore || 0)),
  };
}

export function adaptTraining(training: any) {
  if (!training) return training;
  return {
    id: training.id,
    formateurId: training.formateurId,
    titre: training.titre,
    domaine: training.categorie || 'Général',
    description: training.description || '',
    duree: training.dureeHeures ? `${training.dureeHeures} h` : '',
    prix: training.prix != null ? `${Number(training.prix).toLocaleString()} FCFA` : 'Non précisé',
    lieu: training.lieu || 'En ligne',
    nombreMaxApprenants: training.nombreMaxApprenants ?? null,
    nombreInscrits: training.nombreInscrits ?? 0,
    noteMoyenne: training.noteMoyenne ?? null,
    statut: training.statut === 'publiee' ? 'active' : 'complète',
    listeProgramme: (training.modules || []).map((m: any) => (typeof m === 'string' ? m : m.titre)),
  };
}

export function adaptNotification(n: any) {
  if (!n) return n;
  return {
    id: n.id,
    userId: n.userId,
    type: n.type,
    contenu: n.body || n.title || '',
    dateHeure: timeAgo(n.createdAt),
    lu: !!n.read,
  };
}

export function adaptApplication(app: any) {
  if (!app) return app;
  return {
    id: app.id,
    candidatId: app.candidateId,
    offreId: app.offerId,
    recruiterId: app.recruiterId,
    dateCandidature: toDateString(app.createdAt),
    statut: app.statut,
  };
}
