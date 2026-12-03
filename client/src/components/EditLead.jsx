
import { useState } from "react";
import { apiRequest } from "../services/api";
import "./AddLead.css";

function EditLead({ lead, onClose, onLeadUpdated }) {
  const [formData, setFormData] = useState({
    name: lead.name || "",
    email: lead.email || "",
    phone: lead.phone || "",
    source: lead.source || "",
    status: lead.status || "new",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiRequest(`/leads/${lead.id}`, {
        method: "PUT",
        body: formData,
      });

      onLeadUpdated();
      onClose();
    } catch (err) {
      setError(err.message || "Unable to update lead.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lead-modal-overlay" onClick={onClose}>
      <section
        className="lead-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lead-modal-header">
          <div>
            <h2>Edit Lead</h2>
            <p>Update this client's information.</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close form"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="lead-form-group">
            <label htmlFor="edit-lead-name">Full Name *</label>
            <input
              id="edit-lead-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="edit-lead-email">Email Address *</label>
            <input
              id="edit-lead-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="edit-lead-phone">Phone Number</label>
            <input
              id="edit-lead-phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="edit-lead-source">Lead Source</label>
            <input
              id="edit-lead-source"
              name="source"
              type="text"
              value={formData.source}
              onChange={handleChange}
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="edit-lead-status">Status</label>
            <select
              id="edit-lead-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="converted">Converted</option>
            </select>
          </div>

          {error && <p className="lead-form-error">{error}</p>}

          <div className="lead-form-actions">
            <button
              type="button"
              className="cancel-lead-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-lead-button"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Lead"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditLead;
