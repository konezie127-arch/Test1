const { Router } = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const candidateRoutes = require('./candidate.routes');
const companyRoutes = require('./company.routes');
const offerRoutes = require('./offer.routes');
const matchingRoutes = require('./matching.routes');
const applicationRoutes = require('./application.routes');
const conversationRoutes = require('./conversation.routes');
const reportRoutes = require('./report.routes');
const adminRoutes = require('./admin.routes');
const trainingRoutes = require('./training.routes');
const transactionRoutes = require('./transaction.routes');
const enrollmentRoutes = require('./enrollment.routes');
const certificateRoutes = require('./certificate.routes');
const statsRoutes = require('./stats.routes');
const notificationRoutes = require('./notification.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/candidates', candidateRoutes);
router.use('/companies', companyRoutes);
router.use('/offers', offerRoutes);
router.use('/matching', matchingRoutes);
router.use('/candidatures', applicationRoutes);
router.use('/conversations', conversationRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);
router.use('/trainings', trainingRoutes);
router.use('/transactions', transactionRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/certificates', certificateRoutes);
router.use('/stats', statsRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
