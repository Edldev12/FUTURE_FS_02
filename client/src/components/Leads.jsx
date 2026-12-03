
import { useState } from "react";
import ImportLeads from "./ImportLeads";
import "./Leads.css";

function exportLeadsToCSV(leads) {
  if (!leads || leads.length === 0) {
    alert("There are no leads to export.");
    return;
  }

  const headers = [
    "ID",
    "Name",
    "Email",
    "Phone",
    "Source",
    "Status",
    "Date Added",
  ];

  const escapeCSV = (value) => {
    const safeValue = String(value ?? "").replace(/"/g, '""');
    return `"${safeValue}"`;
  };

  const rows = leads.map((lead) => [
    lead.id,
    lead.name,
    lead.email,
    lead.phone,
    lead.source,
    lead.status,
    lead.created_at
      ? new Date(lead.created_at).toLocaleDateString()
      : "",
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "future-crm-leads.csv";
  link.click();

  URL.revokeObjectURL(url);
}

function Leads({
  leads,
  loading,
  error,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  paginatedLeads,
  leadsPerPage,
  setLeadsPerPage,
  currentPage,
  setCurrentPage,
  totalPages,
  onAddLead,
  onRefresh,
  onEditLead,
  onDeleteLead,
  onViewLead,
  onStatusChange,
  deletingLeadId,
}) {
  const [showImportModal, setShowImportModal] = useState(false);
  return (
    <div className="leads-page">
      <div className="leads-page-header">
        <div>
          <p className="welcome-label">WORKSPACE</p>
          <h1>All Leads</h1>
          <p>Manage and track all your client records.</p>
        </div>

        <div className="leads-page-actions">

          <button
            className="view-all-button"
            onClick={onRefresh}
            disabled={loading}
          >
            Refresh
          </button>
          <button
            className="view-all-button"
            onClick={() => exportLeadsToCSV(leads)}
            disabled={loading || leads.length === 0}
          >
            ↓ Export CSV
          </button>
          <button
            className="view-all-button"
            onClick={() => setShowImportModal(true)}
            disabled={loading}
          >
            ↑ Import CSV
          </button>
          <button className="add-lead-button" onClick={onAddLead}>
            + Add Lead
          </button>
        </div>
      </div>

      <div className="leads-summary">
        <div>
          <span>Total Leads</span>
          <strong>{loading ? "..." : leads.length}</strong>
        </div>
        <div>
          <span>New</span>
          <strong>
            {loading ? "..." : leads.filter((lead) => lead.status === "new").length}
          </strong>
        </div>
        <div>
          <span>Contacted</span>
          <strong>
            {loading ? "..." : leads.filter((lead) => lead.status === "contacted").length}
          </strong>
        </div>
        <div>
          <span>Converted</span>
          <strong>
            {loading ? "..." : leads.filter((lead) => lead.status === "converted").length}
          </strong>
        </div>
      </div>

      <section className="recent-leads all-leads-section">
        <div className="section-heading">
          <div>
            <h2>Lead Directory</h2>
            <p>Search, filter, and manage your leads.</p>
          </div>
        </div>

        <div className="lead-filters">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
          </select>
        </div>

        {error ? (
          <div className="empty-leads">
            <h3>Unable to load leads</h3>
            <p>Check your connection and try again.</p>
          </div>
        ) : loading ? (
          <div className="empty-leads">
            <h3>Loading leads...</h3>
          </div>
        ) : leads.length === 0 ? (
          <div className="empty-leads">
            <div className="empty-icon">♙</div>
            <h3>No leads found</h3>
            <p>Add your first lead to get started.</p>
          </div>
        ) : paginatedLeads.length === 0 ? (
          <div className="empty-leads">
            <h3>No matching leads</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="leads-table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Phone</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Date Added</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div className="lead-person">
                        <div className="lead-avatar">
                          {lead.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{lead.name}</strong>
                          <span>{lead.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{lead.phone || "—"}</td>
                    <td>{lead.source || "—"}</td>

                    <td>
                      <select
                        className={`status-select ${lead.status}`}
                        value={lead.status}
                        onChange={(event) =>
                          onStatusChange(lead, event.target.value)
                        }
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>

                    <td>
                      {lead.created_at
                        ? new Date(lead.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <div className="lead-action-buttons">
                        <button
                          className="edit-lead-button"
                          onClick={() => onEditLead(lead)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-lead-button"
                          onClick={() => onDeleteLead(lead)}
                          disabled={deletingLeadId === lead.id}
                        >
                          {deletingLeadId === lead.id ? "Deleting..." : "Delete"}
                        </button>

                        <button
                          className="view-lead-button"
                          onClick={() => onViewLead(lead)}
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <div className="pagination-size">
            <label>Rows per page:</label>
            <select
              value={leadsPerPage}
              onChange={(event) => {
                setLeadsPerPage(Number(event.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>

          <div className="pagination-controls">
            <span>
              Page {currentPage} of {totalPages || 1}
            </span>

            <button
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            <button
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </section>
      {showImportModal && (
        <ImportLeads
          onClose={() => setShowImportModal(false)}
          onImportComplete={onRefresh}
        />
      )}
    </div>
  );
}

export default Leads;
