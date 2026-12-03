
import "./LoadingScreen.css";

function LoadingScreen({ theme = "light" }) {
  return (
    <div className={`loading-screen ${theme}`}>
      <div className="loading-content">
        <div className="loading-logo">FC</div>

        <h1>Future CRM</h1>
        <p>Client Lead Management System</p>

        <div className="loading-spinner"></div>

        <span className="loading-message">
          Preparing your workspace...
        </span>
      </div>
    </div>
  );
}

export default LoadingScreen;
