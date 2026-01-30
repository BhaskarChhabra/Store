import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from 'cookie-parser'; //
import connectDB from "./config/db.js";

// Route Imports
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import lostSaleRoutes from "./routes/lostSaleRoutes.js";
import marketingRoutes from './routes/marketingRoutes.js';
import ledgerRoutes from './routes/ledgerRoutes.js';
import aiRoutes from "./routes/aiRoutes.js";
import devRoutes from "./routes/dev.routes.js";
import billingRoutes from "./routes/billingRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import automationRoutes from './routes/automationRoutes.js'; 
import logRoutes from './routes/logRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();
connectDB();

const app = express();

// 1. CORS CONFIGURATION (Sabse Pehle)
// Isme 'credentials: true' aur exact origin hona bahut zaroori hai
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true, // Cookies allow karne ke liye
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Cookie'] 
}));

// 2. MIDDLEWARES
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser()); // JSON ke baad cookie-parser hona chahiye

// 3. API ROUTE REGISTRATIONS
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/lost-sales", lostSaleRoutes);
app.use('/api/marketing', marketingRoutes);
app.use("/api/ledger", ledgerRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/dev", devRoutes);
app.use("/api/billing", billingRoutes);

// Customer Routes (Auth aur Orders isi mein managed hain)
app.use("/api/customers", customerRoutes);
app.use('/api/analytics', analyticsRoutes); // YEH LINE ADD KAREIN
app.use('/api/automation', automationRoutes);
app.use('/api/logs', logRoutes); 

// 4. HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "Server running fine 🚀",
    timestamp: new Date(),
    cookies: req.cookies ? "Active" : "Not Detected" // Debugging ke liye
  });
});

// 5. ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.stack);
  // 'return' lagayein taaki execution ruk jaye
  return res.status(500).json({ 
    message: "Something went wrong on the server!", 
    error: err.message 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SERVER READY ON PORT: ${PORT}`);
});