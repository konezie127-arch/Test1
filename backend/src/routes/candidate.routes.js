const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/candidate.controller');

const router = Router();

router.use(requireAuth, requireRole('candidat'));

router.post(
  '/me',
  [
    body('anneesExperience').optional().isFloat({ min: 0 }).withMessage('anneesExperience doit être un nombre positif.'),
    body('disponibilite')
      .optional()
      .isIn(['immediate', 'sous_preavis'])
      .withMessage('disponibilite doit être "immediate" ou "sous_preavis".'),
  ],
  validate,
  ctrl.upsertMyProfile
);

router.get('/me', ctrl.getMyProfile);
router.delete('/me', ctrl.deleteMyProfile);
router.get('/me/cv', ctrl.getMyCv);

module.exports = router;
