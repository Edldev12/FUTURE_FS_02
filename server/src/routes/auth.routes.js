import express from "express";
import { loginAdmin } from "../controllers/auth.controller.js";
import authenticateAdmin from "../middleware/auth.middleware.js";

const router = express.Router();

// Public login
router.post("/login", loginAdmin);

// Protected current admin
router.get("/me", authenticateAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin,
  });
});

export default router;