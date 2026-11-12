import React, { useContext, useEffect, useState } from "react";
import "./Navbar.css";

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

  const { cartItems } = useContext(StoreContext);

  const navigate = useNavigate();
  const location = useLocation();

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

    navigate("/");

    setTimeout(() => {
      if (item === "Home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }

      if (item === "Menu") {
        document
          .getElementById("explore-menu")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }

      if (item === "Offers") {
        document
          .getElementById("offers")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }

      if (item === "About Us") {
        document
          .getElementById("about")
          ?.scrollIntoView({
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
      {/* =========================
          NAVBAR
      ========================= */}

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

          <img
            src={assets.logo}
            alt="Tomato"
            className="navbar-logo"
            onClick={() => handleMenuClick("Home")}
          />

        </div>

        {/* =========================
            DESKTOP MENU
        ========================= */}

        <ul className="navbar-menu">

          <li
            className={menu === "Home" ? "active" : ""}
            onClick={() => handleMenuClick("Home")}
          >
            Home
          </li>

          <li
            className={menu === "Menu" ? "active" : ""}
            onClick={() => handleMenuClick("Menu")}
          >
            Menu
          </li>

          <li
            className={menu === "Offers" ? "active" : ""}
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
            className={menu === "Contact" ? "active" : ""}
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
              onClick={() => setShowLogin(true)}
              aria-label="Sign In"
              title="Sign In"
            >
              Sign In
            </button>
          )}

        </div>

      </nav>

      {/* =========================
          MOBILE SIDEBAR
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

              <img
                src={assets.logo}
                alt="Tomato"
                className="mobile-sidebar-logo"
              />

              <button
                className="sidebar-close-button"
                onClick={() => setSidebar(false)}
                aria-label="Close menu"
              >
                <HiXMark />
              </button>

            </div>

            {/* SIDEBAR MENU */}

            <div className="mobile-sidebar-menu">

              {/* HOME */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("Home");
                  setSidebar(false);
                }}
              >
                Home
              </button>

              {/* MENU */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("Menu");
                  setSidebar(false);
                }}
              >
                Menu
              </button>

              {/* OFFERS */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("Offers");
                  setSidebar(false);
                }}
              >
                Offers
              </button>

              {/* ABOUT */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("About Us");
                  setSidebar(false);
                }}
              >
                About Us
              </button>

              {/* CONTACT */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  handleMenuClick("Contact");
                  setSidebar(false);
                }}
              >
                Contact
              </button>

              {/* CART */}

              <button
                className="mobile-sidebar-item"
                onClick={() => {
                  navigate("/cart");
                  setSidebar(false);
                }}
              >
                <span>Cart</span>

                {totalItems > 0 && (
                  <span className="sidebar-cart-count">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* ADMIN DASHBOARD */}

              {isAdmin && (
                <button
                  className="mobile-sidebar-item"
                  onClick={() => {
                    navigate("/admin");
                    setSidebar(false);
                  }}
                >
                  Admin Dashboard
                </button>
              )}

              {/* ADD FOOD */}

              {isAdmin && (
                <button
                  className="mobile-sidebar-item"
                  onClick={() => {
                    navigate("/add-food");
                    setSidebar(false);
                  }}
                >
                  Add Food
                </button>
              )}

            </div>

            {/* SIDEBAR BOTTOM */}

            <div className="mobile-sidebar-bottom">

              {/* ACCOUNT */}

              {!isAdmin && (
                <button
                  className="mobile-profile-button"
                  onClick={() => {
                    setShowLogin(true);
                    setSidebar(false);
                  }}
                >
                  <HiUserCircle />
                  <span>Account</span>
                </button>
              )}

              {/* LOGOUT */}

              {isAdmin && (
                <button
                  className="mobile-logout-button"
                  onClick={handleLogout}
                >
                  <HiArrowRightOnRectangle />
                  <span>Logout</span>
                </button>
              )}

            </div>

          </aside>

        </div>
      )}
    </>
  );
};

export default Navbar;