import express from "express";
import { body } from "express-validator";
import User from "../models/User.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logActivity } from "../utils/activity.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true }).sort({ name: 1 });
    res.json({ users: users.map((user) => user.safeProfile()) });
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/:id/role",
  requireAuth,
  allowRoles("admin"),
  [body("role").isIn(["admin", "manager", "user"])],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
      if (!user) return res.status(404).json({ message: "User not found" });
      await logActivity({
        actor: req.user._id,
        action: "changed_user_role",
        entityType: "user",
        entityId: user._id,
        metadata: { role: user.role }
      });
      res.json({ user: user.safeProfile() });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
