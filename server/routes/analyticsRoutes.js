import express from 'express';
import { 
  getSalesIntelligence, 
  getHistoricSales,
  getInventoryForecast // ✅ Naya AI controller function
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/analytics/business-intelligence
 * @desc    Get top performing products by units and profit
 * @access  Private (Owner Only)
 */
router.get('/business-intelligence', protect, getSalesIntelligence);

/**
 * @route   GET /api/analytics/historic-sales
 * @desc    Get date-wise sales/profit for Overall or Specific Product
 * @access  Private (Owner Only)
 * @query   range (1W, 1M, 1Y, MAX), productId (ID or 'OVERALL')
 */
router.get('/historic-sales', protect, getHistoricSales);

/**
 * @route   GET /api/analytics/forecast
 * @desc    Get AI-driven inventory demand prediction for a product
 * @access  Private (Owner Only)
 * @query   productId (Required)
 */
router.get('/forecast', protect, getInventoryForecast); // ✅ AI Oracle integration route

export default router;