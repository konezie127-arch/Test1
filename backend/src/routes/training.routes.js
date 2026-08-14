const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/training.controller');
const paymentCtrl = require('../controllers/payment.controller');
const { VALID_METHODS } = require('../controllers/payment.controller');

const router = Router();

// IMPORTANT : routes fixes avant la route paramétrée "/:id"
router.get('/', ctrl.listPublishedTrainings);
router.get('/mine', requireAuth, requireRole('formateur'), ctrl.listMyTrainings);

router.post(
  '/',
  requireAuth,
  requireRole('formateur'),
  [
    body('titre').trim().notEmpty().withMessage('Le titre est requis.'),
    body('prix').isFloat({ min: 0 }).withMessage('Le prix doit être un nombre positif.'),
  ],
  validate,
  ctrl.createTraining
);

router.get('/:id', ctrl.getTrainingById);
router.patch('/:id', requireAuth, requireRole('formateur'), ctrl.updateTraining);
router.delete('/:id', requireAuth, requireRole('formateur'), ctrl.deleteTraining);

router.post(
  '/:id/purchase',
  requireAuth,
  requireRole('candidat'),
  [body('methode').isIn(VALID_METHODS).withMessage('Méthode de paiement invalide.')],
  validate,
  paymentCtrl.purchaseTraining
);

module.exports = router;
