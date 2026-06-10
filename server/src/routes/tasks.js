import express from "express";
import multer from "multer";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { body, query } from "express-validator";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";
import { allowRoles, canEditTask, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logActivity } from "../utils/activity.js";
import { notifyUsers } from "../utils/notifications.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024 } });

const populateTask = [
  { path: "owner", select: "name email role department" },
  { path: "assignee", select: "name email role department" },
  { path: "watchers", select: "name email role department" },
  { path: "comments.author", select: "name email role department" }
];

function scopedTaskQuery(user) {
  if (user.role === "admin" || user.role === "manager") return {};
  return { $or: [{ owner: user._id }, { assignee: user._id }, { watchers: user._id }] };
}

router.get(
  "/",
  requireAuth,
  [
    query("status").optional().isIn(["backlog", "todo", "in_progress", "blocked", "review", "done"]),
    query("priority").optional().isIn(["low", "medium", "high", "critical"]),
    query("q").optional().trim(),
    query("assignee").optional().isMongoId()
  ],
  validate,
  async (req, res, next) => {
    try {
      const filter = { ...scopedTaskQuery(req.user) };
      if (req.query.status) filter.status = req.query.status;
      if (req.query.priority) filter.priority = req.query.priority;
      if (req.query.assignee) filter.assignee = req.query.assignee;
      if (req.query.q) filter.$text = { $search: req.query.q };

      const tasks = await Task.find(filter).populate(populateTask).sort({ updatedAt: -1 }).limit(100);
      res.json({ tasks });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/",
  requireAuth,
  allowRoles("admin", "manager"),
  [
    body("title").trim().isLength({ min: 3, max: 140 }),
    body("description").optional().trim().isLength({ max: 3000 }),
    body("status").optional().isIn(["backlog", "todo", "in_progress", "blocked", "review", "done"]),
    body("priority").optional().isIn(["low", "medium", "high", "critical"]),
    body("assignee").optional({ nullable: true }).isMongoId(),
    body("watchers").optional().isArray(),
    body("tags").optional().isArray()
  ],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.create({
        ...req.body,
        owner: req.user._id,
        completedAt: req.body.status === "done" ? new Date() : null
      });
      await logActivity({
        actor: req.user._id,
        action: "created_task",
        entityType: "task",
        entityId: task._id,
        metadata: { title: task.title }
      });
      await notifyUsers({
        recipients: [task.assignee],
        actor: req.user._id,
        task: task._id,
        type: "task_assigned",
        message: `You were assigned: ${task.title}`
      });
      res.status(201).json({ task: await task.populate(populateTask) });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/export/csv", requireAuth, async (req, res, next) => {
  try {
    const tasks = await Task.find(scopedTaskQuery(req.user)).populate(populateTask).sort({ updatedAt: -1 });
    const rows = tasks.map((task) => ({
      title: task.title,
      status: task.status,
      priority: task.priority,
      assignee: task.assignee?.email || "",
      department: task.department,
      dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : "",
      tags: task.tags.join("|"),
      description: task.description
    }));
    res.header("Content-Type", "text/csv");
    res.attachment("smart-operations-tasks.csv");
    res.send(stringify(rows, { header: true }));
  } catch (error) {
    next(error);
  }
});

router.post("/import/csv", requireAuth, allowRoles("admin", "manager"), upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "CSV file is required" });
    const rows = parse(req.file.buffer, { columns: true, skip_empty_lines: true, trim: true });
    const tasks = await Task.insertMany(
      rows.slice(0, 200).map((row) => ({
        title: row.title,
        description: row.description || "",
        status: row.status || "todo",
        priority: row.priority || "medium",
        department: row.department || "Operations",
        dueDate: row.dueDate ? new Date(row.dueDate) : undefined,
        tags: row.tags ? row.tags.split("|").map((tag) => tag.trim()).filter(Boolean) : [],
        owner: req.user._id
      })),
      { ordered: false }
    );
    await logActivity({
      actor: req.user._id,
      action: "imported_tasks_csv",
      entityType: "system",
      metadata: { count: tasks.length }
    });
    res.status(201).json({ imported: tasks.length });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, ...scopedTaskQuery(req.user) }).populate(populateTask);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const activities = await Activity.find({ entityType: "task", entityId: task._id })
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .limit(30);
    res.json({ task, activities });
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/:id",
  requireAuth,
  [
    body("title").optional().trim().isLength({ min: 3, max: 140 }),
    body("description").optional().trim().isLength({ max: 3000 }),
    body("status").optional().isIn(["backlog", "todo", "in_progress", "blocked", "review", "done"]),
    body("priority").optional().isIn(["low", "medium", "high", "critical"]),
    body("assignee").optional({ nullable: true }).isMongoId(),
    body("watchers").optional().isArray(),
    body("tags").optional().isArray()
  ],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task || !canEditTask(req.user, task)) return res.status(404).json({ message: "Task not found" });

      const before = { status: task.status, assignee: task.assignee?.toString(), priority: task.priority };
      const update = req.user.role === "user" ? { status: req.body.status } : req.body;
      Object.assign(task, update);
      if (req.body.status === "done" && task.status === "done") task.completedAt = task.completedAt || new Date();
      if (req.body.status && req.body.status !== "done") task.completedAt = null;
      await task.save();

      await logActivity({
        actor: req.user._id,
        action: "updated_task",
        entityType: "task",
        entityId: task._id,
        metadata: { before, after: { status: task.status, assignee: task.assignee?.toString(), priority: task.priority } }
      });
      await notifyUsers({
        recipients: [task.owner, task.assignee, ...(task.watchers || [])],
        actor: req.user._id,
        task: task._id,
        type: before.assignee !== task.assignee?.toString() ? "task_assigned" : "task_updated",
        message: `Task updated: ${task.title}`
      });
      res.json({ task: await task.populate(populateTask) });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/:id/comments",
  requireAuth,
  [body("body").trim().isLength({ min: 1, max: 1000 })],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task || !canEditTask(req.user, task)) return res.status(404).json({ message: "Task not found" });
      task.comments.push({ body: req.body.body, author: req.user._id });
      await task.save();
      await logActivity({ actor: req.user._id, action: "commented_on_task", entityType: "task", entityId: task._id });
      await notifyUsers({
        recipients: [task.owner, task.assignee, ...(task.watchers || [])],
        actor: req.user._id,
        task: task._id,
        type: "task_commented",
        message: `New comment on: ${task.title}`
      });
      res.status(201).json({ task: await task.populate(populateTask) });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
