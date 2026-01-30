import express from 'express';
import { getLogs } from '../controllers/logController.js';

const router = express.Router();
router.get('/', getLogs); // Logic controller mein chala gaya

export default router;