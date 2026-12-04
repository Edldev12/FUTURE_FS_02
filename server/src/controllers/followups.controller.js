
import pool from "../config/database.js";

const VALID_STATUSES = ["pending", "completed"];

const isValidId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;

const isValidDate = (date) => {
  if (typeof date !== "string" || !date.trim()) {
    return false;
  }

  const parsedDate = new Date(date);

  return !Number.isNaN(parsedDate.getTime());
};

// GET FOLLOW-UPS FOR A LEAD
export const getLeadFollowups = async (req, res) => {
  try {
    const { leadId } = req.params;

    if (!isValidId(leadId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const [leads] = await pool.query(
      "SELECT id FROM leads WHERE id = ?",
      [Number(leadId)]
    );

    if (leads.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    const [followups] = await pool.query(
      `SELECT *
       FROM lead_followups
       WHERE lead_id = ?
       ORDER BY followup_date ASC`,
      [Number(leadId)]
    );

    return res.status(200).json({
      success: true,
      count: followups.length,
      followups,
    });
  } catch (error) {
    console.error("Get follow-ups error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve follow-ups.",
    });
  }
};

// CREATE FOLLOW-UP
export const createLeadFollowup = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { followup_date, description } = req.body;

    if (!isValidId(leadId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    if (!isValidDate(followup_date)) {
      return res.status(400).json({
        success: false,
        message: "A valid follow-up date is required.",
      });
    }

    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Follow-up description is required.",
      });
    }

    const [leads] = await pool.query(
      "SELECT id FROM leads WHERE id = ?",
      [Number(leadId)]
    );

    if (leads.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO lead_followups
       (lead_id, followup_date, description)
       VALUES (?, ?, ?)`,
      [
        Number(leadId),
        new Date(followup_date),
        description.trim(),
      ]
    );

    const [followups] = await pool.query(
      "SELECT * FROM lead_followups WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Follow-up scheduled successfully.",
      followup: followups[0],
    });
  } catch (error) {
    console.error("Create follow-up error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to schedule follow-up.",
    });
  }
};

// UPDATE FOLLOW-UP STATUS
export const updateLeadFollowup = async (req, res) => {
  try {
    const { leadId, followupId } = req.params;
    const { status } = req.body;

    if (!isValidId(leadId) || !isValidId(followupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead or follow-up ID.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending or completed.",
      });
    }

    const [result] = await pool.query(
      `UPDATE lead_followups
       SET status = ?
       WHERE id = ? AND lead_id = ?`,
      [status, Number(followupId), Number(leadId)]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.query(
        `SELECT id FROM lead_followups
         WHERE id = ? AND lead_id = ?`,
        [Number(followupId), Number(leadId)]
      );

      if (existing.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Follow-up not found.",
        });
      }
    }

    const [followups] = await pool.query(
      "SELECT * FROM lead_followups WHERE id = ? AND lead_id = ?",
      [Number(followupId), Number(leadId)]
    );

    return res.status(200).json({
      success: true,
      message: "Follow-up status updated successfully.",
      followup: followups[0],
    });
  } catch (error) {
    console.error("Update follow-up error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update follow-up.",
    });
  }
};

// DELETE FOLLOW-UP
export const deleteLeadFollowup = async (req, res) => {
  try {
    const { leadId, followupId } = req.params;

    if (!isValidId(leadId) || !isValidId(followupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead or follow-up ID.",
      });
    }

    const [result] = await pool.query(
      `DELETE FROM lead_followups
       WHERE id = ? AND lead_id = ?`,
      [Number(followupId), Number(leadId)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Follow-up deleted successfully.",
    });
  } catch (error) {
    console.error("Delete follow-up error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete follow-up.",
    });
  }
};
