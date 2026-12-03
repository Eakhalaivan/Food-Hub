import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Globe,
  Zap,
  Star,
  Check,
  ChevronDown,
  Phone,
  KeyRound,
  Sparkles,
  Loader2,
} from "lucide-react";
import "./AuthPage.css";

const AuthPage = ({ mode = "login" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Parse query params
  const queryParams = new URLSearchParams(location.search);
  const initialPortalParam = queryParams.get("portal") || "customer";
  const initialModeParam = queryParams.get("mode") || mode;

  const [portal, setPortal] = useState(initialPortalParam); // "customer" | "admin"
  const [currState, setCurrState] = useState(
    initialModeParam === "signup" ? "Sign Up" : "Login"
  ); // "Login" | "Sign Up" | "Forgot Password" | "Reset Password"

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Forgot / Reset password state
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sync state if URL query changes
  useEffect(() => {
    const qPortal = queryParams.get("portal");
    const qMode = queryParams.get("mode");
    if (qPortal) setPortal(qPortal);
    if (qMode) setCurrState(qMode === "signup" ? "Sign Up" : "Login");
  }, [location.search]);

  // Demo auto-fill helpers
  const fillDemoAdmin = () => {
    setEmail("admin@tomato.com");
    setPassword("Admin@123");
    setError("");
    setSuccess("Filled Admin demo credentials.");
  };

  const fillDemoCustomer = () => {
    setEmail("user@tomato.com");
    setPassword("User@123");
    setError("");
    setSuccess("Filled Customer demo credentials.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (currState === "Login") {
        if (!email.trim() || !password.trim()) {
          setError("Email or Mobile Number and Password are required.");
          setLoading(false);
          return;
        }

        const response = await axios.post("http://localhost:4000/api/auth/login", {
          login: email.trim(),
          password: password,
          role: portal === "admin" ? "admin" : undefined,
        });

        const userData = response.data.data?.user || response.data.user;
        const token = response.data.data?.token || response.data.token;
        const role = userData?.role?.toLowerCase() || "customer";

        if (portal === "admin" && role !== "admin") {
          setError("Access Denied: This account does not have Admin privileges.");
          setLoading(false);
          return;
        }

        if (token) localStorage.setItem("token", token);
        if (userData) {
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("role", role);
        }

        window.dispatchEvent(new Event("storage"));

        setSuccess(`Welcome back, ${userData?.name || "User"}! Redirecting...`);
        setTimeout(() => {
          if (role === "admin" || portal === "admin") {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 700);
      } else if (currState === "Sign Up") {
        if (!name.trim() || !email.trim() || !password.trim()) {
          setError("Please fill in Name, Email and Password.");
          setLoading(false);
          return;
        }

        if (portal === "admin" && adminKey.trim() !== "ADMIN2026") {
          setError("Invalid Admin Secret Key. Contact management for authorization.");
          setLoading(false);
          return;
        }

        const response = await axios.post("http://localhost:4000/api/auth/register", {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          password: password,
          role: portal === "admin" ? "admin" : "customer",
        });

        const userData = response.data.data?.user || response.data.user;
        const token = response.data.data?.token || response.data.token;
        const role = userData?.role?.toLowerCase() || portal;

        if (token) localStorage.setItem("token", token);
        if (userData) {
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("role", role);
        }

        window.dispatchEvent(new Event("storage"));

        setSuccess("🎉 Account created successfully! Redirecting...");
        setTimeout(() => {
          if (role === "admin") {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 900);
      } else if (currState === "Forgot Password") {
        if (!email.trim()) {
          setError("Please enter your registered email address.");
          setLoading(false);
          return;
        }

        const res = await axios.post("http://localhost:4000/api/auth/forgot-password", {
          email: email.trim(),
        });

        const generatedToken = res.data.data?.reset_token;
        if (generatedToken) {
          setResetToken(generatedToken);
          setSuccess(`✅ Reset token generated: ${generatedToken}`);
          setTimeout(() => setCurrState("Reset Password"), 1600);
        } else {
          setSuccess(res.data.message || "Reset instructions sent to your email.");
        }
      } else if (currState === "Reset Password") {
        if (!resetToken.trim() || !newPassword.trim()) {
          setError("Please provide the reset token and your new password.");
          setLoading(false);
          return;
        }

        if (newPassword.length < 6) {
          setError("New password must be at least 6 characters.");
          setLoading(false);
          return;
        }

        await axios.post("http://localhost:4000/api/auth/reset-password", {
          token: resetToken.trim(),
          new_password: newPassword,
        });

        setSuccess("🎉 Password reset successfully! You can now log in.");
        setPassword("");
        setNewPassword("");
        setResetToken("");
        setTimeout(() => {
          setCurrState("Login");
          setSuccess("");
        }, 1400);
      }
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data?.message ||
          err.response.data?.error ||
          `Request failed with status ${err.response.status}`
        );
      } else if (err.request) {
        setError("Cannot connect to FoodHub backend server (port 4000).");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchPortal = (p) => {
    setPortal(p);
    setError("");
    setSuccess("");
  };

  const switchState = (st) => {
    setCurrState(st);
    setError("");
    setSuccess("");
  };

  // Animation variants
  const fadeInVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
  };

  const heroStagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const heroItem = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div
      className="exact-auth-viewport"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Top Floating Back Link */}
      <motion.button
        type="button"
        className="exact-floating-back-btn"
        onClick={() => navigate("/")}
        title="Return to FoodHub Store"
        whileHover={{ scale: 1.04, x: -3 }}
        whileTap={{ scale: 0.96 }}
      >
        <ArrowLeft className="back-arrow-icon" size={14} />
        <span>Back to FoodHub</span>
      </motion.button>

      {/* Top Right Language Selector Pill */}
      <motion.div
        className="exact-lang-selector-pill"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
      >
        <Globe className="lang-globe-icon" size={14} />
        <span>English</span>
        <ChevronDown className="lang-arrow" size={12} />
      </motion.div>

      <div className="exact-auth-split-wrapper">
        {/* ======================================================== */}
        {/* LEFT COLUMN: BRAND HERO & STEAMING ROYAL BIRYANI ARTWORK */}
        {/* ======================================================== */}
        <div className="exact-auth-left-pane">
          {/* Subtle Floating Ambient Particles */}
          <div className="ambient-particles-container">
            <motion.div
              className="particle-dot p1"
              animate={{ y: [0, -25, 0], opacity: [0.3, 0.8, 0.3] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            />
            <motion.div
              className="particle-dot p2"
              animate={{ y: [0, -35, 0], opacity: [0.2, 0.7, 0.2] }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: 1 }}
            />
            <motion.div
              className="particle-dot p3"
              animate={{ y: [0, -20, 0], opacity: [0.3, 0.9, 0.3] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 2 }}
            />
          </div>

          {/* Top Brand Logo */}
          <motion.div
            className="exact-left-brand-row"
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span className="exact-chef-hat-icon-svg">
              <svg viewBox="0 0 40 40" className="svg-hat-white">
                <path
                  d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15 24C16.5 26 23.5 26 25 24"
                  stroke="#ff5e00"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path d="M14 28H26" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                <path d="M16 31V34M24 31V34" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <div className="exact-brand-text-block">
              <span className="exact-brand-name">
                Food<span className="exact-hub-accent">Hub</span>
              </span>
              <small className="exact-brand-motto">Good Food. Good Mood.</small>
            </div>
          </motion.div>

          {/* Staggered Animated Headline Copy */}
          <motion.div
            className="exact-left-hero-copy"
            variants={heroStagger}
            initial="hidden"
            animate="visible"
          >
            <motion.span className="exact-script-welcome" variants={heroItem}>
              {currState === "Sign Up" ? "Join Us Today!" : "Welcome Back!"}
            </motion.span>

            <motion.h1 className="exact-hero-bold-title" variants={heroItem}>
              Delicious Food
              <br />
              <span className="title-awaits-line">
                <span className="gradient-shimmer-text">Awaits You</span>
                <svg className="swoosh-svg" viewBox="0 0 200 20" fill="none">
                  <path
                    d="M5 14C55 2 145 2 195 14"
                    stroke="#ff7b00"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p className="exact-hero-subtitle" variants={heroItem}>
              {currState === "Sign Up"
                ? "Create your account to start your food journey with FoodHub"
                : "Sign in to continue your food journey with FoodHub"}
            </motion.p>

            {/* 3-Pillar Trust Ribbon */}
            <motion.div className="exact-trust-ribbon" variants={heroItem}>
              <motion.div
                className="trust-ribbon-item"
                whileHover={{ scale: 1.05, y: -2 }}
              >
                <span className="trust-icon lightning">
                  <Zap size={14} className="icon-bolt" />
                </span>
                <div className="trust-text">
                  <strong>Fast Delivery</strong>
                  <small>30 mins or less</small>
                </div>
              </motion.div>
              <div className="trust-divider" />
              <motion.div
                className="trust-ribbon-item"
                whileHover={{ scale: 1.05, y: -2 }}
              >
                <span className="trust-icon shield">
                  <ShieldCheck size={14} className="icon-shield" />
                </span>
                <div className="trust-text">
                  <strong>Secure &amp; Safe</strong>
                  <small>Payments</small>
                </div>
              </motion.div>
              <div className="trust-divider" />
              <motion.div
                className="trust-ribbon-item"
                whileHover={{ scale: 1.05, y: -2 }}
              >
                <span className="trust-icon star">
                  <Star size={14} className="icon-star" />
                </span>
                <div className="trust-text">
                  <strong>Top Rated</strong>
                  <small>4.8 / 5</small>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: FLOATING CLEAN WHITE AUTH FORM CARD */}
        {/* ======================================================== */}
        <div className="exact-auth-right-pane">
          <motion.div
            className="exact-auth-card"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Top Logo Inside Card */}
            <div className="card-top-logo-block">
              <span className="card-hat-icon">
                <svg viewBox="0 0 40 40" className="svg-hat-dark">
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
              <span className="card-brand-title">
                Food<span className="hub-orange">Hub</span>
              </span>
              <div className="card-brand-motto-strip">
                <span className="strip-line" />
                <small className="strip-text">Good Food. Good Mood.</small>
                <span className="strip-line" />
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="card-heading-group">
              <h2 className="card-title">
                {currState === "Login" && "Welcome Back"}
                {currState === "Sign Up" && "Create an Account"}
                {currState === "Forgot Password" && "Reset Password"}
                {currState === "Reset Password" && "Set New Password"}
              </h2>
              <p className="card-subtitle">
                {currState === "Login" && "Sign in to access your account"}
                {currState === "Sign Up" && "Sign up to start your food journey"}
                {currState === "Forgot Password" && "Enter your email to receive a password reset token"}
                {currState === "Reset Password" && "Enter the token and create your new password"}
              </p>
            </div>

            {/* Portal Switcher Tabs (Customer vs Admin Portal) */}
            <div className="exact-portal-toggle-container">
              <button
                type="button"
                className={`exact-portal-tab ${portal === "customer" ? "active" : ""}`}
                onClick={() => switchPortal("customer")}
              >
                {portal === "customer" && <div className="active-tab-glow" />}
                <span className="tab-content-wrap">
                  <User size={15} className="tab-icon" />
                  <span>Customer</span>
                </span>
              </button>
              <button
                type="button"
                className={`exact-portal-tab ${portal === "admin" ? "active" : ""}`}
                onClick={() => switchPortal("admin")}
              >
                {portal === "admin" && <div className="active-tab-glow" />}
                <span className="tab-content-wrap">
                  <ShieldCheck size={15} className="tab-icon" />
                  <span>Admin Portal</span>
                </span>
              </button>
            </div>

            {/* Quick Demo Credentials Autofill Pill */}
            <motion.button
              type="button"
              className="exact-demo-fill-pill"
              onClick={portal === "admin" ? fillDemoAdmin : fillDemoCustomer}
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.985 }}
            >
              <Zap size={14} className="demo-lightning" />
              <span>
                {portal === "admin"
                  ? "Fill Demo Admin Credentials"
                  : "Fill Demo Customer Credentials"}
              </span>
            </motion.button>

            {/* Feedback Notifications */}
            <AnimatePresence>
              {error && (
                <motion.div
                  className="exact-auth-error-alert"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div
                  className="exact-auth-success-alert"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="exact-auth-form">
              {/* Sign Up Fields: Full Name & Phone Number */}
              {currState === "Sign Up" && (
                <>
                  <div className="exact-input-group">
                    <label className="exact-input-label">Full Name</label>
                    <div className="exact-input-box">
                      <User size={16} className="input-field-icon" />
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="exact-text-input"
                      />
                    </div>
                  </div>

                  <div className="exact-input-group">
                    <label className="exact-input-label">Phone Number (Optional)</label>
                    <div className="exact-input-box">
                      <Phone size={16} className="input-field-icon" />
                      <input
                        type="tel"
                        placeholder="e.g. +91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="exact-text-input"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Admin Secret Key (Registration only) */}
              {currState === "Sign Up" && portal === "admin" && (
                <div className="exact-input-group admin-key-group">
                  <label className="exact-input-label">Admin Secret Key</label>
                  <div className="exact-input-box">
                    <KeyRound size={16} className="input-field-icon" />
                    <input
                      type="password"
                      placeholder="Enter Admin Authorization Key (ADMIN2026)"
                      value={adminKey}
                      onChange={(e) => setAdminKey(e.target.value)}
                      required
                      className="exact-text-input"
                    />
                  </div>
                </div>
              )}

              {/* Email or Mobile Number Input (Login, Sign Up, Forgot Password) */}
              {currState !== "Reset Password" && (
                <div className="exact-input-group">
                  <label className="exact-input-label">Email or Mobile Number</label>
                  <div className="exact-input-box">
                    <Mail size={16} className="input-field-icon" />
                    <input
                      type="text"
                      placeholder="Enter your email or mobile number"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="exact-text-input"
                    />
                  </div>
                </div>
              )}

              {/* Password Input (Login & Sign Up) */}
              {(currState === "Login" || currState === "Sign Up") && (
                <div className="exact-input-group">
                  <div className="password-label-row">
                    <label className="exact-input-label">Password</label>
                    {currState === "Login" && (
                      <button
                        type="button"
                        className="forgot-pass-btn"
                        onClick={() => switchState("Forgot Password")}
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="exact-input-box">
                    <Lock size={16} className="input-field-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="exact-text-input"
                    />
                    <button
                      type="button"
                      className="password-eye-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Reset Password Fields */}
              {currState === "Reset Password" && (
                <>
                  <div className="exact-input-group">
                    <label className="exact-input-label">Reset Token</label>
                    <div className="exact-input-box">
                      <KeyRound size={16} className="input-field-icon" />
                      <input
                        type="text"
                        placeholder="Paste reset token from email"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        required
                        className="exact-text-input"
                      />
                    </div>
                  </div>

                  <div className="exact-input-group">
                    <label className="exact-input-label">New Password</label>
                    <div className="exact-input-box">
                      <Lock size={16} className="input-field-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter at least 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="exact-text-input"
                      />
                      <button
                        type="button"
                        className="password-eye-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Submit CTA Button */}
              <motion.button
                type="submit"
                className="exact-auth-submit-btn"
                disabled={loading}
                whileHover={!loading ? { scale: 1.015, y: -2 } : {}}
                whileTap={!loading ? { scale: 0.985 } : {}}
              >
                {loading ? (
                  <span className="btn-loading-content">
                    <Loader2 size={18} className="spinner-icon" />
                    <span>Please wait...</span>
                  </span>
                ) : (
                  <span className="btn-inner-content">
                    <span>
                      {currState === "Login" && "Sign In to FoodHub"}
                      {currState === "Sign Up" && "Create FoodHub Account"}
                      {currState === "Forgot Password" && "Send Reset Token"}
                      {currState === "Reset Password" && "Update Password"}
                    </span>
                    <span className="btn-arrow-circle">
                      <ArrowRight size={14} className="submit-arrow-icon" />
                    </span>
                  </span>
                )}
              </motion.button>

              {/* Terms of Service Checkbox (Login & Sign Up) */}
              {(currState === "Login" || currState === "Sign Up") && (
                <label className="exact-terms-checkbox-label">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="exact-checkbox-input"
                    required
                  />
                  <span className="checkbox-custom-box">
                    {agreedToTerms && <Check size={11} className="check-svg" />}
                  </span>
                  <span className="terms-text">
                    I agree to FoodHub's{" "}
                    <Link to="/about" className="terms-link">
                      Terms of Service
                    </Link>{" "}
                    &amp;{" "}
                    <Link to="/about" className="terms-link">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              )}

              {/* Subtle OR Divider */}
              <div className="exact-auth-divider">
                <span className="divider-line" />
                <span className="divider-text">or</span>
                <span className="divider-line" />
              </div>

              {/* Switch State Link */}
              <div className="exact-switch-state-row">
                {currState === "Login" && (
                  <p className="switch-text">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      className="switch-action-btn"
                      onClick={() => switchState("Sign Up")}
                    >
                      <span>Create an account</span>
                      <ArrowRight size={13} className="inline-arrow" />
                    </button>
                  </p>
                )}

                {currState === "Sign Up" && (
                  <p className="switch-text">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="switch-action-btn"
                      onClick={() => switchState("Login")}
                    >
                      <span>Sign In</span>
                      <ArrowRight size={13} className="inline-arrow" />
                    </button>
                  </p>
                )}

                {(currState === "Forgot Password" || currState === "Reset Password") && (
                  <p className="switch-text">
                    Remember your password?{" "}
                    <button
                      type="button"
                      className="switch-action-btn"
                      onClick={() => switchState("Login")}
                    >
                      <span>Back to Sign In</span>
                      <ArrowRight size={13} className="inline-arrow" />
                    </button>
                  </p>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AuthPage;
