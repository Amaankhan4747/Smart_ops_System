import "dotenv/config";
import { connectDb } from "../config/db.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

await connectDb();
await Promise.all([User.deleteMany({}), Task.deleteMany({})]);

const [admin, manager, user] = await User.create([
  { name: "Admin User", email: "admin@smartops.dev", password: "Password123", role: "admin", department: "Leadership" },
  { name: "Maya Manager", email: "manager@smartops.dev", password: "Password123", role: "manager", department: "Operations" },
  { name: "Uma User", email: "user@smartops.dev", password: "Password123", role: "user", department: "Support" }
]);

await Task.create([
  {
    title: "Prepare onboarding checklist",
    description: "Create the standard checklist for new support hires.",
    status: "in_progress",
    priority: "high",
    department: "Operations",
    owner: admin._id,
    assignee: manager._id,
    tags: ["onboarding", "process"],
    dueDate: new Date(Date.now() + 86400000 * 3)
  },
  {
    title: "Review customer escalation queue",
    description: "Summarize stuck tickets and assign follow-up owners.",
    status: "todo",
    priority: "critical",
    department: "Support",
    owner: manager._id,
    assignee: user._id,
    tags: ["support", "visibility"],
    dueDate: new Date(Date.now() + 86400000)
  }
]);

console.log("Seeded demo users:");
console.table([
  { email: admin.email, password: "Password123", role: admin.role },
  { email: manager.email, password: "Password123", role: manager.role },
  { email: user.email, password: "Password123", role: user.role }
]);
process.exit(0);
