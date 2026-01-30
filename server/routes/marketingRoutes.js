import express from 'express';
import { getFlashSaleSuggestions } from '../controllers/marketingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected: Only you (the owner) can see these business insights
router.get('/suggestions', protect, getFlashSaleSuggestions);

export default router;
