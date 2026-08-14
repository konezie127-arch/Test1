const { Router } = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/stats.controller');

const router = Router();

router.use(requireAuth);

router.get('/global', requireRole('admin'), ctrl.getGlobalStats);
router.get('/my-company', requireRole('entreprise'), ctrl.getMyCompanyStats);
router.get('/my-candidate', requireRole('candidat'), ctrl.getMyCandidateStats);

module.exports = router;
