import { Router } from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getMyOrders,
} from '../controllers/order.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();

// Authenticated user
router.get('/my-orders', authenticate as any, getMyOrders as any);
router.post('/', createOrder);

// Admin only
router.get('/', authenticate as any, authorize('ADMIN') as any, getAllOrders as any);
router.get('/:id', getOrderById);
router.patch('/:id/status', authenticate as any, authorize('ADMIN') as any, updateOrderStatus as any);
router.delete('/:id', authenticate as any, authorize('ADMIN') as any, deleteOrder as any);

export default router;
