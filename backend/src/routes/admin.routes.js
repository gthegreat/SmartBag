import { Router } from 'express';
import { getAnalytics, getLiveSessions, getSalesSummary } from '../controllers/admin.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Protected for Admin and Employee roles
router.use(protect);
router.use(authorize('admin', 'employee'));

router.get('/analytics', getAnalytics);
router.get('/sessions', getLiveSessions);
router.get('/sales-summary', getSalesSummary);

export default router;
