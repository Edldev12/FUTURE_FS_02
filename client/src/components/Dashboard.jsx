
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import AddLead from "./AddLead";
import EditLead from "./EditLead";
import LeadDetails from "./LeadDetails";
import Leads from "./Leads";
import Analytics from "./Analytics";
import Settings from "./Settings";
import "./Dashboard.css";

function Dashboard({ admin, onLogout, theme, onThemeChange }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [deletingLeadId, setDeletingLeadId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailsLead, setDetailsLead] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [leadsPerPage, setLeadsPerPage] = useState(5);
  const [activePage, setActivePage] = useState("overview");

  useEffect(() => {
    let isMounted = true;

    const fetchLeads = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest("/leads");

        if (isMounted) {
          setLeads(data.leads || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load leads.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLeads();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);
  const handleDeleteLead = async (lead) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${lead.name}?`
    );

    if (!confirmed) return;

    setDeletingLeadId(lead.id);
    setError("");

    try {
      await apiRequest(`/leads/${lead.id}`, {
        method: "DELETE",
      });

      setRefreshKey((key) => key + 1);
    } catch (err) {
      setError(err.message || "Unable to delete lead.");
    } finally {
      setDeletingLeadId(null);
    }
  };
  const totalLeads = leads.length;

  const handleStatusChange = async (lead, newStatus) => {
    if (lead.status === newStatus) return;

    setError("");

    try {
      await apiRequest(`/leads/${lead.id}`, {
        method: "PUT",
        body: { status: newStatus },
      });

      setRefreshKey((key) => key + 1);
    } catch (err) {
      setError(err.message || "Unable to update lead status.");
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      lead.name?.toLowerCase().includes(search) ||
      lead.email?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" || lead.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
  const sortedLeads = [...filteredLeads].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.created_at) - new Date(b.created_at);

      case "name-asc":
        return a.name.localeCompare(b.name);

      case "name-desc":
        return b.name.localeCompare(a.name);

      case "newest":
      default:
        return new Date(b.created_at) - new Date(a.created_at);
    }
  });

  const totalPages = Math.ceil(sortedLeads.length / leadsPerPage);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex = (safeCurrentPage - 1) * leadsPerPage;

  const paginatedLeads = sortedLeads.slice(
    startIndex,
    startIndex + leadsPerPage
  );
  const newLeads = leads.filter(
    (lead) => lead.status === "new"
  ).length;

  const contactedLeads = leads.filter(
    (lead) => lead.status === "contacted"
  ).length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "converted"
  ).length;




  const stats = [
    {
      title: "Total Leads",
      value: totalLeads,
      description: "All registered leads",
      icon: "♙",
      color: "blue",
    },
    {
      title: "New Leads",
      value: newLeads,
      description: "Awaiting contact",
      icon: "✚",
      color: "purple",
    },
    {
      title: "Contacted",
      value: contactedLeads,
      description: "Leads contacted",
      icon: "✉",
      color: "orange",
    },
    {
      title: "Converted",
      value: convertedLeads,
      description: "Successful conversions",
      icon: "✓",
      color: "green",
    },
  ];

  return (
    <div className={`dashboard ${theme === "dark" ? "dark-theme" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">F</div>
          <span>Future CRM</span>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-heading">WORKSPACE</p>

          <button
            type="button"
            className={`nav-link ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
          >
            <span>▦</span> Overview
          </button>

          <button
            type="button"
            className={`nav-link ${activePage === "leads" ? "active" : ""}`}
            onClick={() => setActivePage("leads")}
          >
            <span>♙</span> Leads
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === "analytics" ? "active" : ""}`}
            onClick={() => setActivePage("analytics")}
          >
            <span>▥</span> Analytics
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === "settings" ? "active" : ""}`}
            onClick={() => setActivePage("settings")}
          >
            <span>⚙</span> Settings
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {admin.name?.charAt(0).toUpperCase() || "A"}
            </div>

            <div>
              <strong>{admin.name}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="logout-button" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-label">CLIENT MANAGEMENT</p>
            <h2>Dashboard</h2>
          </div>

          <div className="header-admin">
            <div className="user-avatar">
              {admin.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <span>{admin.name}</span>
          </div>
        </header>

        <section className="dashboard-content" id="overview">
          {activePage === "leads" ? (
            <Leads
              leads={leads}
              loading={loading}
              error={error}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
              paginatedLeads={paginatedLeads}
              leadsPerPage={leadsPerPage}
              setLeadsPerPage={setLeadsPerPage}
              currentPage={safeCurrentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
              onAddLead={() => setIsAddLeadOpen(true)}
              onRefresh={() => setRefreshKey((key) => key + 1)}
              onEditLead={setSelectedLead}
              onDeleteLead={handleDeleteLead}
              onViewLead={setDetailsLead}
              onStatusChange={handleStatusChange}
              deletingLeadId={deletingLeadId}
            />
          ) : activePage === "analytics" ? (
            <Analytics leads={leads} loading={loading} />
          ) : activePage === "settings" ? (
            <Settings
              admin={admin}
              onLogout={onLogout}
              theme={theme}
              onThemeChange={onThemeChange}
            />
          ) : (
            <>
              <div className="welcome-section">
                <div>
                  <p className="welcome-label">OVERVIEW</p>
                  <h1>Welcome back, {admin.name}!</h1>
                  <p>
                    Here's what's happening with your clients today.
                  </p>
                </div>

                <div className="welcome-icon">✦</div>
              </div>

              {error && (
                <div className="dashboard-error">
                  <p>{error}</p>
                  <button
                    onClick={() =>
                      setRefreshKey((key) => key + 1)
                    }
                  >
                    Try Again
                  </button>
                </div>
              )}

              <section className="stats-grid">
                {stats.map((stat) => (
                  <article className="stat-card" key={stat.title}>
                    <div className="stat-card-top">
                      <span>{stat.title}</span>
                      <span className={`stat-icon ${stat.color}`}>
                        {stat.icon}
                      </span>
                    </div>

                    <h2>{loading ? "..." : stat.value}</h2>

                    <p>{stat.description}</p>
                  </article>
                ))}
              </section>


              <section className="recent-leads" id="leads">
                <div className="section-heading">
                  <div>
                    <h2>Recent Leads</h2>
                    <p>Your latest client records.</p>
                  </div>

                  <div className="lead-header-actions">
                    <button
                      className="add-lead-button"
                      onClick={() => setIsAddLeadOpen(true)}
                    >
                      + Add Lead
                    </button>

                    <button
                      className="view-all-button"
                      onClick={() =>
                        setRefreshKey((key) => key + 1)
                      }
                      disabled={loading}
                    >
                      Refresh
                    </button>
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
                                  handleStatusChange(lead, event.target.value)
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
                                  onClick={() => setSelectedLead(lead)}
                                >
                                  Edit
                                </button>

                                <button
                                  className="delete-lead-button"
                                  onClick={() => handleDeleteLead(lead)}
                                  disabled={deletingLeadId === lead.id}
                                >
                                  {deletingLeadId === lead.id ? "Deleting..." : "Delete"}
                                </button>
                                <button
                                  className="view-lead-button"
                                  onClick={() => setDetailsLead(lead)}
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
                      Page {safeCurrentPage} of {totalPages || 1}
                    </span>

                    <button
                      onClick={() => setCurrentPage((page) => page - 1)}
                      disabled={safeCurrentPage === 1}
                    >
                      Previous
                    </button>

                    <button
                      onClick={() => setCurrentPage((page) => page + 1)}
                      disabled={safeCurrentPage >= totalPages}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </section>

      </main>


      <nav className="mobile-bottom-nav">
        <button
          type="button"
          className={activePage === "overview" ? "active" : ""}
          onClick={() => setActivePage("overview")}
        >
          <span>▦</span>
          <small>Overview</small>
        </button>

        <button
          type="button"
          className={activePage === "leads" ? "active" : ""}
          onClick={() => setActivePage("leads")}
        >
          <span>♙</span>
          <small>Leads</small>
        </button>

        <button
          type="button"
          className={activePage === "analytics" ? "active" : ""}
          onClick={() => setActivePage("analytics")}
        >
          <span>▥</span>
          <small>Analytics</small>
        </button>

        <button
          type="button"
          className={activePage === "settings" ? "active" : ""}
          onClick={() => setActivePage("settings")}
        >
          <span>⚙</span>
          <small>Settings</small>
        </button>
      </nav>

      {
        isAddLeadOpen && (
          <AddLead
            onClose={() => setIsAddLeadOpen(false)}
            onLeadAdded={() =>
              setRefreshKey((key) => key + 1)
            }
          />
        )
      }
      {
        selectedLead && (
          <EditLead
            lead={selectedLead}
            onClose={() => setSelectedLead(null)}
            onLeadUpdated={() => setRefreshKey((key) => key + 1)}
          />
        )
      }
      {
        detailsLead && (
          <LeadDetails
            lead={detailsLead}
            onClose={() => setDetailsLead(null)}
          />
        )
      }
    </div>
  );
}

export default Dashboard;
