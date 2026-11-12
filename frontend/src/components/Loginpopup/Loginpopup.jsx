import React, { useState } from "react";
import "./Loginpopup.css";
import { assets } from "../../assets/assets/frontend_assets/assets";
import { FaEye, FaEyeSlash, FaShieldAlt, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Loginpopup = ({ setShowLogin, initialPortal = "customer" }) => {
  const [portal, setPortal] = useState(initialPortal); // "customer" | "admin"
  const [currState, setCurrState] = useState("Login");

  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  // =========================
  // DEMO AUTOFILLS
  // =========================
  const fillDemoAdmin = () => {
    setEmail("admin@tomato.com");
    setPassword("Admin@123");
    setError("");
  };

  const fillRishiAdmin = () => {
    setEmail("srishikesh24052002@gmail.com");
    setError("");
  };

  const fillDemoUser = () => {
    setEmail("user@tomato.com");
    setPassword("User@123");
    setError("");
  };

  // =========================
  // SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // ==================================================
      // LOGIN
      // ==================================================
      if (currState === "Login") {
        if (!email.trim() || !password.trim()) {
          setError("Email/Mobile Number and Password are required.");
          setLoading(false);
          return;
        }

        const response = await axios.post(
          "http://localhost:4000/api/users/login",
          {
            login: email.trim(),
            password: password,
          }
        );

        const userData = response.data.user;
        const role = userData?.role?.toLowerCase() || "user";

        // Admin Portal check
        if (portal === "admin" && role !== "admin") {
          setError(
            "Access Denied: This account does not have Admin privileges. Please use Customer login or an Admin account."
          );
          setLoading(false);
          return;
        }

        // Save Auth
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }

        if (userData) {
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("role", role);
        }

        if (role === "admin") {
          setSuccess("👑 Admin Login Successful! Taking you to Dashboard...");
          setTimeout(() => {
            setShowLogin(false);
            navigate("/admin");
            window.location.reload();
          }, 600);
        } else {
          setSuccess("✅ Login successful! Welcome back.");
          setTimeout(() => {
            setShowLogin(false);
            window.location.reload();
          }, 600);
        }
      }

      // ==================================================
      // SIGN UP
      // ==================================================
      else {
        if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
          setError("All fields are required.");
          setLoading(false);
          return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
          setError("Please enter a valid email address.");
          setLoading(false);
          return;
        }

        if (phone.length < 10) {
          setError("Please enter a valid 10+ digit mobile number.");
          setLoading(false);
          return;
        }

        if (password.length < 6) {
          setError("Password must contain at least 6 characters.");
          setLoading(false);
          return;
        }

        // If signing up as admin, verify secret key
        let targetRole = "user";
        if (portal === "admin") {
          if (adminKey.trim() !== "ADMIN2026") {
            setError("Invalid Admin Secret Key. Use 'ADMIN2026' to create an Admin account.");
            setLoading(false);
            return;
          }
          targetRole = "admin";
        }

        const response = await axios.post(
          "http://localhost:4000/api/users/register",
          {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password: password,
            role: targetRole,
          }
        );

        setSuccess(
          targetRole === "admin"
            ? "🎉 Admin Account created! Please login now."
            : "🎉 Registration successful! Please login."
        );

        setName("");
        setEmail("");
        setPhone("");
        setPassword("");
        setAdminKey("");

        setTimeout(() => {
          setCurrState("Login");
          setSuccess("");
        }, 1200);
      }
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data?.message ||
          err.response.data?.error ||
          `Request failed (${err.response.status})`
        );
      } else if (err.request) {
        setError("Cannot connect to backend server. Verify port 4000 is running.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchPortal = (newPortal) => {
    setPortal(newPortal);
    setError("");
    setSuccess("");
    setCurrState("Login");
  };

  return (
    <div className="login-popup">
      <form className="login-popup-container" onSubmit={handleSubmit}>
        {/* =========================
            HEADER & CLOSE
        ========================= */}
        <div className="login-popup-title">
          <div className="title-with-badge">
            <h2>{currState}</h2>
            {portal === "admin" && <span className="admin-badge-pill">🛡️ Admin Mode</span>}
          </div>

          <img
            src={assets.cross_icon}
            alt="Close"
            onClick={() => setShowLogin(false)}
          />
        </div>

        {/* =========================
            ROLE / PORTAL SWITCHER
        ========================= */}
        <div className="portal-switcher">
          <button
            type="button"
            className={`portal-tab ${portal === "customer" ? "active" : ""}`}
            onClick={() => switchPortal("customer")}
          >
            <FaUser className="portal-icon" /> Customer
          </button>
          <button
            type="button"
            className={`portal-tab ${portal === "admin" ? "active-admin" : ""}`}
            onClick={() => switchPortal("admin")}
          >
            <FaShieldAlt className="portal-icon" /> Admin Portal
          </button>
        </div>

        {portal === "admin" && (
          <div className="admin-helper-box">
            <span>🛡️ Authorized Access Only</span>
            <div className="quick-fills">
              <button type="button" onClick={fillDemoAdmin} className="quick-fill-btn">
                ⚡ Demo Admin
              </button>
              <button type="button" onClick={fillRishiAdmin} className="quick-fill-btn">
                ⚡ Rishi Admin
              </button>
            </div>
          </div>
        )}

        {portal === "customer" && currState === "Login" && (
          <div className="customer-helper-box">
            <button type="button" onClick={fillDemoUser} className="quick-fill-btn-subtle">
              ⚡ Fill Demo Customer
            </button>
          </div>
        )}

        {/* =========================
            INPUTS
        ========================= */}
        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <input
              type="text"
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type={currState === "Login" ? "text" : "email"}
            placeholder={currState === "Login" ? "Email or Mobile Number" : "Your Email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {currState === "Sign Up" && (
            <input
              type="tel"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 15);
                setPhone(value);
              }}
              required
            />
          )}

          {currState === "Sign Up" && portal === "admin" && (
            <input
              type="password"
              placeholder="Admin Secret Key (Enter: ADMIN2026)"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              required
            />
          )}

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
        </div>

        {/* MESSAGES */}
        {error && <p className="login-error">{error}</p>}
        {success && <p className="login-success">{success}</p>}

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          className={portal === "admin" ? "btn-admin-submit" : ""}
          disabled={loading}
        >
          {loading
            ? "Verifying..."
            : portal === "admin"
            ? currState === "Login"
              ? "Login as Admin →"
              : "Register New Admin"
            : currState === "Login"
            ? "Login"
            : "Create Account"}
        </button>

        {/* TERMS */}
        <div className="login-popup-condition">
          <input type="checkbox" required defaultChecked />
          <p>By continuing, I agree to the terms of use & privacy policy.</p>
        </div>

        {/* SWITCH LOGIN / SIGN UP */}
        {currState === "Login" ? (
          <p className="switch-text">
            Don't have an account?{" "}
            <span onClick={() => { setCurrState("Sign Up"); setError(""); }}>
              Create Account
            </span>
          </p>
        ) : (
          <p className="switch-text">
            Already have an account?{" "}
            <span onClick={() => { setCurrState("Login"); setError(""); }}>
              Login here
            </span>
          </p>
        )}
      </form>
    </div>
  );
};

export default Loginpopup;
