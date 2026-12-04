
import pool from "../config/database.js";

const isValidId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;

// GET NOTES FOR A LEAD
export const getLeadNotes = async (req, res) => {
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

    const [notes] = await pool.query(
      `SELECT id, lead_id, note, created_at
       FROM lead_notes
       WHERE lead_id = ?
       ORDER BY created_at DESC`,
      [Number(leadId)]
    );

    return res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    console.error("Get lead notes error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve lead notes.",
    });
  }
};

// ADD A NOTE TO A LEAD
export const createLeadNote = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { note } = req.body;

    if (!isValidId(leadId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    if (typeof note !== "string" || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Note is required.",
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
      `INSERT INTO lead_notes (lead_id, note)
       VALUES (?, ?)`,
      [Number(leadId), note.trim()]
    );

    const [notes] = await pool.query(
      `SELECT id, lead_id, note, created_at
       FROM lead_notes
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Note added successfully.",
      note: notes[0],
    });
  } catch (error) {
    console.error("Create lead note error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add lead note.",
    });
  }
};

// DELETE A NOTE
export const deleteLeadNote = async (req, res) => {
  try {
    const { leadId, noteId } = req.params;

    if (!isValidId(leadId) || !isValidId(noteId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead or note ID.",
      });
    }

    const [result] = await pool.query(
      `DELETE FROM lead_notes
       WHERE id = ? AND lead_id = ?`,
      [Number(noteId), Number(leadId)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully.",
    });
  } catch (error) {
    console.error("Delete lead note error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete lead note.",
    });
  }
};
