
import { useEffect, useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import LoadingScreen from "./components/LoadingScreen";
import ContactForm from "./components/ContactForm";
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

  const [isLoading, setIsLoading] = useState(() => {
    return Boolean(
      localStorage.getItem("crm_admin") &&
      localStorage.getItem("crm_token")
    );
  });

  const [currentPath, setCurrentPath] = useState(
    window.location.pathname
  );

  useEffect(() => {
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleNavigation = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleNavigation);

    return () => {
      window.removeEventListener("popstate", handleNavigation);
    };
  }, []);

  useEffect(() => {
    if (!admin) return;

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [admin]);

  const handleLogin = (loggedInAdmin) => {
    setIsLoading(true);
    setAdmin(loggedInAdmin);
  };

  const handleLogout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_admin");
    setIsLoading(false);
    setAdmin(null);
  };

  if (currentPath === "/contact") {
    return <ContactForm />;
  }

  if (!admin) {
    return <Login onLogin={handleLogin} />;
  }

  if (isLoading) {
    return <LoadingScreen theme={theme} />;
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
