import Customer from "../models/Customer.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// JWT Generator
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// SIGNUP Logic
export const customerSignup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const existing = await Customer.findOne({ $or: [{ email }, { phone }] });
    
    if (existing) {
      return res.status(400).json({ message: "Email or Phone already registered" });
    }

    const customer = await Customer.create({ name, email, phone, password });
    const token = createToken(customer._id);

    // Set Cookie
    // customerController.js login logic
res.cookie('token', token, {
  httpOnly: true,
  secure: false,      // Localhost pe true mat karna
  sameSite: 'lax',    // Lax local development ke liye best hai
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',          // Taaki har route pe cookie mile
});

    return res.status(201).json({ 
      user: { id: customer._id, name, email, phone: customer.phone, role: 'USER' } 
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 2. CUSTOMER LOGIN
export const customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email });

    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createToken(customer._id);
    
    // Set Cookie
    // customerController.js login logic
res.cookie('token', token, {
  httpOnly: true,
  secure: false,      // Localhost pe true mat karna
  sameSite: 'lax',    // Lax local development ke liye best hai
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',          // Taaki har route pe cookie mile
});

    return res.json({ 
      user: { 
        id: customer._id, 
        name: customer.name, 
        email: customer.email,
        phone: customer.phone,
        role: 'USER'
      } 
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};