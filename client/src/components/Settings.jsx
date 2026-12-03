import "./Settings.css";

function Settings({ admin, onLogout, theme, onThemeChange }) {
  return (
    <section className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your account and application preferences.</p>
      </div>

      <section className="settings-card">
        <div className="settings-card-header">
          <div>
            <h2>Profile Information</h2>
            <p>Your administrator account details.</p>
          </div>
          <div className="settings-avatar">
            {admin.name?.charAt(0).toUpperCase() || "A"}
          </div>
        </div>

        <div className="settings-fields">
          <div className="settings-field">
            <label>Full Name</label>
            <input type="text" value={admin.name || ""} readOnly />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input type="email" value={admin.email || ""} readOnly />
          </div>

          <div className="settings-field">
            <label>Account ID</label>
            <input type="text" value={admin.id || ""} readOnly />
          </div>
        </div>
      </section>
      <section className="settings-card appearance-settings">
        <div>
          <h2>Appearance</h2>
          <p>Choose how Future CRM looks on your device.</p>
        </div>

        <div className="settings-field theme-field">
          <label htmlFor="theme-select">Theme</label>
          <select
            id="theme-select"
            value={theme}
            onChange={(event) => onThemeChange(event.target.value)}
          >
            <option value="light">Light mode</option>
            <option value="dark">Dark mode</option>
          </select>
        </div>
      </section>
      <section className="settings-card account-settings">
        <div>
          <h2>Account</h2>
          <p>Sign out of your Future CRM administrator account.</p>
        </div>

        <button className="settings-logout" onClick={onLogout}>
          Logout
        </button>
      </section>
    </section>
  );
}

export default Settings;