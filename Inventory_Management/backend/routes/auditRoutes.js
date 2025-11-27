import express from 'express';
import { getAuditLogs, getStockMovements } from '../controllers/auditController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/logs', authorize('admin'), getAuditLogs);
router.get('/stock-movements', getStockMovements);

export default router;
