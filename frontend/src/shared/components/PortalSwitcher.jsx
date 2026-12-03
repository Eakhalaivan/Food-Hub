import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PortalSwitcher.css";

const PortalSwitcher = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const getActivePortal = () => {
    if (location.pathname.startsWith("/admin")) return "admin";
    if (location.pathname.startsWith("/restaurant")) return "restaurant";
    if (location.pathname.startsWith("/delivery")) return "delivery";
    return "customer";
  };

  const active = getActivePortal();

  return (
    <div className="portal-switcher-bar">
      <div className="portal-switcher-inner">
        <div className="platform-tag">
          <span className="live-dot"></span>
          <strong>FoodHub Platform Enterprise</strong>
        </div>
        <div className="portal-buttons">
          <button
            type="button"
            className={`portal-btn ${active === "customer" ? "active" : ""}`}
            onClick={() => navigate("/")}
          >
            🛍️ Customer Store
          </button>
          <button
            type="button"
            className={`portal-btn ${active === "restaurant" ? "active" : ""}`}
            onClick={() => navigate("/restaurant")}
          >
            🍳 Restaurant Partner
          </button>
          <button
            type="button"
            className={`portal-btn ${active === "delivery" ? "active" : ""}`}
            onClick={() => navigate("/delivery")}
          >
            🛵 Delivery Partner
          </button>
          <button
            type="button"
            className={`portal-btn ${active === "admin" ? "active" : ""}`}
            onClick={() => navigate("/admin")}
          >
            🛡️ Super Admin
          </button>
        </div>
      </div>
    </div>
  );
};

export default PortalSwitcher;
