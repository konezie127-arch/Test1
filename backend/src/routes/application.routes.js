const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/application.controller');

const router = Router();

router.use(requireAuth);

// IMPORTANT : routes fixes avant la route paramétrée "/:id"
router.get('/mine', requireRole('candidat'), ctrl.listMyApplications);
router.get('/received', requireRole('entreprise'), ctrl.listReceivedApplications);

router.get('/:id', ctrl.getApplicationById);

router.patch(
  '/:id/status',
  [body('statut').notEmpty().withMessage('Le statut est requis.')],
  validate,
  ctrl.updateApplicationStatus
);

module.exports = router;
