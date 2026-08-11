import { Router } from 'express';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();

// Public
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

// Admin only
router.post('/', authenticate as any, authorize('ADMIN') as any, createCategory as any);
router.patch('/:id', authenticate as any, authorize('ADMIN') as any, updateCategory as any);
router.delete('/:id', authenticate as any, authorize('ADMIN') as any, deleteCategory as any);

export default router;
