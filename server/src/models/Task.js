import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    status: {
      type: String,
      enum: ["backlog", "todo", "in_progress", "blocked", "review", "done"],
      default: "todo"
    },
    priority: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    dueDate: { type: Date },
    department: { type: String, default: "Operations", trim: true },
    tags: [{ type: String, trim: true }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    watchers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
    completedAt: { type: Date }
  },
  { timestamps: true }
);

taskSchema.index({ title: "text", description: "text", tags: "text" });
taskSchema.index({ status: 1, priority: 1, dueDate: 1 });
taskSchema.index({ assignee: 1, status: 1 });

export default mongoose.model("Task", taskSchema);
