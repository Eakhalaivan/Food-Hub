import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const AdminGuard = ({ children }) => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(() => {
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");
    return Boolean(token && role === "admin");
  });

  useEffect(() => {
    const checkAuth = () => {
      const role = localStorage.getItem("role");
      const token = localStorage.getItem("token");
      setIsAdmin(Boolean(token && role === "admin"));
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  if (!isAdmin) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <div className="lock-icon-circle">🛡️</div>
          <h2>Admin Access Required</h2>
          <p>
            You must be logged in with an Administrator account to view and manage the Tomato Admin Dashboard.
          </p>

          <div className="admin-credentials-reminder">
            <strong>Registered Admin Accounts:</strong>
            <div>👑 <code>srishikesh24052002@gmail.com</code></div>
            <div>👑 <code>admin@tomato.com</code> (Password: <code>Admin@123</code>)</div>
          </div>

          <div className="lock-actions">
            <button
              type="button"
              className="btn-admin-login-lock"
              onClick={() => {
                navigate("/");
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent("openLogin"));
                }, 150);
              }}
            >
              Sign In as Admin →
            </button>
            <button
              type="button"
              className="btn-back-store"
              onClick={() => navigate("/")}
            >
              ← Back to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminGuard;
