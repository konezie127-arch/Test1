const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/user.controller');

const router = Router();

router.use(requireAuth);

router.get('/me', ctrl.getMe);

router.patch(
  '/me',
  [
    body('fullName').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
    body('email').optional().isEmail().withMessage('Email invalide.'),
  ],
  validate,
  ctrl.updateMe
);

router.delete('/me', ctrl.deleteMe);

router.post(
  '/me/roles',
  [body('role').notEmpty().withMessage('Le rôle est requis.')],
  validate,
  ctrl.addRole
);

router.patch(
  '/me/active-role',
  [body('role').notEmpty().withMessage('Le rôle est requis.')],
  validate,
  ctrl.switchActiveRole
);

module.exports = router;
