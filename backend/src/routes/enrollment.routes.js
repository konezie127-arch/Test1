const { Router } = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/enrollment.controller');

const router = Router();

router.use(requireAuth);

// IMPORTANT : routes fixes avant toute route paramétrée
router.get('/mine', requireRole('candidat'), ctrl.listMyEnrollments);
router.get('/training/:trainingId', requireRole('formateur'), ctrl.listTrainingEnrollments);
router.post('/:id/validate', requireRole('formateur'), ctrl.validateCompletion);

module.exports = router;
