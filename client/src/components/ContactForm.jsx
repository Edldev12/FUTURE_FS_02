
import { useState } from "react";
import "./ContactForm.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send your message.");
      }

      setSuccess("Thank you! Your message has been sent successfully.");
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="contact-page">
      <section className="contact-card">
        <div className="contact-brand">
          <div className="brand-icon">F</div>
          <span>Future CRM</span>
        </div>

        <div className="contact-heading">
          <p className="contact-label">GET IN TOUCH</p>
          <h1>Let's work together</h1>
          <p>
            Have a question or need our services? Send us a message and
            we'll get back to you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="contact-form">
          <label htmlFor="contact-name">Full name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label htmlFor="contact-phone">Phone number (optional)</label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            placeholder="+251..."
            value={formData.phone}
            onChange={handleChange}
            maxLength={30}
          />

          <label htmlFor="contact-message">Your message</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="How can we help you?"
            value={formData.message}
            onChange={handleChange}
            maxLength={2000}
            rows={5}
            required
          />

          {success && (
            <p className="contact-success" role="status">{success}</p>
          )}

          {error && (
            <p className="contact-error" role="alert">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>

        <p className="contact-footer">
          <a href="/">Admin login</a>
          <span>Future CRM · Client Lead Management System</span>
        </p>
      </section>
    </main>
  );
}

export default ContactForm;
