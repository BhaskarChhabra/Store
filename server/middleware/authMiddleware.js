import jwt from "jsonwebtoken";
import Owner from "../models/Owner.js";
import Customer from "../models/Customer.js";

/**
 * COOKIE-BASED AUTH MIDDLEWARE
 * Yeh middleware 'req.cookies' se token nikalta hai.
 */
export const protect = async (req, res, next) => {
  console.log("--- AUTH DEBUG START ---");
  console.log("Cookies Received:", req.cookies); // Step 1: Check if cookies exist

  try {
    const token = req.cookies?.token;

    if (!token) {
      console.log("DEBUG: No token found in cookies");
      return res.status(401).json({ message: "No session found, please login" });
    }

    console.log("DEBUG: Token found, verifying...");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("DEBUG: Token Decoded ID:", decoded.id); // Step 2: Check ID

    let user = await Owner.findById(decoded.id).select("-password") || 
               await Customer.findById(decoded.id).select("-password");

    if (!user) {
      console.log("DEBUG: User not found in DB for this ID");
      return res.status(401).json({ message: "User not found" });
    }

    console.log("DEBUG: User Authorized:", user.name);
    req.owner = user; 
    console.log("--- AUTH DEBUG SUCCESS ---");
    return next();
  } catch (error) {
    console.log("DEBUG: JWT Error -", error.message); // Step 3: Check expiry/tampering
    return res.status(401).json({ message: "Session invalid or expired" });
  }
};