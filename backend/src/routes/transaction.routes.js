const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/payment.controller');

const router = Router();

router.use(requireAuth);

router.get('/mine', ctrl.listMyTransactions);
router.post(
  '/:id/confirm',
  [body('code').notEmpty().withMessage('Le code de confirmation est requis.')],
  validate,
  ctrl.confirmPayment
);

module.exports = router;
