import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    brand: { type: String, default: "Generic" }, // NEW
    image: { type: String }, 
    description: { type: String }, // NEW: For professional preview
    specs: { // NEW: Flexible Key-Value specifications
        weight: { type: String },
        dimensions: { type: String },
        material: { type: String },
        keyFeatures: [{ type: String }] // Professional bullet points
    },
    hsnCode: { type: String, required: true, default: "0000" },
    gstPercent: {
      type: Number,
      required: true,
      enum: [0, 0.05, 0.12, 0.18, 0.28],
      default: 0.18 
    },
    price: { type: Number, required: true },
    costPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 0 },
    unit: {
      type: String,
      enum: ["pcs", "kg", "litre", "meter"],
      default: "pcs"
    },
    lowStockThreshold: { type: Number, default: 5 },
    expiryDate: { type: Date },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;