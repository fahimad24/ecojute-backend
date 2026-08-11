import { Router } from 'express';
import { getAdminStats, getRecentOrders } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();

router.get('/stats', authenticate as any, authorize('ADMIN') as any, getAdminStats as any);
router.get('/recent-orders', authenticate as any, authorize('ADMIN') as any, getRecentOrders as any);

export default router;
