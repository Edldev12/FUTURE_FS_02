
import express from "express";

import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "../controllers/leads.controller.js";

import authenticateAdmin from "../middleware/auth.middleware.js";

const router = express.Router();

// All lead endpoints require admin authentication
router.use(authenticateAdmin);

// Create a lead
router.post("/", createLead);

// Get all leads
router.get("/", getLeads);

// Get one lead
router.get("/:id", getLeadById);

// Update a lead
router.put("/:id", updateLead);

// Delete a lead
router.delete("/:id", deleteLead);

export default router;
