
import express from "express";

import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "../controllers/leads.controller.js";

import {
  getLeadNotes,
  createLeadNote,
  deleteLeadNote,
} from "../controllers/notes.controller.js";

import {
  getLeadFollowups,
  createLeadFollowup,
  updateLeadFollowup,
  deleteLeadFollowup,
} from "../controllers/followups.controller.js";

import authenticateAdmin from "../middleware/auth.middleware.js";

const router = express.Router();

// All endpoints require admin authentication
router.use(authenticateAdmin);

// Lead endpoints
router.post("/", createLead);
router.get("/", getLeads);
router.get("/:id", getLeadById);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

// Lead notes endpoints
router.get("/:leadId/notes", getLeadNotes);
router.post("/:leadId/notes", createLeadNote);
router.delete("/:leadId/notes/:noteId", deleteLeadNote);

// Lead follow-up endpoints
router.get("/:leadId/followups", getLeadFollowups);
router.post("/:leadId/followups", createLeadFollowup);
router.put("/:leadId/followups/:followupId", updateLeadFollowup);
router.delete("/:leadId/followups/:followupId", deleteLeadFollowup);

export default router;
