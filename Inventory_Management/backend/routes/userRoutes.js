import express from 'express';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  getLoginHistory
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../utils/validator.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/', getUsers);
router.get('/login-history', getLoginHistory);
router.get('/:id', getUser);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'manager']).withMessage('Invalid role'),
    validate
  ],
  createUser
);

router.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('role').optional().isIn(['admin', 'manager']).withMessage('Invalid role'),
    validate
  ],
  updateUser
);

export default router;
