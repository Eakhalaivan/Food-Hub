import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUtensils,
  FaThLarge,
  FaTag,
  FaInfoCircle,
  FaEnvelope,
  FaShoppingBag,
  FaMapMarkerAlt,
  FaChevronDown,
  FaBars,
  FaTimes,
  FaUser,
  FaSignOutAlt,
  FaMotorcycle,
} from "react-icons/fa";

const CheckoutNavbar = ({ cartCount = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  });

  // Keep user profile state in sync with localStorage and other tabs/pages
  useEffect(() => {
    const handleStorage = () => {
      try {
        const u = localStorage.getItem("user");
        setCurrentUser(u ? JSON.parse(u) : null);
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const getAvatarSrc = () => {
    if (currentUser?.avatar) return currentUser.avatar;
    if (currentUser?.gender === "Female") return "/avatar-female.svg";
    return "/avatar-male.svg";
  };

  const getAvatarFallback = () => {
    if (currentUser?.gender === "Female") {
      return "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80";
    }
    return "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80";
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountDropdownOpen(false);
      }
    };
    if (accountDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [accountDropdownOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  return (
    <header className="checkout-luxury-navbar">
      {/* ZONE 1: BRAND LOGO & LOCATION (ANCHORED LEFT, NEVER SHRINKS) */}
      <div className="nav-zone-left">
        <div className="checkout-nav-brand" onClick={() => navigate("/")} title="FoodHub Home">
          <span className="checkout-nav-hat-svg">
            <svg viewBox="0 0 40 40" className="svg-hat-nav">
              <path
                d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z"
                stroke="#111B32"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15 24C16.5 26 23.5 26 25 24"
                stroke="#FF6500"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path d="M14 28H26" stroke="#111B32" strokeWidth="2" strokeLinecap="round" />
              <path d="M16 31V34M24 31V34" stroke="#111B32" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <div className="checkout-nav-brand-text">
            <span className="checkout-brand-title">
              Food<span className="orange-accent">Hub</span>
            </span>
            <small className="checkout-brand-tag">Good Food. Good Mood.</small>
          </div>
        </div>

        {/* Delivery Location Selector Pill */}
        <div className="checkout-location-pill" title="Selected Delivery City">
          <FaMapMarkerAlt className="loc-pin-icon" />
          <span className="loc-text">Chennai, Tamil Nadu</span>
          <FaChevronDown className="loc-chevron" />
        </div>
      </div>

      {/* ZONE 2: CENTER NAVIGATION LINKS (RESPONSIVE & AUTO-BALANCED) */}
      <nav className={`checkout-nav-links ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <Link
          to="/"
          className={`nav-item ${location.pathname === "/" ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaHome className="nav-icon" />
          <span>Home</span>
        </Link>
        <Link
          to="/restaurants"
          className={`nav-item ${location.pathname === "/restaurants" ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaUtensils className="nav-icon" />
          <span>Restaurants</span>
        </Link>
        <Link to="/#menu" className="nav-item" onClick={() => setMobileMenuOpen(false)}>
          <FaThLarge className="nav-icon" />
          <span>Menu</span>
        </Link>
        <Link
          to="/tracking"
          className={`nav-item ${location.pathname.startsWith("/tracking") ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaMotorcycle className="nav-icon" />
          <span>Track Order</span>
        </Link>
        <Link
          to="/offers"
          className={`nav-item ${location.pathname === "/offers" ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaTag className="nav-icon" />
          <span>Offers</span>
        </Link>
        <Link
          to="/about"
          className={`nav-item nav-secondary ${location.pathname === "/about" ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaInfoCircle className="nav-icon" />
          <span>About</span>
        </Link>
        <Link
          to="/contact"
          className={`nav-item nav-secondary ${location.pathname === "/contact" ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <FaEnvelope className="nav-icon" />
          <span>Contact</span>
        </Link>
      </nav>

      {/* ZONE 3: ACTIONS (CART, AVATAR, MY ACCOUNT) (ANCHORED RIGHT, NEVER SHRINKS) */}
      <div className="nav-zone-right">
        {/* Shopping Cart Button */}
        <button
          type="button"
          className="checkout-nav-cart-btn"
          onClick={() => navigate("/cart")}
          title="Review Shopping Cart"
          aria-label="Shopping Cart"
        >
          <FaShoppingBag className="cart-bag-icon" />
          {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
        </button>

        {/* User Profile Avatar */}
        <div
          className="checkout-nav-user-avatar"
          title={currentUser?.name ? `${currentUser.name} (${currentUser.gender || "Member"}) - View Profile` : "Customer Profile"}
          onClick={() => navigate("/profile")}
          style={{ cursor: "pointer" }}
        >
          <img
            src={getAvatarSrc()}
            alt="Customer avatar"
            className="user-avatar-img"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getAvatarFallback();
            }}
          />
        </div>

        {/* My Account Dropdown Button (Exact Mockup Match) */}
        <div className="checkout-account-dropdown-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="checkout-my-account-btn"
            onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
            title="Account Menu"
          >
            <span>My Account</span>
            <FaChevronDown className="chevron-mini" />
          </button>

          {accountDropdownOpen && (
            <div className="checkout-account-menu-popover">
              <div className="popover-user-info">
                <strong>{currentUser?.name || "Customer Account"}</strong>
                <small>{currentUser?.email || "customer@foodhub.com"}</small>
              </div>
              <div className="popover-divider" />
              <button
                type="button"
                className="popover-link-btn"
                onClick={() => {
                  setAccountDropdownOpen(false);
                  navigate("/tracking");
                }}
              >
                <FaShoppingBag /> <span>Track Live Orders</span>
              </button>
              <button
                type="button"
                className="popover-link-btn"
                onClick={() => {
                  setAccountDropdownOpen(false);
                  navigate("/profile");
                }}
              >
                <FaUser /> <span>Profile Settings</span>
              </button>
              <div className="popover-divider" />
              <button
                type="button"
                className="popover-link-btn logout"
                onClick={handleLogout}
              >
                <FaSignOutAlt /> <span>Log Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          className="checkout-mobile-nav-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Mobile Menu"
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </header>
  );
};

export default CheckoutNavbar;
