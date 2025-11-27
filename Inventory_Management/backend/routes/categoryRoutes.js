import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../utils/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getCategories);
router.get('/:id', getCategory);

// Admin only routes
router.post(
  '/',
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    validate
  ],
  createCategory
);

router.put(
  '/:id',
  authorize('admin'),
  [
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
    validate
  ],
  updateCategory
);

router.delete('/:id', authorize('admin'), deleteCategory);

export default router;
