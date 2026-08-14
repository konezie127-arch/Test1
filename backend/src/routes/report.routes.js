const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/fraud.controller');

const router = Router();

router.use(requireAuth);

router.post(
  '/',
  [
    body('targetType').isIn(['offer', 'company']).withMessage('targetType doit être "offer" ou "company".'),
    body('targetId').notEmpty().withMessage('targetId requis.'),
    body('motif').notEmpty().withMessage('Le motif du signalement est requis.'),
  ],
  validate,
  ctrl.createReport
);

module.exports = router;
