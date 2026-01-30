import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { logLostSale, getLostSalesReport } from "../controllers/LostSaleController.js";
const router = express.Router();

// POST /api/lost-sales -> Customer logs a missed item
router.post("/", logLostSale);

// GET /api/lost-sales/report -> Owner views the list on Dashboard
router.get("/report", protect, getLostSalesReport);

export default router;