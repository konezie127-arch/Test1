const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/notification.controller');

const router = Router();

router.use(requireAuth);

router.get('/mine', ctrl.listMyNotifications);
router.patch('/read-all', ctrl.markAllAsRead);
router.patch('/:id/read', ctrl.markAsRead);
router.post(
  '/device-token',
  [body('token').notEmpty().withMessage('Le token est requis.')],
  validate,
  ctrl.registerDeviceToken
);

module.exports = router;
