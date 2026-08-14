const { Router } = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/matching.controller');

const router = Router();

router.use(requireAuth);

// Candidat : voir les offres qui me correspondent, triées par score
router.get('/offers-for-me', requireRole('candidat'), ctrl.getOffersForMe);

// Entreprise : voir les candidats qui correspondent à une de mes offres
router.get('/offers/:offerId/candidates', requireRole('entreprise'), ctrl.getCandidatesForOffer);

module.exports = router;
