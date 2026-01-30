import express from 'express';
import { processQuickBill } from '../controllers/billingControllers.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/settle', protect, processQuickBill);

export default router;