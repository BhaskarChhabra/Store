import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  customerPhone: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  status: {
    type: String,
    enum: ["pending", "picked-up", "cancelled", "rejected", "ready-to-bill"], 
    default: "pending"
  },
  orderSource: { type: String, enum: ["POS", "CUSTOMER_APP"], default: "CUSTOMER_APP" },
  priceAtSale: { type: Number, default: 0 },
  costPriceAtSale: { type: Number, default: 0 },
  
  // ✅ THE MISSING LINK: Invoice ID store karne ke liye
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", default: null }, 
  
  claimCode: String,
  pickupTime: String,
}, { timestamps: true });

export default mongoose.model("Reservation", reservationSchema);