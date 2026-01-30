import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  reservationId: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation" }, // Link to original order
  customerName: String,
  customerPhone: String,
  items: [{
    productId: mongoose.Schema.Types.ObjectId,
    name: String,       // Snapshot: Name at time of sale
    quantity: Number,
    price: Number,      // Snapshot: Price at time of sale
    total: Number
  }],
  totalAmount: Number,
  paymentMethod: String,
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Invoice", invoiceSchema);