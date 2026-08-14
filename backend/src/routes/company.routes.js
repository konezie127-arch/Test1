const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/company.controller');

const router = Router();

// IMPORTANT : les routes fixes ("/me") doivent être déclarées AVANT la route
// paramétrée ("/:ifu"), sinon Express interpréterait "me" comme une valeur d'IFU.
router.post(
  '/me',
  requireAuth,
  requireRole('entreprise'),
  [
    body('nomEntreprise').trim().notEmpty().withMessage("Le nom de l'entreprise (ou du recruteur) est requis."),
    body('ifu').optional({ checkFalsy: true }).isString(),
  ],
  validate,
  ctrl.createMyCompany
);

router.get('/me', requireAuth, requireRole('entreprise'), ctrl.getMyCompany);
router.patch('/me', requireAuth, requireRole('entreprise'), ctrl.updateMyCompany);
router.delete('/me', requireAuth, requireRole('entreprise'), ctrl.deleteMyCompany);

// Consultation publique d'une fiche entreprise par IFU (ex: avant de postuler)
router.get('/:ifu', ctrl.getCompanyByIfu);

module.exports = router;
