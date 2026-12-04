import express from "express";
import { submitContactForm } from "../controllers/contact.controller.js";

const router = express.Router();

// Public endpoint — no admin authentication required
router.post("/", submitContactForm);

export default router;