import express from 'express';
import { getDailySummary, addExpense } from '../controllers/ledgerController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Both routes are protected because only the OWNER should manage money
router.get('/today', protect, getDailySummary);
router.post('/expense', protect, addExpense);

export default router;           