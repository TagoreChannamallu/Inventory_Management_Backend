import express from 'express';
import {
  getProducts,
  getPublicProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkDeleteProducts,
  updateStock,
  getDashboardStats
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { body } from 'express-validator';
import { validate } from '../utils/validator.js';

const router = express.Router();

// Public route
router.get('/public', getPublicProducts);

// Protected routes
router.use(protect);

router.get('/stats/dashboard', getDashboardStats);
router.get('/', getProducts);
router.get('/:id', getProduct);

router.post(
  '/',
  upload.single('image'),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('sku').trim().notEmpty().withMessage('SKU is required'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('stock_quantity')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Stock quantity must be a non-negative integer'),
    body('category_id')
      .optional()
      .isInt()
      .withMessage('Category ID must be an integer'),
    validate
  ],
  createProduct
);

router.put(
  '/:id',
  upload.single('image'),
  [
    body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
    body('sku').optional().trim().notEmpty().withMessage('SKU cannot be empty'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('stock_quantity')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Stock quantity must be a non-negative integer'),
    validate
  ],
  updateProduct
);

router.delete('/:id', deleteProduct);
router.post('/bulk-delete', bulkDeleteProducts);

router.put(
  '/:id/stock',
  [
    body('quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be a positive integer'),
    body('movement_type')
      .isIn(['INCREMENT', 'DECREMENT'])
      .withMessage('Movement type must be INCREMENT or DECREMENT'),
    body('reason').trim().notEmpty().withMessage('Reason is required'),
    validate
  ],
  updateStock
);

export default router;
