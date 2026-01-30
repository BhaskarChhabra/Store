import mongoose from "mongoose";
import dotenv from "dotenv";
import Owner from "./models/Owner.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding ✅");

    const adminEmail = "admin@kirana.com"
    const adminPassword = "admin";

    if (!adminEmail || !adminPassword) {
      throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD missing in .env");
    }

    // Check if admin already exists
    const existingAdmin = await Owner.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("Admin already exists ✅");
      process.exit(0);
    }

    // Create admin
    const admin = await Owner.create({
      email: adminEmail,
      password: adminPassword, // 🔥 hash automatically via pre-save hook
    });

    console.log("Admin seeded successfully 🎉");
    console.log({
      id: admin._id,
      email: admin.email,
    });

    process.exit(0);
  } catch (error) {
    console.error("Admin seeding failed ❌", error.message);
    process.exit(1);
  }
};

seedAdmin();
