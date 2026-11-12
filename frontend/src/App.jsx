import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar/navbar";
import Home from "./pages/Home/Home";
import Cart from "./pages/Cart/Cart";
import Placeorder from "./pages/Placeorder/Placeorder";
import Footer from "./components/Footer/Footer";
import AppDownload from "./components/AppDownload/AppDownload";
import Category from "./pages/Category/Category";
import Loginpopup from "./components/Loginpopup/Loginpopup";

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

// ================= EDIT FOOD =================

import EditFood from "./EditFood/EditFood";

// ================= FOOD DETAILS =================

import FoodDetails from "./FoodDetails";


const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [initialPortal, setInitialPortal] = useState("customer");
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  // ================= SCROLL TOP =================
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // ================= LISTEN FOR ADMIN LOGIN POPUP =================
  useEffect(() => {
    const handleOpenLogin = () => {
      setInitialPortal("admin");
      setShowLogin(true);
    };

    window.addEventListener("openLogin", handleOpenLogin);
    return () => {
      window.removeEventListener("openLogin", handleOpenLogin);
    };
  }, []);

  return (
    <>
      {/* ================= LOGIN POPUP ================= */}
      {showLogin && (
        <Loginpopup
          setShowLogin={setShowLogin}
          initialPortal={initialPortal}
        />
      )}

      {/* ================= NAVBAR (User routes only) ================= */}
      {!isAdminRoute && (
        <Navbar
          setShowLogin={setShowLogin}
        />
      )}

      <div className={isAdminRoute ? "admin-app-wrapper" : "app"}>


        <Routes>

          {/* =================================================
              USER ROUTES
          ================================================= */}

          <Route
            path="/"
            element={<Home />}
          />


          <Route
            path="/cart"
            element={<Cart />}
          />


          <Route
            path="/order"
            element={<Placeorder />}
          />


          <Route
            path="/category/:category"
            element={<Category />}
          />


          <Route
            path="/add-food"
            element={<AddFood />}
          />


          {/* =================================================
              ADMIN ROUTES (PROTECTED)
          ================================================= */}

          {/* ADMIN DASHBOARD */}
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminDashboard />
              </AdminGuard>
            }
          />

          {/* ALL FOOD ITEMS */}
          <Route
            path="/admin/foods"
            element={
              <AdminGuard>
                <AdminFoods />
              </AdminGuard>
            }
          />

          {/* EDIT FOOD */}
          <Route
            path="/admin/edit-food"
            element={
              <AdminGuard>
                <EditFood />
              </AdminGuard>
            }
          />

          {/* FOOD DETAILS / EDIT PARTICULAR FOOD */}
          <Route
            path="/admin/foods/:id"
            element={
              <AdminGuard>
                <FoodDetails />
              </AdminGuard>
            }
          />

          {/* ADMIN ORDERS */}
          <Route
            path="/admin/orders"
            element={
              <AdminGuard>
                <AdminOrders />
              </AdminGuard>
            }
          />

          {/* ADMIN CATEGORIES */}
          <Route
            path="/admin/categories"
            element={
              <AdminGuard>
                <AdminCategories />
              </AdminGuard>
            }
          />

          {/* ADMIN USERS */}
          <Route
            path="/admin/users"
            element={
              <AdminGuard>
                <AdminUsers />
              </AdminGuard>
            }
          />

          {/* ADMIN ANALYTICS */}
          <Route
            path="/admin/analytics"
            element={
              <AdminGuard>
                <AdminAnalytics />
              </AdminGuard>
            }
          />

          {/* ADMIN SETTINGS */}
          <Route
            path="/admin/settings"
            element={
              <AdminGuard>
                <AdminSettings />
              </AdminGuard>
            }
          />

          {/* ADMIN SUB CATEGORIES */}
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
      {!isAdminRoute && (
        <>
          <AppDownload />
          <Footer />
        </>
      )}

    </>
  );
};


export default App;