const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate.middleware');
const { BF_PHONE_REGEX } = require('../utils/phone.util');
const ctrl = require('../controllers/auth.controller');

const router = Router();

const phoneRule = body('phone')
  .matches(BF_PHONE_REGEX)
  .withMessage('Le numéro doit être au format +226XXXXXXXX.');

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Le nom complet est requis.'),
    phoneRule,
    body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères.'),
    body('email').optional().isEmail().withMessage('Email invalide.'),
    body('role').notEmpty().withMessage('Le rôle est requis (candidat, entreprise ou formateur).'),
  ],
  validate,
  ctrl.register
);

router.post(
  '/verify-registration-otp',
  [phoneRule, body('code').notEmpty().withMessage('Le code est requis.')],
  validate,
  ctrl.verifyRegistrationOtp
);

router.post(
  '/login',
  [phoneRule, body('password').notEmpty().withMessage('Le mot de passe est requis.')],
  validate,
  ctrl.login
);

router.post('/login-otp/request', [phoneRule], validate, ctrl.requestLoginOtp);

router.post(
  '/login-otp/verify',
  [phoneRule, body('code').notEmpty().withMessage('Le code est requis.')],
  validate,
  ctrl.verifyLoginOtp
);

router.post('/reset-password/request', [phoneRule], validate, ctrl.requestPasswordReset);

router.post(
  '/reset-password/confirm',
  [
    phoneRule,
    body('code').notEmpty().withMessage('Le code est requis.'),
    body('newPassword').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères.'),
  ],
  validate,
  ctrl.confirmPasswordReset
);

module.exports = router;
