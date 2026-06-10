import express from "express";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate("actor", "name role")
      .populate("task", "title status priority")
      .sort({ createdAt: -1 })
      .limit(30);
    const unread = await Notification.countDocuments({ recipient: req.user._id, readAt: null });
    res.json({ notifications, unread });
  } catch (error) {
    next(error);
  }
});

router.patch("/read", requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, readAt: null }, { readAt: new Date() });
    res.json({ message: "Notifications marked as read" });
  } catch (error) {
    next(error);
  }
});

export default router;
