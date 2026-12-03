
import "./LeadDetails.css";

function LeadDetails({ lead, onClose }) {
  if (!lead) return null;

  return (
    <div className="lead-details-overlay" onClick={onClose}>
      <section
        className="lead-details-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lead-details-header">
          <div>
            <p>CLIENT INFORMATION</p>
            <h2>Lead Details</h2>
          </div>

          <button
            className="lead-details-close"
            onClick={onClose}
            aria-label="Close lead details"
          >
            ×
          </button>
        </div>

        <div className="lead-details-profile">
          <div className="lead-details-avatar">
            {lead.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3>{lead.name}</h3>
            <p>{lead.email}</p>
          </div>
        </div>

        <div className="lead-details-information">
          <div>
            <span>Phone Number</span>
            <strong>{lead.phone || "Not provided"}</strong>
          </div>

          <div>
            <span>Lead Source</span>
            <strong>{lead.source || "Not provided"}</strong>
          </div>

          <div>
            <span>Status</span>
            <strong className={`status-badge ${lead.status}`}>
              {lead.status}
            </strong>
          </div>

          <div>
            <span>Date Added</span>
            <strong>
              {lead.created_at
                ? new Date(lead.created_at).toLocaleDateString()
                : "Not available"}
            </strong>
          </div>

          <div>
            <span>Lead ID</span>
            <strong>{lead.id}</strong>
          </div>
        </div>

        <div className="lead-details-footer">
          <button onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

export default LeadDetails;
