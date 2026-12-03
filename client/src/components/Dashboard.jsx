
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "./Dashboard.css";

function Dashboard({ admin, onLogout }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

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

  const totalLeads = leads.length;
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
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">F</div>
          <span>Future CRM</span>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-heading">WORKSPACE</p>

          <a href="#overview" className="nav-link active">
            <span>▦</span> Overview
          </a>

          <a href="#leads" className="nav-link">
            <span>♙</span> Leads
          </a>

          <a href="#settings" className="nav-link">
            <span>⚙</span> Settings
          </a>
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
          <div className="welcome-section">
            <div>
              <p className="welcome-label">OVERVIEW</p>
              <h1>Welcome back, {admin.name}!</h1>
              <p>Here's what's happening with your clients today.</p>
            </div>

            <div className="welcome-icon">✦</div>
          </div>

          {error && (
            <div className="dashboard-error">
              <p>{error}</p>
              <button onClick={() => setRefreshKey((key) => key + 1)}>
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

                <h2>
                  {loading ? "..." : stat.value}
                </h2>

                <p>{stat.description}</p>
              </article>
            ))}
          </section>

          <section className="recent-leads" id="leads">
            <div className="section-heading">
              <div>
                <h2>Recent Leads</h2>
                <p>Your latest client records will appear here.</p>
              </div>

              <button
                className="view-all-button"
                onClick={() => setRefreshKey((key) => key + 1)}
                disabled={loading}
              >
                Refresh
              </button>
            </div>

            <div className="empty-leads">
              <div className="empty-icon">♙</div>
              <h3>
                {loading
                  ? "Loading your leads..."
                  : error
                    ? "Unable to load leads"
                    : leads.length === 0
                      ? "No leads found"
                      : `${totalLeads} leads loaded successfully`}
              </h3>
              <p>
                {loading
                  ? "Please wait while we fetch your data."
                  : error
                    ? "Check your backend connection and try again."
                    : "Your lead records are available from the backend."}
              </p>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
