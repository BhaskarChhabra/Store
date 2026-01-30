import express from "express";
import Owner from "../models/Owner.js";

const router = express.Router();

router.post("/create-owner", async (req, res) => {
  try {
    const owner = await Owner.create({
      email: "owner@kirana.com",
      password: "123456"
    });

    res.json({
      message: "Owner created",
      owner
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
