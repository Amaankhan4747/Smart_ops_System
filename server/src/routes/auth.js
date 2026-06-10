import express from "express";
import { body } from "express-validator";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { signToken } from "../utils/token.js";
import { logActivity } from "../utils/activity.js";

const router = express.Router();

router.post(
  "/signup",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("department").optional().trim().isLength({ min: 2 })
  ],
  validate,
  async (req, res, next) => {
    try {
      const existing = await User.findOne({ email: req.body.email });
      if (existing) return res.status(409).json({ message: "Email is already registered" });

      const isFirstUser = (await User.countDocuments()) === 0;
      const user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        role: isFirstUser ? "admin" : "user",
        department: req.body.department || "Operations"
      });

      await logActivity({
        actor: user._id,
        action: "signed_up",
        entityType: "user",
        entityId: user._id,
        metadata: { role: user.role }
      });

      res.status(201).json({ token: signToken(user), user: user.safeProfile() });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select("+password");
      if (!user || !(await user.comparePassword(req.body.password))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      if (!user.isActive) return res.status(403).json({ message: "Account is inactive" });
      res.json({ token: signToken(user), user: user.safeProfile() });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user.safeProfile() });
});

export default router;
