import { useEffect, useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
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

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("crm_theme") || "light";
  });

  useEffect(() => {
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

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
    <Dashboard
      admin={admin}
      onLogout={handleLogout}
      theme={theme}
      onThemeChange={setTheme}
    />
  );
}

export default App;