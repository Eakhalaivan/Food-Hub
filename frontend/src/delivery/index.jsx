import React, { useState, useEffect } from "react";
import {
  Home,
  Clock,
  Bell,
  Compass,
  DollarSign,
  FileText,
  User,
  Settings,
  MapPin,
  Star,
  Trophy,
  Crown,
  ChevronDown,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Zap,
  Phone,
  MessageSquare,
  Check,
  CheckCircle2,
  X,
  Package,
  SlidersHorizontal,
  Flame,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Navigation,
  Radio,
  Search,
  Award,
  AlertCircle,
  CreditCard,
  Download,
  RefreshCw,
  Volume2,
  VolumeX,
  BatteryCharging,
  Power,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import API from "../shared/services/api";
import { getSocket, playNotificationSound } from "../shared/services/socket";
import "./delivery.css";

const DeliveryPortal = () => {
  // Navigation & Duty State
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isOnline, setIsOnline] = useState(true);
  const [currentLocation, setCurrentLocation] = useState("Chennai, Tamil Nadu");
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Duty timer (e.g. 6h 45m 18s)
  const [dutyShiftSeconds, setDutyShiftSeconds] = useState(24318);
  const [autoAccept, setAutoAccept] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState("T. Nagar");

  // Active Mission & Timer
  const [timerSeconds, setTimerSeconds] = useState(317); // 00:05:17
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [activeTripStage, setActiveTripStage] = useState("PICKED_UP"); // "ASSIGNED" | "ARRIVED_AT_RESTAURANT" | "PICKED_UP" | "ARRIVED_AT_CUSTOMER" | "DELIVERED"
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  // Active Order Data
  const [activeOrder, setActiveOrder] = useState({
    id: "FH20261173",
    type: "Food Order",
    restaurant: "Biryani House",
    restaurantAddress: "14, 2nd Avenue, Anna Nagar West, Chennai",
    customer: "Priya Sharma",
    customerPhone: "+91 98765 43210",
    customerAddress: "Flat 402, Sunshine Heights, 12th Main Road, T. Nagar",
    itemsCount: 2,
    orderTotal: 320.0,
    items: [
      { name: "Royal Dum Handi Chicken Biryani", qty: 1, price: 260.0 },
      { name: "Mirchi Ka Salan & Raita", qty: 1, price: 60.0 },
    ],
    payout: 60.0,
    etaMins: 5,
  });

  // Incoming Trip Requests Queue
  const [incomingOffer, setIncomingOffer] = useState(null);
  const [offerCountdown, setOfferCountdown] = useState(45);
  const [deliveryRequests, setDeliveryRequests] = useState([
    {
      id: "FH20261174",
      restaurant: "Milano Artisan Pizza",
      restaurantAddress: "Nungambakkam High Road, Chennai",
      pickupDistance: "1.8 km",
      customer: "Arun Swaminathan",
      customerPhone: "+91 97112 34567",
      customerAddress: "Flat 3B, Sterling Road, Nungambakkam",
      dropoffDistance: "3.2 km",
      items: ["1x Margherita Rustica", "1x Truffle Garlic Bread"],
      payout: 75.0,
      breakdown: "Base ₹45 + Dist ₹15 + Surge ₹15",
      urgentTimer: 38,
      isSurge: true,
    },
    {
      id: "FH20261175",
      restaurant: "Chai Kings",
      restaurantAddress: "Sterling Road, Chennai",
      pickupDistance: "0.8 km",
      customer: "Meera Krishnan",
      customerPhone: "+91 98401 56789",
      customerAddress: "22, Kothari Road, Nungambakkam",
      dropoffDistance: "1.5 km",
      items: ["1x Ginger Chai Flask", "2x Bun Maska"],
      payout: 55.0,
      breakdown: "Base ₹35 + Dist ₹10 + Quick ₹10",
      urgentTimer: 45,
      isSurge: false,
    },
    {
      id: "FH20261176",
      restaurant: "Anjappar Chettinad",
      restaurantAddress: "Kodambakkam Main Road, Chennai",
      pickupDistance: "2.5 km",
      customer: "Vikram Rathod",
      customerPhone: "+91 99620 98765",
      customerAddress: "56, 1st Cross Street, Trustpuram",
      dropoffDistance: "4.1 km",
      items: ["1x Chettinad Pepper Chicken", "3x Veechu Parotta"],
      payout: 95.0,
      breakdown: "Base ₹50 + Dist ₹25 + Surge ₹20",
      urgentTimer: 42,
      isSurge: true,
    },
  ]);

  // Real-time Earnings State
  const [todayEarnings, setTodayEarnings] = useState(1250.0);
  const [todayDeliveriesCount, setTodayDeliveriesCount] = useState(8);
  const [weeklyBalance, setWeeklyBalance] = useState(8450.0);
  const [tipsTotal, setTipsTotal] = useState(185.0);
  const [chartTimeframe, setChartTimeframe] = useState("This Week");
  const [showCashoutModal, setShowCashoutModal] = useState(false);
  const [cashoutSuccess, setCashoutSuccess] = useState(false);

  // Delivery History
  const [historyFilter, setHistoryFilter] = useState("Today");
  const [historySearch, setHistorySearch] = useState("");
  const [completedDeliveries, setCompletedDeliveries] = useState([
    {
      id: "FH20261172",
      restaurant: "Anjappar Chettinad",
      customer: "Rajesh V.",
      address: "T. Nagar, Chennai",
      time: "Today, 11:30 AM",
      distance: "3.1 km",
      duration: "18 mins",
      rating: 5.0,
      payout: 65.0,
      status: "Delivered",
    },
    {
      id: "FH20261171",
      restaurant: "Subway Anna Nagar",
      customer: "Divya S.",
      address: "Kilpauk, Chennai",
      time: "Today, 10:15 AM",
      distance: "1.9 km",
      duration: "15 mins",
      rating: 5.0,
      payout: 50.0,
      status: "Delivered",
    },
    {
      id: "FH20261170",
      restaurant: "Copper Chimney",
      customer: "Karthik N.",
      address: "Cathedral Road, Chennai",
      time: "Today, 09:20 AM",
      distance: "4.2 km",
      duration: "24 mins",
      rating: 5.0,
      payout: 85.0,
      status: "Delivered",
    },
    {
      id: "FH20261169",
      restaurant: "Dindigul Thalappakatti",
      customer: "Sneha P.",
      address: "T. Nagar, Chennai",
      time: "Today, 08:40 AM",
      distance: "3.5 km",
      duration: "22 mins",
      rating: 4.8,
      payout: 70.0,
      status: "Delivered",
    },
    {
      id: "FH20261168",
      restaurant: "Starbucks Express",
      customer: "Sandeep M.",
      address: "Royapettah, Chennai",
      time: "Today, 07:55 AM",
      distance: "2.1 km",
      duration: "14 mins",
      rating: 5.0,
      payout: 60.0,
      status: "Delivered",
    },
  ]);

  // Settings State
  const [audioAlerts, setAudioAlerts] = useState(true);
  const [voiceNav, setVoiceNav] = useState(true);
  const [preferredNav, setPreferredNav] = useState("Google Maps");
  const [deliveryRadius, setDeliveryRadius] = useState(8);
  const [acceptCod, setAcceptCod] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, title: "New Order #FH20261173 Assigned", time: "2 mins ago", unread: true },
    { id: 2, title: "₹1,250 Payout Credited to Wallet", time: "1 hour ago", unread: true },
    { id: 3, title: "Daily Quest: 8/10 Trips Completed", time: "3 hours ago", unread: false },
  ]);

  // Live timer countdown for active trip
  useEffect(() => {
    const timer = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      if (isOnline) {
        setDutyShiftSeconds((s) => s + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isOnline]);

  // Format seconds into HH:MM:SS
  const formatTimer = (totalSec) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  };

  // Socket.IO for Live Delivery Offers & Real-Time Sync
  useEffect(() => {
    try {
      const socket = getSocket();
      socket.emit("join:delivery", 1);

      const handleNewAssignment = (data) => {
        if (audioAlerts) playNotificationSound("urgent");
        const newOffer = {
          assignmentId: data.assignmentId,
          orderId: data.orderId || "FH20261177",
          payout: data.payoutFee || 70,
          restaurant: data.restaurantName || "Biryani House",
          restaurantAddress: data.restaurantAddress || "T. Nagar, Chennai",
          customerAddress: data.customerAddress || "Indiranagar, Chennai",
          customerName: data.customerName || "Priya Sharma",
          customerPhone: data.customerPhone || "+91 98765 43210",
          distance: `${data.distanceKm || 2.4} km`,
        };
        setIncomingOffer(newOffer);
        setOfferCountdown(45);

        // Also add to request list
        setDeliveryRequests((prev) => [
          {
            id: newOffer.orderId,
            restaurant: newOffer.restaurant,
            restaurantAddress: newOffer.restaurantAddress,
            pickupDistance: newOffer.distance,
            customer: newOffer.customerName,
            customerPhone: newOffer.customerPhone,
            customerAddress: newOffer.customerAddress,
            dropoffDistance: "3.0 km",
            items: ["2x Chef Specials"],
            payout: newOffer.payout,
            breakdown: `Base ₹${newOffer.payout - 20} + Surge ₹20`,
            urgentTimer: 45,
            isSurge: true,
          },
          ...prev,
        ]);
      };

      socket.on("delivery:new_assignment", handleNewAssignment);
      return () => {
        socket.off("delivery:new_assignment", handleNewAssignment);
      };
    } catch {
      // Non-blocking fallback
    }
  }, [audioAlerts]);

  // Countdown timer for incoming trip offer
  useEffect(() => {
    let t;
    if (incomingOffer && offerCountdown > 0) {
      t = setInterval(() => setOfferCountdown((c) => c - 1), 1000);
    } else if (offerCountdown === 0 && incomingOffer) {
      setIncomingOffer(null);
      setOfferCountdown(45);
    }
    return () => clearInterval(t);
  }, [incomingOffer, offerCountdown]);

  // Duty Toggle
  const handleToggleOnline = () => {
    const next = !isOnline;
    setIsOnline(next);
    if (audioAlerts) playNotificationSound("subtle");
    try {
      API.put("/deliveries/availability", { driver_id: 1, is_online: next }).catch(() => {});
    } catch {}
  };

  // Accept a Delivery Request
  const handleAcceptRequest = (req) => {
    if (audioAlerts) playNotificationSound("urgent");
    // Remove from request queue
    setDeliveryRequests((prev) => prev.filter((r) => r.id !== req.id));
    setIncomingOffer(null);

    // Set as active order
    setActiveOrder({
      id: req.id,
      type: "Food Order",
      restaurant: req.restaurant,
      restaurantAddress: req.restaurantAddress,
      customer: req.customer,
      customerPhone: req.customerPhone,
      customerAddress: req.customerAddress,
      itemsCount: req.items.length,
      orderTotal: 450.0,
      items: req.items.map((name) => ({ name, qty: 1, price: 200.0 })),
      payout: req.payout,
      etaMins: 15,
    });
    setActiveTripStage("ASSIGNED");
    setTimerSeconds(900); // 15 mins
    setOtpInput("");
    setOtpVerified(false);
    setActiveTab("Active Deliveries");
  };

  // Decline a Delivery Request
  const handleDeclineRequest = (reqId) => {
    setDeliveryRequests((prev) => prev.filter((r) => r.id !== reqId));
    if (incomingOffer && incomingOffer.orderId === reqId) {
      setIncomingOffer(null);
    }
  };

  // Complete active order delivery with OTP
  const handleCompleteDelivery = () => {
    if (otpInput === "4821" || otpInput.trim().length === 4) {
      setOtpVerified(true);
      setActiveTripStage("DELIVERED");
      const earned = activeOrder.payout || 60.0;
      setTodayEarnings((e) => e + earned);
      setTodayDeliveriesCount((c) => c + 1);
      setWeeklyBalance((w) => w + earned);

      // Add to completed history
      setCompletedDeliveries((prev) => [
        {
          id: activeOrder.id,
          restaurant: activeOrder.restaurant,
          customer: activeOrder.customer,
          address: activeOrder.customerAddress,
          time: "Just Now",
          distance: "2.4 km",
          duration: "18 mins",
          rating: 5.0,
          payout: earned,
          status: "Delivered",
        },
        ...prev,
      ]);

      // Add notification
      setNotifications((prev) => [
        {
          id: Date.now(),
          title: `✓ Order #${activeOrder.id} Delivered! +₹${earned.toFixed(2)} credited`,
          time: "Just now",
          unread: true,
        },
        ...prev,
      ]);

      if (audioAlerts) playNotificationSound("cash");
      alert(`🎉 Delivery Completed! ₹${earned.toFixed(2)} has been credited to your FoodHub wallet.`);
    } else {
      alert("Please enter the 4-digit customer delivery OTP (Demo PIN: 4821).");
    }
  };

  // Execute Cashout
  const handleConfirmCashout = () => {
    setCashoutSuccess(true);
    setWeeklyBalance(0.0);
    setTimeout(() => {
      setShowCashoutModal(false);
      setCashoutSuccess(false);
    }, 2200);
  };

  // Location selector
  const locationsList = [
    "Chennai, Tamil Nadu",
    "T. Nagar, Chennai",
    "Anna Nagar West, Chennai",
    "Velachery, Chennai",
    "Nungambakkam, Chennai",
    "Indiranagar, Bengaluru",
  ];

  return (
    <div className="delivery-partner-layout">
      {/* ======================================================== */}
      {/* 1. LEFT SIDEBAR (Dark Navy/Slate)                        */}
      {/* ======================================================== */}
      <aside className="delivery-sidebar">
        {/* Brand Header */}
        <div className="sidebar-brand-header">
          <div className="brand-chef-icon-wrap">
            <span role="img" aria-label="chef">👨‍🍳</span>
          </div>
          <div className="brand-text-col">
            <h2>Food<span>Hub</span></h2>
            <p>Good Food, Good Mood.</p>
          </div>
        </div>

        {/* Sidebar Nav Menu */}
        <nav className="sidebar-nav-menu">
          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("Dashboard")}
          >
            <span className="nav-btn-icon"><Home size={17} /></span>
            <span className="nav-menu-text">Dashboard</span>
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Availability" ? "active" : ""}`}
            onClick={() => setActiveTab("Availability")}
          >
            <span className="nav-btn-icon"><Clock size={17} /></span>
            <span className="nav-menu-text">Availability</span>
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Delivery Requests" ? "active" : ""}`}
            onClick={() => setActiveTab("Delivery Requests")}
          >
            <span className="nav-btn-icon"><MessageSquare size={17} /></span>
            <span className="nav-menu-text">Delivery Requests</span>
            {deliveryRequests.length > 0 && (
              <span className="nav-badge-count">{deliveryRequests.length}</span>
            )}
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Active Deliveries" ? "active" : ""}`}
            onClick={() => setActiveTab("Active Deliveries")}
          >
            <span className="nav-btn-icon"><Compass size={17} /></span>
            <span className="nav-menu-text">Active Deliveries</span>
            {activeTripStage !== "DELIVERED" && (
              <span className="nav-badge-pulse" />
            )}
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Earnings" ? "active" : ""}`}
            onClick={() => setActiveTab("Earnings")}
          >
            <span className="nav-btn-icon"><DollarSign size={17} /></span>
            <span className="nav-menu-text">Earnings</span>
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Delivery History" ? "active" : ""}`}
            onClick={() => setActiveTab("Delivery History")}
          >
            <span className="nav-btn-icon"><FileText size={17} /></span>
            <span className="nav-menu-text">Delivery History</span>
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Profile" ? "active" : ""}`}
            onClick={() => setActiveTab("Profile")}
          >
            <span className="nav-btn-icon"><User size={17} /></span>
            <span className="nav-menu-text">Profile</span>
          </button>

          <button
            type="button"
            className={`nav-menu-btn ${activeTab === "Settings" ? "active" : ""}`}
            onClick={() => setActiveTab("Settings")}
          >
            <span className="nav-btn-icon"><Settings size={17} /></span>
            <span className="nav-menu-text">Settings</span>
          </button>
        </nav>

        {/* Sidebar Promo Card */}
        <div className="sidebar-promo-card">
          <img
            src="/delivery-sidebar-scooter.png"
            alt="Delivery Hero Scooter"
            className="promo-scooter-bg"
          />
          <div className="promo-content">
            <h4 className="promo-title">Deliver More, Earn More!</h4>
            <p className="promo-subtitle">Be the hero of good food</p>
            <button
              type="button"
              className="promo-action-btn"
              onClick={() => {
                setIsOnline(true);
                setActiveTab("Active Deliveries");
              }}
            >
              <span>Go Online</span>
              <ArrowRight size={12} />
            </button>
          </div>
        </div>

        {/* Duty Status Switcher at Bottom of Sidebar */}
        <div className="sidebar-duty-toggle-box">
          <div className="duty-status-row">
            <div className="duty-indicator">
              <span className={`status-pulse-dot ${!isOnline ? "offline" : ""}`} />
              <span className="duty-status-text">{isOnline ? "Online" : "Offline"}</span>
            </div>
            <button
              type="button"
              className={`duty-toggle-switch ${isOnline ? "is-on" : ""}`}
              onClick={handleToggleOnline}
              title={isOnline ? "Switch to Offline" : "Switch to Online"}
            >
              <div className="duty-toggle-knob" />
            </button>
          </div>
          <p className="duty-helper-note">
            {isOnline ? "You are available for orders" : "You are currently offline"}
          </p>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. MAIN CONTENT AREA                                     */}
      {/* ======================================================== */}
      <main className="delivery-main-content">
        {/* Top Header Row (Omnipresent across all views) */}
        <header className="delivery-top-header">
          {/* Location Picker Pill */}
          <div
            className="location-picker-pill"
            onClick={() => setShowLocationMenu(!showLocationMenu)}
          >
            <MapPin size={14} className="pin-icon-orange" />
            <span>{currentLocation}</span>
            <ChevronDown size={14} className="chevron-down-gray" />

            {showLocationMenu && (
              <div
                className="location-dropdown-menu"
                onClick={(e) => e.stopPropagation()}
              >
                {locationsList.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    className={`location-item-btn ${loc === currentLocation ? "active" : ""}`}
                    onClick={() => {
                      setCurrentLocation(loc);
                      setShowLocationMenu(false);
                    }}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Profile & Alert Cluster */}
          <div className="header-right-cluster">
            {/* Notification Bell */}
            <button
              type="button"
              className="notification-bell-btn"
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              title="Notifications"
            >
              <Bell size={17} />
              <span className="bell-badge-bubble">{notifications.filter((n) => n.unread).length || 3}</span>

              {showNotifMenu && (
                <div
                  className="notifications-dropdown-menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <strong style={{ fontSize: 13, color: "#0F172A" }}>Notifications</strong>
                    <span
                      style={{ fontSize: 11, color: "#FF6500", cursor: "pointer", fontWeight: 700 }}
                      onClick={() =>
                        setNotifications((list) => list.map((n) => ({ ...n, unread: false })))
                      }
                    >
                      Mark all read
                    </span>
                  </div>
                  {notifications.map((n) => (
                    <div key={n.id} className="notif-item">
                      <span style={{ fontSize: 14 }}>🛵</span>
                      <div>
                        <strong>{n.title}</strong>
                        <small>{n.time}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </button>

            {/* Rider Profile Pill */}
            <div
              className="rider-header-profile"
              onClick={() => setActiveTab("Profile")}
            >
              <img
                src="/delivery-ravi-avatar.png"
                alt="Ravi Kumar"
                className="header-avatar-circle"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/avatar-male.png";
                }}
              />
              <div className="header-profile-meta">
                <strong>Ravi Kumar</strong>
                <small>Delivery Partner</small>
              </div>
              <ChevronDown size={14} className="chevron-down-gray" />
            </div>
          </div>
        </header>

        {/* ======================================================== */}
        {/* TAB 1: DASHBOARD (EXACT REFERENCE DESIGN)                */}
        {/* ======================================================== */}
        {activeTab === "Dashboard" && (
          <div className="tab-view-container animate-fade-in">
            {/* HERO BANNER: "Hello Ravi Kumar! ✌️" */}
            <section className="delivery-hero-banner">
              <div className="hero-left-content">
                <h1 className="hero-greeting">Hello Ravi Kumar! ✌️</h1>
                <h2 className="hero-title">Ready to deliver happiness?</h2>
                <p className="hero-subtitle">A new order is waiting for you...</p>

                <button
                  type="button"
                  className="btn-hero-go-online"
                  onClick={() => {
                    if (!isOnline) setIsOnline(true);
                    setActiveTab("Active Deliveries");
                  }}
                >
                  <span>{isOnline ? "View Active Order >" : "Go Online >"}</span>
                </button>
              </div>

              {/* Right Floating Glassmorphic Stats Card */}
              <div className="hero-floating-stats-card">
                <div className="hero-stat-col">
                  <div className="stat-icon-row">
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <span className="stat-val-bold">4.8 / 5</span>
                  </div>
                  <span className="stat-label-muted">Partner Rating</span>
                </div>

                <div className="hero-stat-divider" />

                <div className="hero-stat-col">
                  <div className="stat-icon-row">
                    <Trophy size={14} color="#D97706" />
                    <span className="stat-val-bold">120+</span>
                  </div>
                  <span className="stat-label-muted">Deliveries</span>
                </div>

                <div className="hero-stat-divider" />

                <div className="hero-stat-col">
                  <div className="stat-icon-row">
                    <Crown size={14} color="#EAB308" />
                    <span className="stat-val-bold">Top</span>
                  </div>
                  <span className="stat-label-muted">Performer</span>
                </div>
              </div>
            </section>

            {/* KPI METRIC CARDS ROW (4 Cards) */}
            <section className="kpi-metrics-row">
              {/* Card 1: Today's Earnings */}
              <div className="kpi-metric-card">
                <div className="kpi-left-cluster">
                  <div className="kpi-icon-bubble orange-bag">
                    <ShoppingBag size={20} />
                  </div>
                  <div className="kpi-text-meta">
                    <span className="kpi-title-small">Today&apos;s Earnings</span>
                    <div className="kpi-value-row">
                      <strong>₹{todayEarnings.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                      <span className="trend-badge positive">
                        <TrendingUp size={11} /> 12%
                      </span>
                    </div>
                  </div>
                </div>
                {/* Sparkline Graphic SVG */}
                <svg className="kpi-sparkline-graphic" viewBox="0 0 75 38" fill="none">
                  <path
                    d="M2 30 Q 18 32, 28 22 T 50 16 T 73 6"
                    stroke="#FF6500"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 30 Q 18 32, 28 22 T 50 16 T 73 6 L 73 38 L 2 38 Z"
                    fill="url(#orangeSparkGrad)"
                    opacity="0.2"
                  />
                  <defs>
                    <linearGradient id="orangeSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6500" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Card 2: Completed Deliveries */}
              <div className="kpi-metric-card">
                <div className="kpi-left-cluster">
                  <div className="kpi-icon-bubble blue-pin">
                    <MapPin size={20} />
                  </div>
                  <div className="kpi-text-meta">
                    <span className="kpi-title-small">Completed Deliveries</span>
                    <div className="kpi-value-row">
                      <strong>{todayDeliveriesCount}</strong>
                      <span className="trend-badge positive">
                        <TrendingUp size={11} /> 14%
                      </span>
                    </div>
                  </div>
                </div>
                <svg className="kpi-sparkline-graphic" viewBox="0 0 75 38" fill="none">
                  <path
                    d="M2 28 Q 20 30, 32 18 T 54 22 T 73 8"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 28 Q 20 30, 32 18 T 54 22 T 73 8 L 73 38 L 2 38 Z"
                    fill="url(#blueSparkGrad)"
                    opacity="0.2"
                  />
                  <defs>
                    <linearGradient id="blueSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0284C7" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Card 3: Total Online Time */}
              <div className="kpi-metric-card">
                <div className="kpi-left-cluster">
                  <div className="kpi-icon-bubble purple-clock">
                    <Clock size={20} />
                  </div>
                  <div className="kpi-text-meta">
                    <span className="kpi-title-small">Total Online Time</span>
                    <div className="kpi-value-row">
                      <strong>{Math.floor(dutyShiftSeconds / 3600)}h {Math.floor((dutyShiftSeconds % 3600) / 60)}m</strong>
                      <span className="trend-badge positive">
                        <TrendingUp size={11} /> 8%
                      </span>
                    </div>
                  </div>
                </div>
                <svg className="kpi-sparkline-graphic" viewBox="0 0 75 38" fill="none">
                  <path
                    d="M2 32 Q 22 34, 34 22 T 56 16 T 73 10"
                    stroke="#7E22CE"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 32 Q 22 34, 34 22 T 56 16 T 73 10 L 73 38 L 2 38 Z"
                    fill="url(#purpleSparkGrad)"
                    opacity="0.2"
                  />
                  <defs>
                    <linearGradient id="purpleSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7E22CE" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Card 4: Average Delivery Time */}
              <div className="kpi-metric-card">
                <div className="kpi-left-cluster">
                  <div className="kpi-icon-bubble gold-star">
                    <Star size={20} />
                  </div>
                  <div className="kpi-text-meta">
                    <span className="kpi-title-small">Average Delivery Time</span>
                    <div className="kpi-value-row">
                      <strong>28 mins</strong>
                      <span className="trend-badge negative">
                        <TrendingDown size={11} /> 5%
                      </span>
                    </div>
                  </div>
                </div>
                <svg className="kpi-sparkline-graphic" viewBox="0 0 75 38" fill="none">
                  <path
                    d="M2 14 Q 18 10, 32 20 T 52 14 T 73 18"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 14 Q 18 10, 32 20 T 52 14 T 73 18 L 73 38 L 2 38 Z"
                    fill="url(#greenSparkGrad)"
                    opacity="0.2"
                  />
                  <defs>
                    <linearGradient id="greenSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </section>

            {/* MIDDLE TWO-COLUMN CONTENT GRID */}
            <section className="middle-sections-grid">
              {/* LEFT: ACTIVE DELIVERY CARD */}
              <div className="content-panel-card active-delivery-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Zap size={17} className="title-lead-icon pin-icon-orange" />
                    <h3>Active Delivery</h3>
                    <span className="badge-status-green">
                      {activeTripStage === "DELIVERED" ? "Delivered" : "On the Way"}
                    </span>
                  </div>
                  <div className="panel-header-timer">
                    <Clock size={13} />
                    <span>{formatTimer(timerSeconds)}</span>
                  </div>
                </div>

                <div className="active-delivery-split-body">
                  {/* Left Column: Interactive Map Box */}
                  <div
                    className="map-preview-col"
                    onClick={() => setActiveTab("Active Deliveries")}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="map-floating-eta-pill">
                      ETA: {activeOrder.etaMins} mins
                    </div>
                  </div>

                  {/* Right Column: Order Details */}
                  <div className="order-details-col">
                    <div className="order-ref-strip">
                      <strong>Order #{activeOrder.id}</strong>
                      <span className="badge-food-order">{activeOrder.type}</span>
                    </div>

                    <div className="order-restaurant-row">
                      <img
                        src="/delivery-biryani-logo.png"
                        alt={activeOrder.restaurant}
                        className="rest-logo-sq"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/checkout-thumb-biryani.png";
                        }}
                      />
                      <div className="rest-meta-text">
                        <h4>{activeOrder.restaurant}</h4>
                        <p>{activeOrder.itemsCount} items • ₹{activeOrder.orderTotal.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="order-customer-row">
                      <div className="cust-item">
                        <User size={12} color="#64748B" />
                        <span>Customer: <strong>{activeOrder.customer}</strong></span>
                      </div>
                      <div className="cust-item">
                        <Phone size={12} color="#64748B" />
                        <span>{activeOrder.customerPhone}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-view-order-details"
                      onClick={() => setActiveTab("Active Deliveries")}
                    >
                      <span>View Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT: YOUR EARNING OVERVIEW CARD */}
              <div className="content-panel-card earning-overview-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <span className="title-lead-icon" role="img" aria-label="chart">📊</span>
                    <h3>Your Earning Overview</h3>
                  </div>
                  <select
                    className="chart-timeframe-select"
                    value={chartTimeframe}
                    onChange={(e) => setChartTimeframe(e.target.value)}
                  >
                    <option value="This Week">This Week</option>
                    <option value="Last Week">Last Week</option>
                    <option value="This Month">This Month</option>
                  </select>
                </div>

                {/* Interactive Smooth Bezier SVG Area Chart */}
                <div className="interactive-earnings-chart-wrap">
                  <svg viewBox="0 0 380 180" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                    <line x1="30" y1="20" x2="370" y2="20" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="24" y="24" fill="#94A3B8" fontSize="9.5" textAnchor="end">1.5k</text>

                    <line x1="30" y1="65" x2="370" y2="65" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="24" y="69" fill="#94A3B8" fontSize="9.5" textAnchor="end">1k</text>

                    <line x1="30" y1="110" x2="370" y2="110" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="24" y="114" fill="#94A3B8" fontSize="9.5" textAnchor="end">500</text>

                    <line x1="30" y1="150" x2="370" y2="150" stroke="#E2E8F0" strokeWidth="1" />
                    <text x="24" y="154" fill="#94A3B8" fontSize="9.5" textAnchor="end">0</text>

                    {/* Day Labels on X Axis */}
                    <text x="45" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Mon</text>
                    <text x="98" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Tue</text>
                    <text x="151" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Wed</text>
                    <text x="204" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Thu</text>
                    <text x="257" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Fri</text>
                    <text x="310" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Sat</text>
                    <text x="360" y="168" fill="#64748B" fontSize="10" textAnchor="middle" fontWeight="600">Sun</text>

                    {/* Smooth Gradient Fill */}
                    <defs>
                      <linearGradient id="earningsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF6500" stopOpacity="0.35" />
                        <stop offset="60%" stopColor="#FF8533" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Shaded Area */}
                    <path
                      d="M 45 125 C 70 120, 75 130, 98 128 C 120 125, 130 80, 151 75 C 175 70, 185 105, 204 100 C 225 95, 235 90, 257 88 C 280 85, 290 60, 310 55 C 335 50, 345 35, 360 30 L 360 150 L 45 150 Z"
                      fill="url(#earningsAreaGrad)"
                    />

                    {/* Vibrant Curve Stroke */}
                    <path
                      d="M 45 125 C 70 120, 75 130, 98 128 C 120 125, 130 80, 151 75 C 175 70, 185 105, 204 100 C 225 95, 235 90, 257 88 C 280 85, 290 60, 310 55 C 335 50, 345 35, 360 30"
                      fill="none"
                      stroke="#FF6500"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />

                    {/* Data Points */}
                    <circle cx="45" cy="125" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="98" cy="128" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="151" cy="75" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="204" cy="100" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="257" cy="88" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="310" cy="55" r="3.5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="360" cy="30" r="5" fill="#FF6500" stroke="#FFFFFF" strokeWidth="2" />

                    {/* Peak Tooltip Pill on Sunday: ₹1,250 */}
                    <g transform="translate(330, 8)">
                      <rect width="48" height="20" rx="5" fill="#FF6500" />
                      <polygon points="24,20 20,24 28,24" fill="#FF6500" />
                      <text x="24" y="14" fill="#FFFFFF" fontSize="9.5" fontWeight="900" textAnchor="middle">
                        ₹1,250
                      </text>
                    </g>
                  </svg>
                </div>
              </div>
            </section>

            {/* BOTTOM BANNER: "You're doing great!" */}
            <section className="bottom-encouragement-banner">
              <div className="bottom-left-message">
                <div className="trophy-glow-circle">
                  <span role="img" aria-label="trophy">🏆</span>
                </div>
                <div className="bottom-copy">
                  <h4>You&apos;re doing great!</h4>
                  <p>Keep going and earn more this week.</p>
                </div>
              </div>

              <img
                src="/delivery-bottom-skyline.png"
                alt="Chennai Heritage Cityscape"
                className="bottom-skyline-silhouette"
              />

              <button
                type="button"
                className="btn-view-all-deliveries"
                onClick={() => setActiveTab("Delivery History")}
              >
                <Package size={15} />
                <span>View All Deliveries</span>
                <ArrowRight size={14} />
              </button>
            </section>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: AVAILABILITY & DUTY MANAGEMENT                    */}
        {/* ======================================================== */}
        {activeTab === "Availability" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Duty &amp; Availability Control Center</h2>
                <p>Manage your real-time GPS shift status, high-demand surge hotspots, and auto-dispatch rules.</p>
              </div>
              <div className="shift-clock-badge">
                <Clock size={15} color="#FF6500" />
                <span>Shift Duration: <strong>{formatTimer(dutyShiftSeconds)}</strong></span>
              </div>
            </div>

            <div className="availability-grid-layout">
              {/* Card 1: Live Duty Radar Status */}
              <div className="content-panel-card duty-control-card">
                <div className="duty-beacon-hero">
                  <div className={`beacon-ring ${isOnline ? "pulsing-online" : "static-offline"}`}>
                    <Power size={32} color={isOnline ? "#10B981" : "#94A3B8"} />
                  </div>
                  <div className="beacon-title-meta">
                    <h3>{isOnline ? "You are Online & Ready" : "You are Currently Offline"}</h3>
                    <p>
                      {isOnline
                        ? "Broadcasting high-accuracy GPS telemetry to nearby restaurants and customer live maps."
                        : "Go online to start receiving instant delivery dispatches in Chennai."}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`btn-main-duty-toggle ${isOnline ? "btn-online" : "btn-offline"}`}
                    onClick={handleToggleOnline}
                  >
                    <span>{isOnline ? "Switch to Offline Mode" : "Go Online Now →"}</span>
                  </button>
                </div>

                <div className="duty-telemetry-row">
                  <div className="telemetry-chip">
                    <Radio size={14} color="#0284C7" />
                    <span>GPS Precision: <strong>±3m (RTK Active)</strong></span>
                  </div>
                  <div className="telemetry-chip">
                    <BatteryCharging size={14} color="#10B981" />
                    <span>Vehicle Battery: <strong>78% (Hero EV)</strong></span>
                  </div>
                  <div className="telemetry-chip">
                    <Sparkles size={14} color="#F59E0B" />
                    <span>Network: <strong>5G Ultra-Low Latency</strong></span>
                  </div>
                </div>

                {/* Auto-Accept Control */}
                <div className="auto-accept-banner">
                  <div className="auto-accept-text">
                    <strong>Auto-Accept High Priority Orders</strong>
                    <p>Instantly accept dispatches within {deliveryRadius} km without waiting for the 45s countdown.</p>
                  </div>
                  <button
                    type="button"
                    className={`duty-toggle-switch ${autoAccept ? "is-on" : ""}`}
                    onClick={() => setAutoAccept(!autoAccept)}
                  >
                    <div className="duty-toggle-knob" />
                  </button>
                </div>
              </div>

              {/* Card 2: Today's Shift Schedule */}
              <div className="content-panel-card shifts-schedule-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Clock size={17} className="title-lead-icon pin-icon-orange" />
                    <h3>Today&apos;s Working Shifts</h3>
                  </div>
                  <span className="badge-status-green">2 Shifts Planned</span>
                </div>

                <div className="shifts-list-container">
                  <div className="shift-slot-item completed">
                    <div className="shift-slot-left">
                      <CheckCircle2 size={18} color="#10B981" />
                      <div>
                        <strong>Morning Rush Shift (07:00 AM - 02:00 PM)</strong>
                        <p>Central Chennai Hub • Completed 5 deliveries</p>
                      </div>
                    </div>
                    <span className="shift-earning-pill">+₹650.00</span>
                  </div>

                  <div className="shift-slot-item active">
                    <div className="shift-slot-left">
                      <span className="pulse-orange-dot" />
                      <div>
                        <strong>Evening Prime Shift (02:00 PM - 10:00 PM)</strong>
                        <p>T. Nagar &amp; Nungambakkam • 1.5x Surge Active Now</p>
                      </div>
                    </div>
                    <span className="shift-active-tag">Active Shift</span>
                  </div>

                  <div className="shift-slot-item scheduled">
                    <div className="shift-slot-left">
                      <Clock size={18} color="#64748B" />
                      <div>
                        <strong>Night Owl Midnight Shift (10:00 PM - 03:00 AM)</strong>
                        <p>Fast Food &amp; Biryani Hubs • +₹40 Night Bonus/Order</p>
                      </div>
                    </div>
                    <span className="shift-scheduled-tag">Upcoming</span>
                  </div>
                </div>
              </div>

              {/* Card 3: High Demand Hotspots in Chennai */}
              <div className="content-panel-card surge-hotspots-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Flame size={17} color="#FF6500" />
                    <h3>High-Demand Surge Zones</h3>
                  </div>
                  <span className="hotspot-live-pill">Live Heatmap</span>
                </div>

                <div className="hotspots-grid">
                  {[
                    { name: "T. Nagar", surge: "+₹25 / order", orders: "42 live orders", status: "Very High", color: "#EF4444" },
                    { name: "Anna Nagar West", surge: "+₹15 / order", orders: "28 live orders", status: "High", color: "#F59E0B" },
                    { name: "OMR IT Corridor", surge: "+₹30 / order", orders: "58 live orders", status: "Super Surge", color: "#DC2626" },
                    { name: "Velachery", surge: "+₹20 / order", orders: "31 live orders", status: "High", color: "#F59E0B" },
                    { name: "Nungambakkam", surge: "+₹10 / order", orders: "19 live orders", status: "Moderate", color: "#10B981" },
                  ].map((zone) => (
                    <div
                      key={zone.name}
                      className={`hotspot-zone-box ${activeHotspot === zone.name ? "selected-zone" : ""}`}
                      onClick={() => {
                        setActiveHotspot(zone.name);
                        setCurrentLocation(`${zone.name}, Chennai`);
                      }}
                    >
                      <div className="zone-header">
                        <strong>{zone.name}</strong>
                        <span className="zone-surge-tag" style={{ color: zone.color }}>
                          {zone.surge}
                        </span>
                      </div>
                      <div className="zone-meta">
                        <span>{zone.orders}</span>
                        <span className="zone-status-text" style={{ color: zone.color }}>
                          ● {zone.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: DELIVERY REQUESTS (REAL-TIME INCOMING STREAM)     */}
        {/* ======================================================== */}
        {activeTab === "Delivery Requests" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Live Incoming Delivery Requests</h2>
                <p>Nearby food orders matched to your real-time location. Accept within the timer to lock the trip.</p>
              </div>
              <div className="radar-status-bubble">
                <span className="radar-pulse-green" />
                <span>Listening for Chennai dispatches...</span>
              </div>
            </div>

            {deliveryRequests.length === 0 ? (
              <div className="empty-requests-card">
                <Compass size={40} color="#94A3B8" />
                <h3>No Pending Requests in Your Immediate Radius</h3>
                <p>You&apos;re in high priority position. New orders will appear here automatically via Socket.IO.</p>
                <button
                  type="button"
                  className="btn-simulate-request"
                  onClick={() => {
                    setDeliveryRequests([
                      {
                        id: `FH202611${Math.floor(100 + Math.random() * 900)}`,
                        restaurant: "Sangeetha Veg Restaurant",
                        restaurantAddress: "G.N. Chetty Road, T. Nagar",
                        pickupDistance: "0.9 km",
                        customer: "Ananya Narayanan",
                        customerPhone: "+91 94441 23456",
                        customerAddress: "Flat 101, Habibullah Road, T. Nagar",
                        dropoffDistance: "1.4 km",
                        items: ["2x South Indian Ghee Roast Dosa", "1x Filter Coffee"],
                        payout: 68.0,
                        breakdown: "Base ₹40 + Dist ₹10 + Surge ₹18",
                        urgentTimer: 45,
                        isSurge: true,
                      },
                    ]);
                  }}
                >
                  <RefreshCw size={14} />
                  <span>Simulate Incoming Request</span>
                </button>
              </div>
            ) : (
              <div className="requests-cards-stack">
                {deliveryRequests.map((req) => (
                  <div key={req.id} className="request-order-card">
                    <div className="req-header-strip">
                      <div className="req-id-cluster">
                        <span className="req-icon-badge">⚡</span>
                        <div>
                          <strong>Order #{req.id}</strong>
                          <span className="req-tag-surge">{req.breakdown}</span>
                        </div>
                      </div>
                      <div className="req-payout-box">
                        <span className="payout-label">Your Payout</span>
                        <strong className="payout-amount">₹{req.payout.toFixed(2)}</strong>
                      </div>
                    </div>

                    <div className="req-route-flow">
                      <div className="flow-step pickup">
                        <div className="step-dot orange" />
                        <div className="step-content">
                          <span className="step-label">PICKUP ({req.pickupDistance} away)</span>
                          <strong>{req.restaurant}</strong>
                          <p>{req.restaurantAddress}</p>
                        </div>
                      </div>

                      <div className="flow-connector-line" />

                      <div className="flow-step dropoff">
                        <div className="step-dot green" />
                        <div className="step-content">
                          <span className="step-label">DROPOFF ({req.dropoffDistance})</span>
                          <strong>{req.customer} • {req.customerPhone}</strong>
                          <p>{req.customerAddress}</p>
                        </div>
                      </div>
                    </div>

                    <div className="req-items-preview">
                      <ShoppingBag size={13} color="#64748B" />
                      <span>Items to carry: <strong>{req.items.join(", ")}</strong></span>
                    </div>

                    <div className="req-action-buttons">
                      <button
                        type="button"
                        className="btn-decline-req"
                        onClick={() => handleDeclineRequest(req.id)}
                      >
                        <X size={15} />
                        <span>Decline</span>
                      </button>
                      <button
                        type="button"
                        className="btn-accept-req"
                        onClick={() => handleAcceptRequest(req)}
                      >
                        <Check size={16} />
                        <span>Accept Delivery (+₹{req.payout.toFixed(2)})</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ACTIVE DELIVERIES (LIVE MISSION CONTROL)          */}
        {/* ======================================================== */}
        {activeTab === "Active Deliveries" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Active Mission Control: Order #{activeOrder.id}</h2>
                <p>Real-time delivery execution, milestone updates, GPS guidance, and customer OTP handover.</p>
              </div>
              <div className="mission-stage-badge">
                <span className="stage-indicator-glow" />
                <span>Status: <strong>{activeTripStage.replace(/_/g, " ")}</strong></span>
              </div>
            </div>

            <div className="active-mission-split-view">
              {/* Left Column: GPS Map & Live Route */}
              <div className="content-panel-card mission-map-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Navigation size={17} color="#FF6500" />
                    <h3>Live GPS Navigation &amp; Telemetry</h3>
                  </div>
                  <span className="badge-eta-live">ETA: {formatTimer(timerSeconds)}</span>
                </div>

                <div className="mission-route-map-panel">
                  <img
                    src="/delivery-active-map.png"
                    alt="Active GPS Delivery Route"
                    className="mission-map-image"
                  />
                  <div className="route-rider-beacon">
                    <span className="rider-beacon-ring" />
                    <span className="rider-beacon-icon">🛵</span>
                  </div>

                  <div className="map-overlay-telemetry-hud">
                    <div className="hud-metric">
                      <small>REMAINING</small>
                      <strong>1.4 km</strong>
                    </div>
                    <div className="hud-metric">
                      <small>CURRENT SPEED</small>
                      <strong>32 km/h</strong>
                    </div>
                    <div className="hud-metric">
                      <small>TRAFFIC</small>
                      <strong style={{ color: "#10B981" }}>Fast Flow</strong>
                    </div>
                  </div>
                </div>

                <div className="mission-quick-comms-bar">
                  <button
                    type="button"
                    className="btn-comm-action"
                    onClick={() => {
                      alert(`Calling customer ${activeOrder.customer} at ${activeOrder.customerPhone}...`);
                    }}
                  >
                    <PhoneCall size={15} color="#FF6500" />
                    <span>Call Customer</span>
                  </button>
                  <button
                    type="button"
                    className="btn-comm-action"
                    onClick={() => {
                      alert(`Calling kitchen dispatch for ${activeOrder.restaurant} at 044-28345678...`);
                    }}
                  >
                    <Phone size={15} color="#0284C7" />
                    <span>Call Kitchen</span>
                  </button>
                  <button
                    type="button"
                    className="btn-comm-action"
                    onClick={() => {
                      window.open(
                        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                          activeOrder.customerAddress
                        )}`,
                        "_blank"
                      );
                    }}
                  >
                    <ExternalLink size={15} color="#10B981" />
                    <span>Open in Maps</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Mission Stepper & Customer OTP Verification */}
              <div className="content-panel-card mission-actions-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <CheckCircle2 size={17} color="#10B981" />
                    <h3>Delivery Milestones</h3>
                  </div>
                  <span className="payout-credit-pill">Payout: +₹{activeOrder.payout.toFixed(2)}</span>
                </div>

                {/* 4-Stage Interactive Milestone Stepper */}
                <div className="mission-stepper-container">
                  {/* Step 1: Restaurant Kitchen */}
                  <div className={`mission-step ${["ARRIVED_AT_RESTAURANT", "PICKED_UP", "ARRIVED_AT_CUSTOMER", "DELIVERED"].includes(activeTripStage) ? "completed" : activeTripStage === "ASSIGNED" ? "current" : ""}`}>
                    <div className="step-circle">1</div>
                    <div className="step-details">
                      <strong>Kitchen Pickup: {activeOrder.restaurant}</strong>
                      <p>{activeOrder.restaurantAddress}</p>
                      {activeTripStage === "ASSIGNED" && (
                        <button
                          type="button"
                          className="btn-action-step"
                          onClick={() => setActiveTripStage("ARRIVED_AT_RESTAURANT")}
                        >
                          Confirm Arrived at Kitchen
                        </button>
                      )}
                      {activeTripStage === "ARRIVED_AT_RESTAURANT" && (
                        <button
                          type="button"
                          className="btn-action-step"
                          onClick={() => setActiveTripStage("PICKED_UP")}
                        >
                          Confirm Food Picked Up
                        </button>
                      )}
                      {["PICKED_UP", "ARRIVED_AT_CUSTOMER", "DELIVERED"].includes(activeTripStage) && (
                        <span className="step-done-text">✓ Food Collected from Kitchen</span>
                      )}
                    </div>
                  </div>

                  {/* Step 2: In-Transit */}
                  <div className={`mission-step ${["ARRIVED_AT_CUSTOMER", "DELIVERED"].includes(activeTripStage) ? "completed" : activeTripStage === "PICKED_UP" ? "current" : ""}`}>
                    <div className="step-circle">2</div>
                    <div className="step-details">
                      <strong>In-Transit with Thermal Bag</strong>
                      <p>Broadcasting live route to {activeOrder.customer}. Sealed packaging intact.</p>
                      {activeTripStage === "PICKED_UP" && (
                        <button
                          type="button"
                          className="btn-action-step"
                          onClick={() => setActiveTripStage("ARRIVED_AT_CUSTOMER")}
                        >
                          Confirm Arrived at Customer Doorstep
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step 3: Customer Doorstep & OTP Handover */}
                  <div className={`mission-step ${activeTripStage === "DELIVERED" ? "completed" : activeTripStage === "ARRIVED_AT_CUSTOMER" ? "current" : ""}`}>
                    <div className="step-circle">3</div>
                    <div className="step-details">
                      <strong>Customer Handover ({activeOrder.customer})</strong>
                      <p>{activeOrder.customerAddress}</p>

                      {/* Customer Handover OTP Box */}
                      {activeTripStage !== "DELIVERED" ? (
                        <div className="step-otp-verification-box">
                          <label>Enter 4-Digit Customer OTP for Handover (Demo: 4821):</label>
                          <div className="otp-input-group">
                            <input
                              type="text"
                              maxLength={4}
                              placeholder="4821"
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn-submit-otp"
                              onClick={handleCompleteDelivery}
                            >
                              Verify &amp; Deliver →
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="delivery-success-banner">
                          <CheckCircle2 size={20} color="#10B981" />
                          <div>
                            <strong>Order Delivered Successfully!</strong>
                            <p>Customer verified with OTP. ₹{activeOrder.payout.toFixed(2)} credited to your account.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Items in Pack */}
                <div className="mission-items-receipt">
                  <strong className="items-receipt-title">Order Items ({activeOrder.itemsCount}):</strong>
                  {activeOrder.items.map((item, idx) => (
                    <div key={idx} className="receipt-item-row">
                      <span>{item.qty}x {item.name}</span>
                      <strong>₹{item.price.toFixed(2)}</strong>
                    </div>
                  ))}
                  <div className="receipt-total-strip">
                    <span>Trip Partner Earnings:</span>
                    <strong style={{ color: "#059669" }}>+₹{activeOrder.payout.toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: EARNINGS & WALLET (REAL-TIME FINANCIAL HUB)       */}
        {/* ======================================================== */}
        {activeTab === "Earnings" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Earnings &amp; Financial Wallet</h2>
                <p>Live payout calculation, weekly transfer balance, tips breakdown, and instant bank cashout.</p>
              </div>
              <button
                type="button"
                className="btn-cashout-primary"
                onClick={() => setShowCashoutModal(true)}
              >
                <Zap size={15} />
                <span>Instant Bank Cashout</span>
              </button>
            </div>

            {/* 4 Stat Cards */}
            <div className="earnings-stats-grid">
              <div className="content-panel-card earn-stat-card">
                <span className="earn-stat-label">TODAY&apos;S TOTAL EARNINGS</span>
                <strong className="earn-stat-value">₹{todayEarnings.toFixed(2)}</strong>
                <div className="earn-stat-footer positive">
                  <TrendingUp size={12} />
                  <span>+12% vs yesterday ({todayDeliveriesCount} trips)</span>
                </div>
              </div>

              <div className="content-panel-card earn-stat-card">
                <span className="earn-stat-label">AVAILABLE WEEKLY BALANCE</span>
                <strong className="earn-stat-value" style={{ color: "#059669" }}>
                  ₹{weeklyBalance.toFixed(2)}
                </strong>
                <div className="earn-stat-footer neutral">
                  <span>HDFC Bank A/c ending in 9102</span>
                </div>
              </div>

              <div className="content-panel-card earn-stat-card">
                <span className="earn-stat-label">CUSTOMER TIPS &amp; GRATUITY</span>
                <strong className="earn-stat-value">₹{tipsTotal.toFixed(2)}</strong>
                <div className="earn-stat-footer positive">
                  <Star size={12} fill="#F59E0B" color="#F59E0B" />
                  <span>100% passed directly to partner</span>
                </div>
              </div>

              <div className="content-panel-card earn-stat-card">
                <span className="earn-stat-label">GREEN EV FLEET INCENTIVE</span>
                <strong className="earn-stat-value">₹120.00</strong>
                <div className="earn-stat-footer positive">
                  <Sparkles size={12} color="#10B981" />
                  <span>Zero emission trip reward</span>
                </div>
              </div>
            </div>

            {/* Daily Milestone Quest Card */}
            <div className="content-panel-card quest-progress-card">
              <div className="quest-header-row">
                <div className="quest-icon-bubble">🎯</div>
                <div className="quest-text-meta">
                  <h3>Daily Hero Milestone Quest: Earn +₹250 Bonus!</h3>
                  <p>Complete 10 deliveries today before midnight to unlock the ₹250 cash bonus.</p>
                </div>
                <span className="quest-count-badge">{todayDeliveriesCount} / 10 Completed</span>
              </div>
              <div className="quest-progress-track">
                <div
                  className="quest-progress-bar"
                  style={{ width: `${Math.min(100, (todayDeliveriesCount / 10) * 100)}%` }}
                />
              </div>
              <div className="quest-footer-note">
                {todayDeliveriesCount >= 10 ? (
                  <strong style={{ color: "#10B981" }}>🎉 Milestone achieved! ₹250 bonus unlocked and credited.</strong>
                ) : (
                  <span>Only {10 - todayDeliveriesCount} more deliveries needed today to unlock ₹250 bonus.</span>
                )}
              </div>
            </div>

            {/* Trip Earnings History Table */}
            <div className="content-panel-card trip-earnings-table-card">
              <div className="panel-card-header">
                <div className="panel-header-title-wrap">
                  <DollarSign size={17} color="#059669" />
                  <h3>Today&apos;s Trip Payout Breakdown</h3>
                </div>
                <button
                  type="button"
                  className="btn-export-csv"
                  onClick={() => alert("Downloading PDF tax statement for current week...")}
                >
                  <Download size={13} />
                  <span>Download Statement</span>
                </button>
              </div>

              <div className="table-responsive-wrapper">
                <table className="earnings-history-table">
                  <thead>
                    <tr>
                      <th>Trip ID</th>
                      <th>Time</th>
                      <th>Restaurant</th>
                      <th>Distance</th>
                      <th>Base Fare</th>
                      <th>Tips &amp; Surge</th>
                      <th>Total Payout</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedDeliveries.map((trip) => (
                      <tr key={trip.id}>
                        <td><strong>#{trip.id}</strong></td>
                        <td>{trip.time}</td>
                        <td>{trip.restaurant}</td>
                        <td>{trip.distance}</td>
                        <td>₹40.00</td>
                        <td style={{ color: "#059669", fontWeight: 700 }}>+₹{(trip.payout - 40).toFixed(2)}</td>
                        <td><strong style={{ color: "#0F172A", fontSize: 13.5 }}>₹{trip.payout.toFixed(2)}</strong></td>
                        <td><span className="table-badge-paid">Paid ✓</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: DELIVERY HISTORY                                  */}
        {/* ======================================================== */}
        {activeTab === "Delivery History" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Delivery History &amp; Past Trips</h2>
                <p>Filter, search, and inspect all past completed dispatches across Chennai.</p>
              </div>
              <div className="history-search-bar">
                <Search size={14} color="#64748B" />
                <input
                  type="text"
                  placeholder="Search by Order # or Restaurant..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                />
              </div>
            </div>

            {/* History Filters */}
            <div className="history-filter-pills">
              {["Today", "This Week", "This Month", "All Time"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`filter-pill-btn ${historyFilter === filter ? "active" : ""}`}
                  onClick={() => setHistoryFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Completed Orders List */}
            <div className="history-cards-list">
              {completedDeliveries
                .filter(
                  (item) =>
                    item.id.toLowerCase().includes(historySearch.toLowerCase()) ||
                    item.restaurant.toLowerCase().includes(historySearch.toLowerCase()) ||
                    item.customer.toLowerCase().includes(historySearch.toLowerCase())
                )
                .map((trip) => (
                  <div key={trip.id} className="history-trip-card">
                    <div className="trip-card-left">
                      <div className="trip-icon-circle">🛵</div>
                      <div className="trip-info-col">
                        <div className="trip-id-row">
                          <strong>Order #{trip.id}</strong>
                          <span className="badge-delivered-chip">Delivered ✓</span>
                        </div>
                        <h4 className="trip-restaurant-name">{trip.restaurant}</h4>
                        <p className="trip-address-line">
                          {trip.customer} • {trip.address}
                        </p>
                        <div className="trip-specs-row">
                          <span>⏱️ {trip.time}</span>
                          <span>📍 {trip.distance}</span>
                          <span>⚡ {trip.duration}</span>
                          <span>⭐ {trip.rating.toFixed(1)} Rating</span>
                        </div>
                      </div>
                    </div>

                    <div className="trip-card-right">
                      <div className="trip-payout-box">
                        <small>EARNED</small>
                        <strong>+₹{trip.payout.toFixed(2)}</strong>
                      </div>
                      <button
                        type="button"
                        className="btn-view-receipt-link"
                        onClick={() => {
                          alert(`Order #${trip.id} Digital Receipt:\nRestaurant: ${trip.restaurant}\nCustomer: ${trip.customer}\nPayout: ₹${trip.payout}\nPayment Status: Settled to HDFC Bank.`);
                        }}
                      >
                        <span>View Receipt</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: PROFILE & VERIFICATION                            */}
        {/* ======================================================== */}
        {activeTab === "Profile" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Partner Profile &amp; Credentials</h2>
                <p>Verified driver identification, vehicle specs, compliance certifications, and ratings.</p>
              </div>
              <span className="partner-verified-badge">
                <ShieldCheck size={15} color="#10B981" />
                <span>Verified Platinum Partner</span>
              </span>
            </div>

            <div className="profile-layout-grid">
              {/* Left Column: Driver Card */}
              <div className="content-panel-card profile-bio-card">
                <div className="profile-avatar-center">
                  <img
                    src="/delivery-ravi-avatar.png"
                    alt="Ravi Kumar"
                    className="profile-big-avatar"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/avatar-male.png";
                    }}
                  />
                  <h3>Ravi Kumar</h3>
                  <span className="partner-id-tag">ID: #DP-8849 • Central Chennai Hub</span>
                  <div className="rating-pill-large">
                    <Star size={16} fill="#F59E0B" color="#F59E0B" />
                    <strong>4.8 / 5.0</strong>
                    <span>(120+ Diner Reviews)</span>
                  </div>
                </div>

                <div className="profile-performance-grid">
                  <div className="perf-item">
                    <small>ON-TIME RATE</small>
                    <strong>99.2%</strong>
                  </div>
                  <div className="perf-item">
                    <small>ACCEPTANCE</small>
                    <strong>96.5%</strong>
                  </div>
                  <div className="perf-item">
                    <small>LIFETIME TRIPS</small>
                    <strong>1,480+</strong>
                  </div>
                  <div className="perf-item">
                    <small>CANCELLATIONS</small>
                    <strong style={{ color: "#10B981" }}>0%</strong>
                  </div>
                </div>

                {/* Achievement Badges */}
                <div className="achievement-badges-strip">
                  <div className="badge-chip">🏅 Top Performer</div>
                  <div className="badge-chip">⚡ Speed Demon</div>
                  <div className="badge-chip">🛡️ Zero Spills</div>
                  <div className="badge-chip">🌱 100% Electric EV</div>
                </div>

                {/* Emergency Helpline Contacts */}
                <div className="emergency-contacts-panel">
                  <h4>Emergency &amp; Support Helplines</h4>
                  <div className="contact-row">
                    <span>24x7 Partner SOS Helpline:</span>
                    <strong>1800-419-7890</strong>
                  </div>
                  <div className="contact-row">
                    <span>Assigned Fleet Manager (Suresh):</span>
                    <strong>+91 94440 12345</strong>
                  </div>
                  <div className="contact-row">
                    <span>Chennai Police Emergency:</span>
                    <strong>112</strong>
                  </div>
                </div>
              </div>

              {/* Right Column: Vehicle & KYC Verification */}
              <div className="content-panel-card profile-compliance-card">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <ShieldCheck size={17} color="#10B981" />
                    <h3>Registered Vehicle &amp; Compliance</h3>
                  </div>
                  <span className="badge-status-green">All Docs Active</span>
                </div>

                <div className="vehicle-specs-box">
                  <div className="spec-row">
                    <span>Vehicle Make &amp; Model:</span>
                    <strong>Hero Electric Flash E2</strong>
                  </div>
                  <div className="spec-row">
                    <span>Registration Plate:</span>
                    <strong className="plate-badge">TN-01-EA-4821</strong>
                  </div>
                  <div className="spec-row">
                    <span>Vehicle Class:</span>
                    <strong>Commercial Electric Two-Wheeler</strong>
                  </div>
                  <div className="spec-row">
                    <span>Insurance Validity:</span>
                    <strong>HDFC ERGO Policy (Valid till Nov 2028)</strong>
                  </div>
                </div>

                <h4 style={{ margin: "20px 0 10px 0", fontSize: 14, color: "#0F172A" }}>
                  Verified KYC Credentials
                </h4>

                <div className="kyc-documents-list">
                  <div className="kyc-doc-item">
                    <div className="kyc-doc-left">
                      <CheckCircle2 size={18} color="#10B981" />
                      <div>
                        <strong>Aadhaar Card (UIDAI)</strong>
                        <small>Verified • XXXX-XXXX-9182</small>
                      </div>
                    </div>
                    <span className="badge-verified-tag">Verified ✓</span>
                  </div>

                  <div className="kyc-doc-item">
                    <div className="kyc-doc-left">
                      <CheckCircle2 size={18} color="#10B981" />
                      <div>
                        <strong>Driving License (Commercial)</strong>
                        <small>DL-042021008892 • Valid till 2038</small>
                      </div>
                    </div>
                    <span className="badge-verified-tag">Verified ✓</span>
                  </div>

                  <div className="kyc-doc-item">
                    <div className="kyc-doc-left">
                      <CheckCircle2 size={18} color="#10B981" />
                      <div>
                        <strong>Bank Account for Direct Payouts</strong>
                        <small>HDFC Bank • A/c ending in 9102</small>
                      </div>
                    </div>
                    <span className="badge-verified-tag">Active ✓</span>
                  </div>

                  <div className="kyc-doc-item">
                    <div className="kyc-doc-left">
                      <CheckCircle2 size={18} color="#10B981" />
                      <div>
                        <strong>Police Background Check</strong>
                        <small>Certificate #CHN-POL-2024-918</small>
                      </div>
                    </div>
                    <span className="badge-verified-tag">Cleared ✓</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: SETTINGS & PREFERENCES                            */}
        {/* ======================================================== */}
        {activeTab === "Settings" && (
          <div className="tab-view-container animate-fade-in">
            <div className="portal-subpage-header">
              <div>
                <h2>Partner App Preferences &amp; Settings</h2>
                <p>Customize audio alerts, turn-by-turn navigation engine, dispatch radius, and duty rules.</p>
              </div>
            </div>

            <div className="settings-grid-layout">
              {/* Panel 1: Sound & Audio Alerts */}
              <div className="content-panel-card settings-panel">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Volume2 size={17} color="#FF6500" />
                    <h3>Audio &amp; Dispatch Alerts</h3>
                  </div>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Loud Order Notification Chime</strong>
                    <p>Play urgent sound on new incoming delivery request.</p>
                  </div>
                  <button
                    type="button"
                    className={`duty-toggle-switch ${audioAlerts ? "is-on" : ""}`}
                    onClick={() => setAudioAlerts(!audioAlerts)}
                  >
                    <div className="duty-toggle-knob" />
                  </button>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Voice Turn-by-Turn GPS Navigation</strong>
                    <p>Read out live route directions and turn alerts via helmet headset.</p>
                  </div>
                  <button
                    type="button"
                    className={`duty-toggle-switch ${voiceNav ? "is-on" : ""}`}
                    onClick={() => setVoiceNav(!voiceNav)}
                  >
                    <div className="duty-toggle-knob" />
                  </button>
                </div>
              </div>

              {/* Panel 2: Navigation & Order Preferences */}
              <div className="content-panel-card settings-panel">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <Navigation size={17} color="#0284C7" />
                    <h3>Navigation &amp; Order Preferences</h3>
                  </div>
                </div>

                <div className="settings-input-group">
                  <label>Preferred Navigation Provider:</label>
                  <div className="nav-provider-radios">
                    {["Google Maps", "FoodHub In-App", "Apple Maps", "Waze"].map((nav) => (
                      <label key={nav} className="radio-label">
                        <input
                          type="radio"
                          name="navProvider"
                          value={nav}
                          checked={preferredNav === nav}
                          onChange={(e) => setPreferredNav(e.target.value)}
                        />
                        <span>{nav}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="settings-slider-group">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <label>Maximum Delivery Radius:</label>
                    <strong>{deliveryRadius} km</strong>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    value={deliveryRadius}
                    onChange={(e) => setDeliveryRadius(Number(e.target.value))}
                    className="settings-range-slider"
                  />
                  <small style={{ color: "#64748B" }}>Orders farther than {deliveryRadius} km will not be assigned.</small>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Accept Cash on Delivery (COD) Orders</strong>
                    <p>Collect cash payments from customers with exact change.</p>
                  </div>
                  <button
                    type="button"
                    className={`duty-toggle-switch ${acceptCod ? "is-on" : ""}`}
                    onClick={() => setAcceptCod(!acceptCod)}
                  >
                    <div className="duty-toggle-knob" />
                  </button>
                </div>
              </div>

              {/* Panel 3: App Language & System */}
              <div className="content-panel-card settings-panel">
                <div className="panel-card-header">
                  <div className="panel-header-title-wrap">
                    <SlidersHorizontal size={17} color="#7E22CE" />
                    <h3>System &amp; Language</h3>
                  </div>
                </div>

                <div className="settings-input-group">
                  <label>App Display Language:</label>
                  <select
                    className="settings-select-input"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                  >
                    <option value="English">English (Default)</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                    <option value="Hindi">हिन्दी (Hindi)</option>
                  </select>
                </div>

                <div className="settings-action-row">
                  <div>
                    <strong>Local Offline Cache</strong>
                    <p>42.5 MB cached map tiles and restaurant menus.</p>
                  </div>
                  <button
                    type="button"
                    className="btn-clear-cache"
                    onClick={() => alert("Local map cache cleared successfully.")}
                  >
                    Clear Cache
                  </button>
                </div>

                <div className="settings-logout-box">
                  <button
                    type="button"
                    className="btn-end-shift-logout"
                    onClick={() => {
                      if (window.confirm("Are you sure you want to end your shift and log out?")) {
                        setIsOnline(false);
                        alert("Shift ended. Take care and see you tomorrow!");
                      }
                    }}
                  >
                    <Power size={15} />
                    <span>End Shift &amp; Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* 7. INSTANT CASHOUT MODAL                                 */}
      {/* ======================================================== */}
      {showCashoutModal && (
        <div
          className="modal-backdrop-delivery"
          onClick={() => setShowCashoutModal(false)}
        >
          <div
            className="modal-card-delivery cashout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header-line">
              <div>
                <h3>Instant Bank Cashout</h3>
                <small style={{ color: "#64748B", fontWeight: 600 }}>
                  Transfer available balance directly to your bank account
                </small>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowCashoutModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            {cashoutSuccess ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <div style={{ fontSize: 44, marginBottom: 12 }}>🎉</div>
                <h3 style={{ margin: "0 0 6px 0", color: "#059669" }}>Transfer Initiated!</h3>
                <p style={{ margin: 0, color: "#64748B", fontSize: 13 }}>
                  ₹{weeklyBalance.toFixed(2)} has been credited via IMPS to HDFC Bank A/C ending in 9102.
                </p>
                <p style={{ fontSize: 12, color: "#94A3B8", marginTop: 8 }}>
                  Transaction Ref: #IMPS-{Math.floor(10000000 + Math.random() * 90000000)}
                </p>
              </div>
            ) : (
              <div>
                <div className="cashout-amount-box">
                  <span style={{ fontSize: 12, color: "#64748B", fontWeight: 700 }}>TRANSFER AMOUNT</span>
                  <h2 style={{ margin: "6px 0", color: "#059669", fontSize: 32, fontWeight: 900 }}>
                    ₹{weeklyBalance.toFixed(2)}
                  </h2>
                  <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>IMPS Transfer Fee: ₹0.00 (Free)</span>
                </div>

                <div className="cashout-destination-box">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <CreditCard size={20} color="#0284C7" />
                    <div>
                      <strong>HDFC Bank Savings Account</strong>
                      <small style={{ display: "block", color: "#64748B" }}>
                        A/C: **********9102 • IFSC: HDFC0000123
                      </small>
                    </div>
                  </div>
                  <span style={{ color: "#10B981", fontSize: 12, fontWeight: 800 }}>Primary ✓</span>
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    style={{ flex: 1, padding: 11, borderRadius: 12, border: "1px solid #CBD5E1", background: "#FFFFFF", fontWeight: 700, cursor: "pointer" }}
                    onClick={() => setShowCashoutModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    style={{ flex: 2, padding: 11, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #10B981 0%, #059669 100%)", color: "#fff", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 14px rgba(16, 185, 129, 0.4)" }}
                    onClick={handleConfirmCashout}
                  >
                    Confirm Transfer Now →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 8. INCOMING TRIP OFFER NOTIFICATION MODAL               */}
      {/* ======================================================== */}
      {incomingOffer && (
        <div className="modal-backdrop-delivery">
          <div className="modal-card-delivery" style={{ textAlign: "center" }}>
            <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#FEF2F2", color: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontSize: 20, fontWeight: 900, border: "2px solid #FCA5A5" }}>
              {offerCountdown}s
            </div>
            <h3 style={{ margin: "10px 0 2px 0", fontSize: 18, color: "#0F172A" }}>
              🚨 New Delivery Request!
            </h3>
            <p style={{ margin: 0, color: "#64748B", fontSize: 12 }}>
              Trip offer expires in {offerCountdown} seconds
            </p>

            <div style={{ background: "#F8FAFC", padding: 14, borderRadius: 14, margin: "14px 0", border: "1px solid #E2E8F0" }}>
              <span style={{ fontSize: 11, color: "#64748B", fontWeight: 700 }}>Trip Estimated Earnings</span>
              <h2 style={{ margin: "4px 0", color: "#059669", fontSize: 26, fontWeight: 900 }}>
                ₹{incomingOffer.payout}.00
              </h2>
              <div style={{ textAlign: "left", fontSize: 12, color: "#334155", display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                <div>📍 Pickup: <strong>{incomingOffer.restaurant}</strong> ({incomingOffer.distance})</div>
                <div>🏁 Dropoff: <strong>{incomingOffer.customerAddress}</strong></div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                style={{ flex: 1, padding: 10, borderRadius: 10, border: "1px solid #CBD5E1", background: "#FFFFFF", fontWeight: 700, cursor: "pointer" }}
                onClick={() => setIncomingOffer(null)}
              >
                Decline
              </button>
              <button
                type="button"
                style={{ flex: 2, padding: 10, borderRadius: 10, border: "none", background: "linear-gradient(135deg, #FF6500 0%, #FF8533 100%)", color: "#fff", fontWeight: 800, cursor: "pointer" }}
                onClick={() => {
                  handleAcceptRequest({
                    id: incomingOffer.orderId,
                    restaurant: incomingOffer.restaurant,
                    restaurantAddress: incomingOffer.restaurantAddress,
                    pickupDistance: incomingOffer.distance,
                    customer: incomingOffer.customerName,
                    customerPhone: incomingOffer.customerPhone,
                    customerAddress: incomingOffer.customerAddress,
                    items: ["1x Special Thali", "1x Sweet Lassi"],
                    payout: incomingOffer.payout,
                  });
                }}
              >
                Accept Trip ({offerCountdown}s) →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryPortal;
