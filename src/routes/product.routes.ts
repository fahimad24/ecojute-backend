import { Router } from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();

// Public
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin only
router.post('/', authenticate as any, authorize('ADMIN') as any, createProduct as any);
router.patch('/:id', authenticate as any, authorize('ADMIN') as any, updateProduct as any);
router.delete('/:id', authenticate as any, authorize('ADMIN') as any, deleteProduct as any);

export default router;
