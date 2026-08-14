const { Router } = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const ctrl = require('../controllers/certificate.controller');

const router = Router();

router.get('/mine', requireAuth, requireRole('candidat'), ctrl.listMyCertificates);

// Publiques (décision validée) : c'est ce que scanne le QR code, sans authentification.
router.get('/verify/:code', ctrl.verifyCertificate);
router.get('/:code/pdf', ctrl.downloadCertificatePdf);

module.exports = router;
