
import { useState } from "react";
import Login from "./components/Login";
import "./App.css";

function App() {
  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem("crm_admin");
    const token = localStorage.getItem("crm_token");

    if (!savedAdmin || !token) return null;

    try {
      return JSON.parse(savedAdmin);
    } catch {
      localStorage.removeItem("crm_admin");
      localStorage.removeItem("crm_token");
      return null;
    }
  });

  const handleLogin = (loggedInAdmin) => {
    setAdmin(loggedInAdmin);
  };

  const handleLogout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_admin");
    setAdmin(null);
  };

  if (!admin) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <main className="app-placeholder">
      <h1>Welcome to Future CRM</h1>
      <p>You are logged in as {admin.name}.</p>
      <p>{admin.email}</p>

      <button onClick={handleLogout}>
        Logout
      </button>
    </main>
  );
}

export default App;
