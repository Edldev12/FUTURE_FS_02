
import { useState } from "react";
import { apiRequest } from "../services/api";
import "./AddLead.css";

function AddLead({ onClose, onLeadAdded }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    source: "",
    status: "new",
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
      await apiRequest("/leads", {
        method: "POST",
        body: formData,
      });

      onLeadAdded();
      onClose();
    } catch (err) {
      setError(err.message || "Unable to create lead.");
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
            <h2>Add New Lead</h2>
            <p>Enter the details of your new client.</p>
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
            <label htmlFor="lead-name">Full Name *</label>
            <input
              id="lead-name"
              name="name"
              type="text"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="lead-email">Email Address *</label>
            <input
              id="lead-email"
              name="email"
              type="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="lead-phone">Phone Number</label>
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="lead-source">Lead Source</label>
            <input
              id="lead-source"
              name="source"
              type="text"
              placeholder="e.g. Website, Facebook, Referral"
              value={formData.source}
              onChange={handleChange}
            />
          </div>

          <div className="lead-form-group">
            <label htmlFor="lead-status">Status</label>
            <select
              id="lead-status"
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
              {loading ? "Saving..." : "Save Lead"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default AddLead;
