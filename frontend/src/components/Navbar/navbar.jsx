import React, { useContext, useEffect, useState } from "react";
import "./navbar.css";

import { assets } from "../../assets/assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";

import {
  HiBars3,
  HiMagnifyingGlass,
  HiShoppingCart,
  HiUserCircle,
  HiPlus,
  HiArrowRightOnRectangle,
  HiXMark,
  HiHome,
  HiBuildingStorefront,
  HiTruck,
  HiShieldCheck,
  HiTag,
  HiInformationCircle,
  HiPhone,
  HiSparkles,
} from "react-icons/hi2";

import { useLocation, useNavigate } from "react-router-dom";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("Home");
  const [sidebar, setSidebar] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const { cartItems, getTotalCartAmount } = useContext(StoreContext);
  const cartTotal = getTotalCartAmount ? getTotalCartAmount() : 0;

  const navigate = useNavigate();
  const location = useLocation();
  const isCartPage = location.pathname === "/cart";

  /* =========================
     CHECK LOGIN & ROLE
  ========================= */

  useEffect(() => {
    const checkLogin = () => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      const savedUser = localStorage.getItem("user");

      setIsLoggedIn(Boolean(token));
      setIsAdmin(Boolean(token && role === "admin"));

      try {
        setCurrentUser(savedUser ? JSON.parse(savedUser) : null);
      } catch {
        setCurrentUser(null);
      }
    };

    checkLogin();

    window.addEventListener("storage", checkLogin);

    return () => {
      window.removeEventListener("storage", checkLogin);
    };
  }, []);

  /* =========================
     CART COUNT
  ========================= */

  const totalItems = Object.values(cartItems).reduce(
    (total, item) => total + Number(item || 0),
    0
  );

  /* =========================
     SEARCH URL
  ========================= */

  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const search = params.get("search") || "";

    setSearchText(search);

    if (search) {
      setSearchOpen(true);
    }
  }, [location.search]);

  /* =========================
     SEARCH
  ========================= */

  const handleSearch = (value) => {
    setSearchText(value);

    if (value.trim()) {
      navigate(`/?search=${encodeURIComponent(value)}`);
    } else {
      navigate("/");
    }
  };

  const toggleSearch = () => {
    setSearchOpen((prev) => !prev);
  };

  /* =========================
     NAVBAR MENU
  ========================= */

  const handleMenuClick = (item) => {
    setMenu(item);

    if (item === "Offers") {
      navigate("/offers");
      return;
    }

    if (item === "About Us") {
      navigate("/about");
      return;
    }

    if (item === "Contact") {
      navigate("/contact");
      return;
    }

    navigate("/");

    setTimeout(() => {
      if (item === "Home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }

      if (item === "Menu") {
        const el =
          document.getElementById("explore-menu") ||
          document.getElementById("feedme-content-start");
        el?.scrollIntoView({
          behavior: "smooth",
        });
      }

      if (item === "Contact") {
        document
          .getElementById("contact")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }
    }, 100);
  };

  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    setIsAdmin(false);
    setSidebar(false);

    navigate("/");

    window.location.reload();
  };

  return (
    <>
      {/* ======================================================== */}
      {/* DEDICATED UPGRADED CART NAVBAR */}
      {/* ======================================================== */}
      {isCartPage ? (
        <header className="upgraded-cart-navbar-wrapper">
          <nav className="upgraded-cart-navbar">
            {/* LEFT: BACK BUTTON & BRAND LOGO */}
            <div className="cart-nav-left">
              <button
                type="button"
                className="cart-nav-back-btn"
                onClick={() => navigate("/")}
                title="Browse Full Menu"
              >
                <span className="cart-back-arrow">←</span>
                <span className="cart-back-label">Browse Menu</span>
              </button>

              <div
                className="cart-nav-brand"
                onClick={() => navigate("/")}
                title="FoodHub Home"
              >
                <span className="cart-chef-hat-icon">
                  <svg viewBox="0 0 40 40" className="svg-chef-hat">
                    <path
                      d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z"
                      stroke="#ff5e00"
                      strokeWidth="2.5"
                      fill="#fff5eb"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14 26H26"
                      stroke="#ff5e00"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16 31V34M24 31V34"
                      stroke="#ff5e00"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="brand-text">
                  <span className="brand-food">Food</span>
                  <span className="brand-hub">Hub</span>
                </span>
              </div>
            </div>

            {/* CENTER: SECURE CHECKOUT / LOCATION BADGE */}
            <div className="cart-nav-center-badge">
              <span className="cart-secure-icon">🛡️</span>
              <span className="cart-secure-title">100% Secure Checkout</span>
              <span className="cart-secure-dot">•</span>
              <span className="cart-secure-loc">📍 Indiranagar Hub</span>
              <span className="cart-secure-eta">⚡ 25m</span>
            </div>

            {/* RIGHT: LIVE SUMMARY & ACCOUNT */}
            <div className="cart-nav-right">
              {/* Items Summary Pill */}
              <div className="cart-nav-summary-pill" title="Items in your cart">
                <span className="summary-cart-icon">🛒</span>
                <strong className="summary-count">{totalItems} {totalItems === 1 ? "item" : "items"}</strong>
                {cartTotal > 0 && (
                  <span className="summary-cart-amount">₹{cartTotal.toFixed(2)}</span>
                )}
              </div>

              {/* Account / User Avatar */}
              {isLoggedIn ? (
                <div
                  className="cart-nav-avatar"
                  onClick={() => navigate("/profile")}
                  title={currentUser?.email || "User Profile"}
                >
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "👤"}
                </div>
              ) : (
                <button
                  type="button"
                  className="cart-nav-btn-login"
                  onClick={() => navigate("/login")}
                >
                  <span>Sign In</span>
                  <span className="down-arrow-tiny">▾</span>
                </button>
              )}
            </div>
          </nav>
        </header>
      ) : (
        /* =========================
            STANDARD NAVBAR (OTHER PAGES)
        ========================= */
        <nav className="navbar">

          {/* LEFT */}

          <div className="navbar-left">

            <button
              className="mobile-menu-button"
              onClick={() => setSidebar(true)}
              aria-label="Open menu"
            >
              <HiBars3 />
            </button>

            <div
              className="navbar-logo-text"
              onClick={() => handleMenuClick("Home")}
            >
              <span className="exact-chef-hat-icon" style={{ display: "inline-flex", width: 28, height: 28, marginRight: 4 }}>
                <svg viewBox="0 0 40 40" style={{ width: "100%", height: "100%" }}>
                  <path
                    d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z"
                    stroke="#ff5e00"
                    strokeWidth="2.5"
                    fill="#fff5eb"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 26H26"
                    stroke="#ff5e00"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16 31V34M24 31V34"
                    stroke="#ff5e00"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>Food<span style={{ color: "#ff5e00" }}>Hub</span></span>
            </div>

          </div>

        {/* =========================
            DESKTOP MENU
        ========================= */}

        <ul className="navbar-menu">

          <li
            className={menu === "Home" && location.pathname === "/" ? "active" : ""}
            onClick={() => handleMenuClick("Home")}
          >
            Home
          </li>

          <li
            className={location.pathname === "/restaurants" ? "active" : ""}
            onClick={() => navigate("/restaurants")}
          >
            Restaurants
          </li>

          <li
            className={menu === "Menu" ? "active" : ""}
            onClick={() => handleMenuClick("Menu")}
          >
            Menu
          </li>

          <li
            className={location.pathname.startsWith("/tracking") ? "active" : ""}
            onClick={() => navigate("/tracking")}
          >
            Track Order
          </li>

          <li
            className={location.pathname === "/offers" || menu === "Offers" ? "active" : ""}
            onClick={() => handleMenuClick("Offers")}
          >
            Offers
          </li>

          <li
            className={menu === "About Us" ? "active" : ""}
            onClick={() => handleMenuClick("About Us")}
          >
            About Us
          </li>

          <li
            className={location.pathname === "/contact" || menu === "Contact" ? "active" : ""}
            onClick={() => handleMenuClick("Contact")}
          >
            Contact
          </li>

        </ul>

        {/* =========================
            RIGHT ACTIONS
        ========================= */}

        <div className="navbar-actions">

          {/* SEARCH */}

          <div
            className={`navbar-search ${
              searchOpen ? "search-open" : ""
            }`}
          >

            {searchOpen && (
              <input
                id="navbar-search-input"
                type="text"
                value={searchText}
                placeholder="Search food..."
                autoFocus
                onChange={(e) =>
                  handleSearch(e.target.value)
                }
              />
            )}

            <button
              className="navbar-icon-button search-button"
              onClick={toggleSearch}
              aria-label="Search"
              title="Search"
            >
              <HiMagnifyingGlass />
            </button>

          </div>

          {/* CART */}

          <button
            className="navbar-icon-button cart-button"
            onClick={() => navigate("/cart")}
            aria-label="Cart"
            title="Cart"
          >
            <HiShoppingCart />

            {totalItems > 0 && (
              <span className="cart-badge">
                {totalItems}
              </span>
            )}

          </button>

          {/* ADMIN ADD FOOD */}

          {isAdmin && (
            <button
              className="navbar-icon-button admin-add-button"
              onClick={() => navigate("/add-food")}
              title="Add Food"
              aria-label="Add Food"
            >
              <HiPlus />
            </button>
          )}

          {/* ADMIN */}

          {isAdmin && (
            <button
              className="admin-button"
              onClick={() => navigate("/admin")}
            >
              👑 Admin
            </button>
          )}

          {/* PROFILE / USER INFO & LOGOUT */}

          {isLoggedIn ? (
            <div className="navbar-user-box">
              <span className="navbar-user-tag" title={currentUser?.email || ""}>
                {isAdmin ? "🛡️ " : "👤 "}
                {currentUser?.name ? currentUser.name.split(" ")[0] : (isAdmin ? "Admin" : "User")}
              </span>
              <button
                className="navbar-logout-button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
              >
                <HiArrowRightOnRectangle />
              </button>
            </div>
          ) : (
            <button
              className="profile-button"
              onClick={() => navigate("/login")}
              aria-label="Sign In"
              title="Sign In"
            >
              Sign In
            </button>
          )}

        </div>

      </nav>
      )}

      {/* =========================
          SLIDE-OUT SIDE NAVIGATION BAR (DRAWER)
      ========================= */}

      {sidebar && (
        <div
          className="mobile-sidebar-overlay"
          onClick={() => setSidebar(false)}
        >
          <aside
            className="mobile-sidebar"
            onClick={(e) => e.stopPropagation()}
          >
            {/* SIDEBAR HEADER */}
            <div className="mobile-sidebar-header">
              <div
                className="navbar-logo-text"
                onClick={() => {
                  handleMenuClick("Home");
                  setSidebar(false);
                }}
              >
                🍔 Food<span>Hub</span>
              </div>

              <button
                className="sidebar-close-button"
                onClick={() => setSidebar(false)}
                aria-label="Close menu"
                title="Close Menu"
              >
                <HiXMark />
              </button>
            </div>

            {/* USER PROFILE CARD */}
            <div className="sidebar-user-card">
              <div className="sidebar-user-avatar">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "👤"}
              </div>
              <div className="sidebar-user-info">
                {isLoggedIn ? (
                  <>
                    <strong className="sidebar-user-name">
                      {currentUser?.name || (isAdmin ? "Admin User" : "Customer")}
                    </strong>
                    <small className="sidebar-user-email">
                      {currentUser?.email || (isAdmin ? "admin@foodhub.com" : "customer@foodhub.com")}
                    </small>
                    <span className="sidebar-badge-role">
                      {isAdmin ? "🛡️ SUPER ADMIN" : "👑 VIP MEMBER"}
                    </span>
                  </>
                ) : (
                  <>
                    <strong className="sidebar-user-name">Welcome to FoodHub</strong>
                    <small className="sidebar-user-email">Log in for tracking & rewards</small>
                    <button
                      type="button"
                      className="sidebar-btn-login-cta"
                      onClick={() => {
                        navigate("/login");
                        setSidebar(false);
                      }}
                    >
                      Sign In / Register →
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* SIDEBAR MENU SCROLL */}
            <div className="mobile-sidebar-menu">
              {/* SECTION: DISCOVER */}
              <div className="sidebar-section-title">Discover & Order</div>

              <button
                className={`mobile-sidebar-item ${menu === "Home" && location.pathname === "/" ? "active" : ""}`}
                onClick={() => {
                  handleMenuClick("Home");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiHome className="sidebar-item-icon" />
                  <span>Home & Feed</span>
                </span>
              </button>

              <button
                className={`mobile-sidebar-item ${location.pathname === "/restaurants" ? "active" : ""}`}
                onClick={() => {
                  navigate("/restaurants");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiBuildingStorefront className="sidebar-item-icon" />
                  <span>Restaurants Directory</span>
                </span>
                <span className="sidebar-chip-pill">Hot</span>
              </button>

              <button
                className={`mobile-sidebar-item ${menu === "Menu" ? "active" : ""}`}
                onClick={() => {
                  handleMenuClick("Menu");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiSparkles className="sidebar-item-icon" />
                  <span>Explore Menu</span>
                </span>
              </button>

              <button
                className={`mobile-sidebar-item ${location.pathname.startsWith("/tracking") ? "active" : ""}`}
                onClick={() => {
                  navigate("/tracking");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiTruck className="sidebar-item-icon" />
                  <span>Track Live Order</span>
                </span>
                <span className="sidebar-chip-live">Live</span>
              </button>

              <button
                className={`mobile-sidebar-item ${location.pathname === "/cart" ? "active" : ""}`}
                onClick={() => {
                  navigate("/cart");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiShoppingCart className="sidebar-item-icon" />
                  <span>Shopping Cart</span>
                </span>
                {totalItems > 0 && (
                  <span className="sidebar-cart-count">
                    {totalItems}
                  </span>
                )}
              </button>

              <button
                className={`mobile-sidebar-item ${menu === "Offers" ? "active" : ""}`}
                onClick={() => {
                  handleMenuClick("Offers");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiTag className="sidebar-item-icon" />
                  <span>Exclusive Offers</span>
                </span>
                <span className="sidebar-chip-offer">50% OFF</span>
              </button>

              {/* SECTION: ENTERPRISE PORTALS */}
              <div className="sidebar-section-title">Enterprise Portals</div>

              <button
                className="mobile-sidebar-item portal-item"
                onClick={() => {
                  navigate("/restaurant");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <span className="portal-emoji">🍳</span>
                  <span>Restaurant Partner Hub</span>
                </span>
                <span className="portal-arrow">→</span>
              </button>

              <button
                className="mobile-sidebar-item portal-item"
                onClick={() => {
                  navigate("/delivery");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <span className="portal-emoji">🛵</span>
                  <span>Delivery Partner App</span>
                </span>
                <span className="portal-arrow">→</span>
              </button>

              <button
                className="mobile-sidebar-item portal-item"
                onClick={() => {
                  navigate("/admin");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiShieldCheck className="sidebar-item-icon admin-icon" />
                  <span>Super Admin Control</span>
                </span>
                <span className="portal-arrow">→</span>
              </button>

              {/* SECTION: ADMIN TOOLS (IF ADMIN) */}
              {isAdmin && (
                <>
                  <div className="sidebar-section-title">Admin Quick Actions</div>
                  <button
                    className="mobile-sidebar-item"
                    onClick={() => {
                      navigate("/add-food");
                      setSidebar(false);
                    }}
                  >
                    <span className="sidebar-item-left">
                      <HiPlus className="sidebar-item-icon" />
                      <span>Add New Dish</span>
                    </span>
                  </button>
                </>
              )}

              {/* SECTION: COMPANY & HELP */}
              <div className="sidebar-section-title">Help & Info</div>

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("About Us");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiInformationCircle className="sidebar-item-icon" />
                  <span>About FoodHub</span>
                </span>
              </button>

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("Contact");
                  setSidebar(false);
                }}
              >
                <span className="sidebar-item-left">
                  <HiPhone className="sidebar-item-icon" />
                  <span>Customer Support</span>
                </span>
              </button>
            </div>

            {/* SIDEBAR BOTTOM ACTIONS */}
            <div className="mobile-sidebar-bottom">
              {isLoggedIn ? (
                <button
                  className="mobile-logout-button"
                  onClick={handleLogout}
                >
                  <HiArrowRightOnRectangle />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  className="mobile-profile-button"
                  onClick={() => {
                    navigate("/login");
                    setSidebar(false);
                  }}
                >
                  <HiUserCircle />
                  <span>Sign In / Create Account</span>
                </button>
              )}
              <div className="sidebar-version-tag">FoodHub v2.4.0 • Enterprise Platform</div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;