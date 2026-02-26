import express from "express";
import { authRequired, requireRole } from "../middleware/auth.js";
import { Message } from "../models/Message.js";

const router = express.Router();

// Customer: get own conversation with admin
router.get("/customer", authRequired, requireRole("customer"), async (req, res) => {
  try {
    const messages = await Message.find({ customerId: req.user.id }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin: get conversation with a specific customer
router.get(
  "/customer/:customerId",
  authRequired,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { customerId } = req.params;
      const messages = await Message.find({ customerId }).sort({ createdAt: 1 });
      res.json(messages);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
