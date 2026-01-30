import express from "express";
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  settleCredit,
  getMyOrders,
  customerSignup, // Naya import
  customerLogin ,getCustomerProfile  // Naya import
} from "../controllers/customerController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/** --- PUBLIC ROUTES (No Token/Cookie Required) --- **/
// In routes par 'protect' mat lagana, warna user login hi nahi kar payega
router.post("/signup", customerSignup); 
router.post("/login", customerLogin);   

/** --- PROTECTED ROUTES (Requires Cookie) --- **/
// 'protect' middleware ensure karega ki sirf logged-in users hi access karein

// Customer specific route
router.get("/my-orders", protect, getMyOrders); 

// Admin/Owner management routes
router.get("/", protect, getCustomers);
router.post("/", protect, createCustomer);
router.put("/:id", protect, updateCustomer);
router.post("/settle", protect, settleCredit);
router.get("/profile", protect, getCustomerProfile);
export default router;