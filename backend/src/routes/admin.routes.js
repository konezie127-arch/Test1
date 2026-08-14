const { Router } = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/fraud.controller');

const router = Router();

/**
 * Toutes les routes ci-dessous exigent le rôle "admin" comme activeRole.
 * Rappel important : le rôle "admin" n'est PAS attribuable via les endpoints
 * publics /api/auth/register ou /api/users/me/roles (volontairement exclu
 * de VALID_ROLES). Pour créer le premier compte admin, il faut ajouter
 * manuellement "admin" au tableau `roles` du document Firestore de
 * l'utilisateur concerné (Firebase Console), puis appeler
 * PATCH /api/users/me/active-role avec { "role": "admin" }.
 */
router.use(requireAuth, requireRole('admin'));

router.get('/fraud-logs', ctrl.listFraudLogs);
router.patch('/fraud-logs/:id', ctrl.updateFraudLog);
router.post('/fraud-logs/:id/blacklist', ctrl.blacklistFromFraudLog);

router.get('/blacklist', ctrl.listBlacklist);
router.delete('/blacklist/:type/:id', ctrl.removeFromBlacklist);

router.patch('/companies/:id/verify', ctrl.verifyCompany);

module.exports = router;
