
import "./Analytics.css";

function Analytics({ leads, loading }) {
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

  const conversionRate =
    totalLeads > 0
      ? ((convertedLeads / totalLeads) * 100).toFixed(1)
      : 0;

  const newLeadPercentage =
    totalLeads > 0
      ? ((newLeads / totalLeads) * 100).toFixed(1)
      : 0;

  const contactedLeadPercentage =
    totalLeads > 0
      ? ((contactedLeads / totalLeads) * 100).toFixed(1)
      : 0;

  const monthlyLeadGrowth = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      const count = leads.filter((lead) => {
        if (!lead.created_at) return false;

        const leadDate = new Date(lead.created_at);

        return (
          leadDate.getMonth() === date.getMonth() &&
          leadDate.getFullYear() === date.getFullYear()
        );
      }).length;

      return {
        month: date.toLocaleString("en-US", {
          month: "short",
        }),
        count,
      };
    }
  );

  const maxMonthlyLeads = Math.max(
    ...monthlyLeadGrowth.map((item) => item.count),
    1
  );

  if (loading) {
    return (
      <section className="analytics-page">
        <h1>Analytics</h1>
        <p>Loading analytics...</p>
      </section>
    );
  }

  return (
    <section className="analytics-page">
      <div className="analytics-page-header">
        <h1>Analytics</h1>
        <p>Understand your leads and business performance.</p>
      </div>

      <section className="analytics-section">
        <h2>Lead Performance</h2>

        <div className="analytics-grid">
          <div className="analytics-card conversion-card">
            <h3>Lead Conversion Rate</h3>
            <p className="analytics-number">
              {conversionRate}%
            </p>
            <span>Percentage of leads converted</span>
          </div>

          <div className="analytics-card">
            <h3>Lead Status Distribution</h3>

            <div className="analytics-item">
              <div className="analytics-label">
                <span>New</span>
                <span>{newLeadPercentage}%</span>
              </div>
              <div className="analytics-bar">
                <div
                  className="analytics-fill new-fill"
                  style={{ width: `${newLeadPercentage}%` }}
                />
              </div>
            </div>

            <div className="analytics-item">
              <div className="analytics-label">
                <span>Contacted</span>
                <span>{contactedLeadPercentage}%</span>
              </div>
              <div className="analytics-bar">
                <div
                  className="analytics-fill contacted-fill"
                  style={{ width: `${contactedLeadPercentage}%` }}
                />
              </div>
            </div>

            <div className="analytics-item">
              <div className="analytics-label">
                <span>Converted</span>
                <span>{conversionRate}%</span>
              </div>
              <div className="analytics-bar">
                <div
                  className="analytics-fill converted-fill"
                  style={{ width: `${conversionRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="growth-section">
        <h2>Lead Growth</h2>
        <p className="growth-description">
          Leads created over the last six months.
        </p>

        <div className="growth-chart">
          {monthlyLeadGrowth.map((item, index) => (
            <div className="growth-column" key={`${item.month}-${index}`}>
              <span className="growth-count">{item.count}</span>

              <div className="growth-bar-container">
                <div
                  className="growth-bar"
                  style={{
                    height: `${(item.count / maxMonthlyLeads) * 100}%`,
                  }}
                />
              </div>

              <span className="growth-month">{item.month}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

export default Analytics;
