import pool from "../config/database.js";

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const submitContactForm = async (req, res) => {
  let connection;

  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required.",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMessage = message.trim();

    // Validate field lengths
    if (normalizedName.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Name must not exceed 150 characters.",
      });
    }

    if (normalizedEmail.length > 150 ||
      !isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (normalizedMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must not exceed 2000 characters.",
      });
    }

    if (
      phone !== undefined &&
      phone !== null &&
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone must be a string.",
      });
    }

    const normalizedPhone = phone?.trim() || null;

    if (normalizedPhone && normalizedPhone.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Phone must not exceed 30 characters.",
      });
    }

    // Save lead and message together
    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [leadResult] = await connection.query(
      `INSERT INTO leads
       (name, email, phone, source, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        normalizedName,
        normalizedEmail,
        normalizedPhone,
        "website",
        "new",
      ]
    );

    const leadId = leadResult.insertId;

    await connection.query(
      `INSERT INTO lead_notes (lead_id, note)
       VALUES (?, ?)`,
      [
        leadId,
        `Website contact form message:\n${normalizedMessage}`,
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Your message has been submitted successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Contact form submission error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your message. Please try again.",
    });
  } finally {
    connection?.release();
  }
};