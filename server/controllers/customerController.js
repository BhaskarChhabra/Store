import Customer from "../models/Customer.js";
import Log from "../models/Log.js"; 
import Reservation from "../models/Reservation.js"; // Zaroori import
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// JWT Generator
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// 1. CUSTOMER SIGNUP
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
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 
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
  console.log("--- LOGIN DEBUG START ---");
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email });

    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      console.log("DEBUG: Login failed - Invalid Credentials");
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createToken(customer._id);
    console.log("DEBUG: Token created for", customer.name);

    // Cookie Settings
    // customerController.js login logic
res.cookie('token', token, {
  httpOnly: true,
  secure: false,      // Localhost pe true mat karna
  sameSite: 'lax',    // Lax local development ke liye best hai
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',          // Taaki har route pe cookie mile
});
    console.log("DEBUG: Cookie attached to response");
    return res.json({ 
      user: { id: customer._id, name: customer.name, phone: customer.phone, role: 'USER' } 
    });
  } catch (error) {
    console.log("DEBUG: Server Error -", error.message);
    return res.status(500).json({ message: error.message });
  }
};
// 3. GET ALL CUSTOMERS (Admin View)
export const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const query = search ? {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ]
    } : {};
    
    const customers = await Customer.find(query).sort({ updatedAt: -1 }).limit(20);
    return res.json(customers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 4. CREATE CUSTOMER (Admin Quick Add)
export const createCustomer = async (req, res) => {
  try {
    const customer = await Customer.create(req.body);
    await Log.create({ type: 'CUSTOMER', msg: `Manual entry: ${customer.name}` });
    return res.status(201).json(customer);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// 5. UPDATE CUSTOMER
export const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!customer) return res.status(404).json({ message: "Not found" });
    return res.json(customer);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 6. SETTLE CREDIT (Udhaar Payment)
export const settleCredit = async (req, res) => {
  try {
    const { customerId, amountPaid, note } = req.body;
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Not found" });

    const payment = Number(amountPaid);
    customer.creditBalance -= payment;
    customer.ledger.push({
      amount: payment,
      type: 'CREDIT',
      note: note || "Payment Received",
      date: new Date()
    });

    await customer.save();
    await Log.create({ type: 'CUSTOMER', msg: `Payment of ₹${payment} from ${customer.name}` });
    return res.json({ success: true, customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 7. GET MY ORDERS (E-commerce Style)
export const getMyOrders = async (req, res) => {
  try {
    // Middleware se req.owner milta hai
    if (!req.owner) return res.status(401).json({ message: "Unauthorized" });

    const customer = await Customer.findById(req.owner._id);
    if (!customer) return res.status(404).json({ message: "Customer profile not found" });

    // Reservations filter by customer phone
    const orders = await Reservation.find({ 
      customerPhone: customer.phone 
    })
    .populate('product') 
    .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    console.error("Order fetch error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const getCustomerProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.owner._id);
    if (!customer) return res.status(404).json({ message: "Not found" });

    const orders = await Reservation.find({ customerPhone: customer.phone }).populate('product') || [];
    
    // SAFE FILTER: Agar ledger nahi hai toh empty array use karein
    const ledger = customer.ledger || []; 
    
    const activeOrders = orders.filter(o => o.status === 'pending');
    
    // SAFE LAST PAYMENT: Ledger check
    const lastPayment = ledger.filter(l => l.type === 'CREDIT').pop(); 
    
    const freqMap = {};
    orders.forEach(o => { 
      const name = o.product?.name;
      if(name) freqMap[name] = (freqMap[name] || 0) + 1;
    });
    const topProduct = Object.keys(freqMap).length > 0 
      ? Object.keys(freqMap).reduce((a, b) => freqMap[a] > freqMap[b] ? a : b) 
      : "None";

    return res.json({
      name: customer.name,
      creditBalance: customer.creditBalance || 0,
      orderCount: orders.length,
      activeOrders: activeOrders.length,
      lastPayment: lastPayment || null,
      topProduct,
      recentLedger: ledger.slice(-3) // Safe slice
    });
  } catch (error) {
    console.error("Profile Fetch Error:", error.message);
    return res.status(500).json({ message: error.message });
  }
};