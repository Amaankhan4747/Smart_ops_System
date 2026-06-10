import express from "express";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

function scopedTaskQuery(user) {
  if (user.role === "admin" || user.role === "manager") return {};
  return { $or: [{ owner: user._id }, { assignee: user._id }, { watchers: user._id }] };
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const scope = scopedTaskQuery(req.user);
    const [statusCounts, priorityCounts, overdue, recentActivity] = await Promise.all([
      Task.aggregate([{ $match: scope }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Task.aggregate([{ $match: scope }, { $group: { _id: "$priority", count: { $sum: 1 } } }]),
      Task.countDocuments({ ...scope, dueDate: { $lt: new Date() }, status: { $ne: "done" } }),
      Activity.find().populate("actor", "name role").sort({ createdAt: -1 }).limit(10)
    ]);

    res.json({
      statusCounts,
      priorityCounts,
      overdue,
      recentActivity,
      workflow: ["backlog", "todo", "in_progress", "blocked", "review", "done"]
    });
  } catch (error) {
    next(error);
  }
});

export default router;
