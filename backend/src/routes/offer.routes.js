const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/offer.controller');
const applicationCtrl = require('../controllers/application.controller');

const router = Router();

// Liste publique des offres actives (avec filtres optionnels ?metier=&zone=)
router.get('/', ctrl.listActiveOffers);

// IMPORTANT : "/mine" doit être déclaré avant "/:id" pour ne pas être
// interprété comme un ID d'offre par Express.
router.get('/mine', requireAuth, requireRole('entreprise'), ctrl.listMyOffers);

router.post(
  '/',
  requireAuth,
  requireRole('entreprise'),
  [
    body('titre').trim().notEmpty().withMessage('Le titre est requis.'),
    body('metier').trim().notEmpty().withMessage('Le métier est requis.'),
  ],
  validate,
  ctrl.createOffer
);

router.get('/:id', ctrl.getOfferById);
router.patch('/:id', requireAuth, requireRole('entreprise'), ctrl.updateOffer);
router.delete('/:id', requireAuth, requireRole('entreprise'), ctrl.deleteOffer);

// Postuler à une offre (Phase 4)
router.post(
  '/:id/apply',
  requireAuth,
  requireRole('candidat'),
  [body('message').optional().isString()],
  validate,
  applicationCtrl.applyToOffer
);

module.exports = router;
