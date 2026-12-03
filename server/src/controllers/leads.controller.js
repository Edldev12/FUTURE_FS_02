
import pool from "../config/database.js";

const VALID_STATUSES = ["new", "contacted", "converted"];

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;

// CREATE LEAD
export const createLead = async (req, res) => {
  try {
    const { name, email, phone, source, status } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      status !== undefined &&
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead status.",
      });
    }

    if (
      (phone !== undefined && phone !== null &&
        typeof phone !== "string") ||
      (source !== undefined && source !== null &&
        typeof source !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone and source must be strings.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO leads (name, email, phone, source, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        name.trim(),
        normalizedEmail,
        phone?.trim() || null,
        source?.trim() || null,
        status || "new",
      ]
    );

    const [rows] = await pool.query(
      "SELECT * FROM leads WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Lead created successfully.",
      lead: rows[0],
    });
  } catch (error) {
    console.error("Create lead error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create lead.",
    });
  }
};

// GET ALL LEADS
export const getLeads = async (req, res) => {
  try {
    const [leads] = await pool.query(
      "SELECT * FROM leads ORDER BY created_at DESC"
    );

    return res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error("Get leads error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve leads.",
    });
  }
};

// GET SINGLE LEAD
export const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const [leads] = await pool.query(
      "SELECT * FROM leads WHERE id = ?",
      [Number(id)]
    );

    if (leads.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    return res.status(200).json({
      success: true,
      lead: leads[0],
    });
  } catch (error) {
    console.error("Get lead error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve lead.",
    });
  }
};

// UPDATE LEAD
export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, source, status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const fields = [];
    const values = [];

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name must be a non-empty string.",
        });
      }

      fields.push("name = ?");
      values.push(name.trim());
    }

    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !isValidEmail(email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
      }

      fields.push("email = ?");
      values.push(email.trim().toLowerCase());
    }

    if (phone !== undefined) {
      if (phone !== null && typeof phone !== "string") {
        return res.status(400).json({
          success: false,
          message: "Phone must be a string or null.",
        });
      }

      fields.push("phone = ?");
      values.push(phone?.trim() || null);
    }

    if (source !== undefined) {
      if (source !== null && typeof source !== "string") {
        return res.status(400).json({
          success: false,
          message: "Source must be a string or null.",
        });
      }

      fields.push("source = ?");
      values.push(source?.trim() || null);
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid lead status.",
        });
      }

      fields.push("status = ?");
      values.push(status);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    values.push(Number(id));

    const [result] = await pool.query(
      `UPDATE leads SET ${fields.join(", ")} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.query(
        "SELECT id FROM leads WHERE id = ?",
        [Number(id)]
      );

      if (existing.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Lead not found.",
        });
      }
    }

    const [updatedLeads] = await pool.query(
      "SELECT * FROM leads WHERE id = ?",
      [Number(id)]
    );

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully.",
      lead: updatedLeads[0],
    });
  } catch (error) {
    console.error("Update lead error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update lead.",
    });
  }
};

// DELETE LEAD
export const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const [result] = await pool.query(
      "DELETE FROM leads WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("Delete lead error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete lead.",
    });
  }
};
