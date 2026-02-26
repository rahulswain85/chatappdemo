import express from "express";
import { User } from "../models/User.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Get all customers - admin only
router.get("/customers", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const customers = await User.find({ role: "customer" })
      .select("_id name email createdAt")
      .sort({ createdAt: -1 });

    res.json(customers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
