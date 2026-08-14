const { Router } = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const ctrl = require('../controllers/conversation.controller');

const router = Router();

router.use(requireAuth);

// IMPORTANT : route fixe avant la route paramétrée "/:id"
router.get('/mine', ctrl.listMyConversations);

router.get('/:id', ctrl.getConversation);
router.get('/:id/messages', ctrl.listMessages);
router.post(
  '/:id/messages',
  [body('content').trim().notEmpty().withMessage('Le message ne peut pas être vide.')],
  validate,
  ctrl.sendMessage
);
router.patch('/:id/read', ctrl.markAsRead);

module.exports = router;
