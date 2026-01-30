import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, default: "USER" },

  creditBalance: { type: Number, default: 0 },

  ledger: [
    {
      amount: Number,
      type: { type: String, enum: ["DEBIT", "CREDIT"] },
      note: String,
      date: { type: Date, default: Date.now },
    },
  ],

  createdAt: { type: Date, default: Date.now },
});

/* ✅ PRE-SAVE WITHOUT next() */
customerSchema.pre("save", async function () {
  // password change nahi hua → skip
  if (!this.isModified("password")) return;

  if (!this.password) {
    throw new Error("Password is required");
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;
