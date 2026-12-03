import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar/navbar";
import Home from "./pages/Home/Home";
import Cart from "./pages/Cart/Cart";
import Placeorder from "./pages/Placeorder/Placeorder";
import Footer from "./components/Footer/Footer";
import AppDownload from "./components/AppDownload/AppDownload";
import Category from "./pages/Category/Category";
import Loginpopup from "./components/Loginpage/Loginpage";
import AuthPage from "./pages/Auth/AuthPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import OffersPage from "./pages/Offers/OffersPage";

// ================= ENTERPRISE PORTALS =================
import PortalSwitcher from "./shared/components/PortalSwitcher";
import FeedMeApp from "./customer/FeedMeApp";
import Restaurants from "./customer/restaurants";
import OrderTracking from "./customer/tracking";
import AboutPage from "./pages/About/AboutPage";
import Contact from "./components/Contact/Contact";
import RestaurantPortal from "./restaurant";
import DeliveryPortal from "./delivery";
import SuperAdminControlCenter from "./admin";

// ================= ADMIN PAGES =================
import AdminDashboard from "./AdminDashboard";
import AddFood from "./AddFood";
import AdminFoods from "./AdminFoods";
import AdminOrders from "./AdminOrders";
import AdminCategories from "./AdminCategories";
import AdminUsers from "./AdminUsers";
import AdminAnalytics from "./AdminAnalytics";
import AdminSettings from "./AdminSettings";
import AdminSubCategories from "./AdminSubCategories";
import AdminGuard from "./AdminGuard";
import EditFood from "./EditFood/EditFood";
import FoodDetails from "./FoodDetails";

const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [initialPortal, setInitialPortal] = useState("customer");
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthRoute =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/register";

  const isCheckoutRoute =
    location.pathname === "/order" ||
    location.pathname === "/checkout" ||
    location.pathname === "/profile" ||
    location.pathname === "/restaurants" ||
    location.pathname === "/offers" ||
    location.pathname === "/contact" ||
    location.pathname.startsWith("/tracking");

  const isPortalRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/restaurant") ||
    location.pathname.startsWith("/delivery") ||
    isAuthRoute;

  const hideClassicNavAndFooter =
    isPortalRoute ||
    isCheckoutRoute ||
    location.pathname === "/" ||
    location.pathname === "/about";

  // ================= SCROLL TOP =================
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // ================= LISTEN FOR ADMIN LOGIN REDIRECT =================
  useEffect(() => {
    const handleOpenLogin = () => {
      navigate("/login?portal=admin");
    };

    window.addEventListener("openLogin", handleOpenLogin);
    return () => {
      window.removeEventListener("openLogin", handleOpenLogin);
    };
  }, [navigate]);

  return (
    <>
      {/* Universal Multi-Portal Switcher */}
      {!isAuthRoute && !isCheckoutRoute && <PortalSwitcher />}

      {/* ================= LOGIN POPUP ================= */}
      {showLogin && (
        <Loginpopup
          setShowLogin={setShowLogin}
          initialPortal={initialPortal}
        />
      )}

      {/* ================= NAVBAR (User routes only) ================= */}
      {!hideClassicNavAndFooter && (
        <Navbar
          setShowLogin={setShowLogin}
        />
      )}

      <div className={isPortalRoute || isCheckoutRoute ? "portal-app-wrapper" : "app"}>
        <Routes>
          {/* ================= CUSTOMER ROUTES ================= */}
          <Route path="/" element={<FeedMeApp setShowLogin={setShowLogin} />} />
          <Route path="/classic-home" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/tracking" element={<OrderTracking />} />
          <Route path="/tracking/:orderId" element={<OrderTracking />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<Placeorder />} />
          <Route path="/checkout" element={<Placeorder />} />
          <Route path="/category/:category" element={<Category />} />
          <Route path="/add-food" element={<AddFood />} />

          {/* ================= AUTHENTICATION PAGES ================= */}
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/register" element={<AuthPage mode="signup" />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* ================= RESTAURANT PARTNER PORTAL ================= */}
          <Route path="/restaurant" element={<RestaurantPortal />} />

          {/* ================= DELIVERY PARTNER PORTAL ================= */}
          <Route path="/delivery" element={<DeliveryPortal />} />

          {/* ================= SUPER ADMIN PLATFORM ================= */}
          <Route path="/admin" element={<SuperAdminControlCenter />} />
          <Route
            path="/admin/classic"
            element={
              <AdminGuard>
                <AdminDashboard />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/foods"
            element={
              <AdminGuard>
                <AdminFoods />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/edit-food"
            element={
              <AdminGuard>
                <EditFood />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/foods/:id"
            element={
              <AdminGuard>
                <FoodDetails />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AdminGuard>
                <AdminOrders />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <AdminGuard>
                <AdminCategories />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminGuard>
                <AdminUsers />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminGuard>
                <AdminAnalytics />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminGuard>
                <AdminSettings />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/subcategories"
            element={
              <AdminGuard>
                <AdminSubCategories />
              </AdminGuard>
            }
          />
        </Routes>
      </div>

      {/* ================= FOOTER ================= */}
      {!hideClassicNavAndFooter && (
        <>
          <AppDownload />
          <Footer />
        </>
      )}
    </>
  );
};

export default App;
