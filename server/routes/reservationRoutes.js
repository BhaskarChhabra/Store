import express from "express";
import { 
  createReservation, 
  getReservations, // Yeh add karna hai
  completeReservation , discardReservation
} from "../controllers/reservationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Customer reservation create karega
router.post("/", createReservation);

// Protected: Owner sari reservations dekhega (FE is calling this)
router.get("/", protect, getReservations); 
// Protected: Owner reservation discard/delete karega
router.delete("/:id", protect, discardReservation);
// Protected: Owner pickup complete karega
router.patch("/:id/complete", protect, completeReservation);

export default router;