
import { useState } from "react";
import { apiRequest } from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      localStorage.setItem("crm_token", data.token);
      localStorage.setItem("crm_admin", JSON.stringify(data.admin));

      onLogin(data.admin);
    } catch (err) {
      setError(err.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="brand-icon">F</div>
          <span>Future CRM</span>
        </div>

        <div className="login-heading">
          <p className="login-label">WELCOME BACK</p>
          <h1>Admin Login</h1>
          <p>Sign in to manage your clients and leads.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Future CRM · Client Lead Management System
          </p>

          <p>
            Need our services?{" "}
            <a href="/contact">Contact us</a>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
