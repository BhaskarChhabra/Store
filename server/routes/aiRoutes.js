import express from "express";
import { generateMarketingContent } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protected: Only the owner should be able to use AI (to save your API costs!)
router.post("/generate", protect, generateMarketingContent);

export default router;