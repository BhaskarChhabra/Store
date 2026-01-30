import mongoose from "mongoose";

const inventoryLogSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },

  actionType: {
    type: String,
    enum: ["ADD", "SALE", "ADJUST", "EXPIRED"],
    required: true
  },

  quantityChange: {
    type: Number,
    required: true
  },

  source: {
    type: String,
    enum: ["manual", "voice", "photo", "system"],
    default: "manual"
  },

  note: {
    type: String
  },

  timestamp: {
    type: Date,
    default: Date.now
  }
});

const InventoryLog = mongoose.model("InventoryLog", inventoryLogSchema);

export default InventoryLog;
