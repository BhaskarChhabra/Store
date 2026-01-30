import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Customer from "./models/Customer.js";

console.log("🚀 Seed script started");

dotenv.config();

try {
  console.log("🔌 Connecting to DB...");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ DB connected");

  await Customer.deleteOne({ email: "abcd@gmail.com" });

  const hashedPassword = await bcrypt.hash("abcd", 10);

  const customer = await Customer.create({
    name: "Test Customer",
    email: "abcd@gmail.com",
    phone: "9999988888",
    password: hashedPassword
  });

  console.log("✅ Dummy customer created successfully:");
  console.log({
    email: customer.email,
    password: "abcd",
    phone: customer.phone
  });

  process.exit(0);
} catch (err) {
  console.error("❌ Seed error:", err);
  process.exit(1);
}
