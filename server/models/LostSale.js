import mongoose from "mongoose";

const lostSaleSchema = new mongoose.Schema({
  searchTerm: { type: String, required: true },
  customerPhone: { type: String }, // Optional
  count: { type: Number, default: 1 },
  lastAttempt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("LostSale", lostSaleSchema);