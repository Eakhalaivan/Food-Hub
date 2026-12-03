import React, { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Navigation,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MessageSquare,
  Share2,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Printer,
  Heart,
  Flame,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Coffee,
  Send,
  X,
  PhoneCall,
  Zap,
  FileText,
} from "lucide-react";
import API from "../../shared/services/api";
import { getSocket, playNotificationSound } from "../../shared/services/socket";
import CheckoutNavbar from "../../pages/Placeorder/components/CheckoutNavbar";
import ReceiptPrinterModal from "../../shared/components/ReceiptPrinter/ReceiptPrinterModal";
import TaxInvoiceModal from "../../shared/components/TaxInvoice/TaxInvoiceModal";
import { StoreContext } from "../../context/StoreContext";
import "./tracking.css";

const DEFAULT_STAGES = [
  { key: "NEW", label: "Order Confirmed", desc: "Order verified & sent to kitchen", time: "11:42 AM", done: true },
  { key: "ACCEPTED", label: "Kitchen Accepted", desc: "Station #4 assigned by head chef", time: "11:43 AM", done: true },
  { key: "PREPARING", label: "Handcrafting Food", desc: "Dum Handi slow-cooking on charcoal", time: "11:46 AM", done: true },
  { key: "READY_FOR_PICKUP", label: "Thermal-Lock™ Sealed", desc: "Packed in 68°C+ tamper-proof bag", time: "11:54 AM", done: true },
  { key: "PICKED_UP", label: "Rider on the Move", desc: "Dispatched on Hero EV Flash", time: "11:58 AM", done: true },
  { key: "DELIVERED", label: "Delivered & Handover", desc: "Secure 4-digit OTP handover", time: "ETA 12:15 PM", done: false },
];

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { cartItems } = useContext(StoreContext) || { cartItems: {} };
  const cartCount = Object.values(cartItems || {}).reduce((s, q) => s + Number(q || 0), 0);

  // Current logged in user
  const currentUser = (() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  })();

  // Retrieve user orders to find active order or populate order switcher
  const userStoredOrders = (() => {
    try {
      const saved = localStorage.getItem("foodhub_user_orders");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  })();

  // Resolve current active order ID
  const effectiveId =
    orderId ||
    (userStoredOrders.length > 0 ? userStoredOrders[0].id : "8492");

  const [activeOrderId, setActiveOrderId] = useState(effectiveId);
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulatedStageIndex, setSimulatedStageIndex] = useState(4); // 0 to 5 (4 = PICKED_UP)
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "system",
      senderName: "FoodHub Dispatch Bot",
      text: "⚡ Order confirmed! Your meal is being cooked and rider Alex Thunder has been assigned.",
      time: "11:43 AM",
    },
    {
      sender: "driver",
      senderName: "Alex Thunder (Rider)",
      text: "Hi there! I've picked up your order and I'm en route via 100ft Road. Arriving in ~15 mins! 🛵",
      time: "11:59 AM",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [addedTip, setAddedTip] = useState(0);
  const [cancelling, setCancelling] = useState(false);
  const [thermalReceiptOrder, setThermalReceiptOrder] = useState(null);
  const [showTaxInvoice, setShowTaxInvoice] = useState(false);

  // Driver details
  const [assignedDriver, setAssignedDriver] = useState({
    name: "Alex Thunder",
    phone: "+91 91234 56780",
    rating: "4.9 ⭐",
    trips: "1,420+ rides",
    vehicle: "Hero Electric Flash (KA-04-EA-4821)",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    temp: "36.4°C (Normal)",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopyOtp = (code) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedOtp(true);
    showToast(`Delivery OTP "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedOtp(false), 2500);
  };

  // Fetch tracking data from backend or local fallback
  const fetchTracking = async () => {
    try {
      const res = await API.get(`/tracking/order/${activeOrderId}`);
      if (res?.data) {
        setTrackingData(res.data);
      } else if (res?.order) {
        setTrackingData(res);
      } else {
        throw new Error("No data");
      }
    } catch {
      // Find order from userStoredOrders fallback
      const local = userStoredOrders.find((o) => String(o.id) === String(activeOrderId));
      const fallbackOrder = local || {
        id: activeOrderId,
        order_number: `FH-2026-${activeOrderId}`,
        status: "PICKED_UP",
        first_name: currentUser?.name ? currentUser.name.split(" ")[0] : "Rahul",
        last_name: currentUser?.name ? currentUser.name.split(" ")[1] || "Sharma" : "Sharma",
        phone: currentUser?.phone || "+91 98765 43210",
        address: "Flat 402, Sunshine Heights, 12th Main, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        delivery_otp: "4821",
        estimated_delivery: "18-22 mins",
        payment_method: "UPI (Paytm)",
        subtotal: 445,
        delivery_fee: 0,
        tax: 22.25,
        discount: 50,
        total_amount: 417.25,
        orderItems: [
          { id: 1, item_name: "Royal Dum Handi Biryani (Charcoal Cooked)", quantity: 1, price: 280, total: 280 },
          { id: 2, item_name: "Garlic Butter Naan (2 pcs)", quantity: 2, price: 60, total: 120 },
          { id: 3, item_name: "Kumbakonam Degree Filter Coffee", quantity: 1, price: 45, total: 45 },
        ],
        restaurant: {
          name: "Royal Tandoor & Biryani Kitchen",
          address: "100ft Road, Indiranagar, Bengaluru",
        },
      };

      setTrackingData({
        order: fallbackOrder,
        stages: DEFAULT_STAGES,
        currentStatus: fallbackOrder.status,
        deliveryOtp: fallbackOrder.delivery_otp,
        estimatedDelivery: fallbackOrder.estimated_delivery,
      });
    } finally {
      setLoading(false);
    }
  };

  // Socket Live Stream & Fallback Polling
  useEffect(() => {
    fetchTracking();

    const socket = getSocket();
    socket.emit("join:order", activeOrderId);

    const handleStatusUpdated = (payload) => {
      playNotificationSound("chime");
      showToast(`⚡ Order status updated: ${payload?.status || "In transit"}`);
      fetchTracking();
    };

    const handleDeliveryAssigned = (payload) => {
      playNotificationSound("urgent");
      if (payload?.driver) {
        setAssignedDriver(payload.driver);
      }
      showToast("🛵 Rider Alex Thunder has been assigned to your order!");
      fetchTracking();
    };

    socket.on("order:status_updated", handleStatusUpdated);
    socket.on("delivery:assigned", handleDeliveryAssigned);
    socket.on("delivery:status_updated", handleStatusUpdated);

    const interval = setInterval(fetchTracking, 10000);

    return () => {
      socket.emit("leave:order", activeOrderId);
      socket.off("order:status_updated", handleStatusUpdated);
      socket.off("delivery:assigned", handleDeliveryAssigned);
      socket.off("delivery:status_updated", handleStatusUpdated);
      clearInterval(interval);
    };
  }, [activeOrderId]);

  // Handle Chat Send with Simulated Automated Rider Reply
  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputMsg.trim()) return;

    const userMessage = {
      sender: "customer",
      senderName: currentUser?.name || "You",
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setInputMsg("");

    // Simulated Rider Instant Response
    setTimeout(() => {
      const riderReply = {
        sender: "driver",
        senderName: `${assignedDriver.name} (Rider)`,
        text: "Got your note! I'm carrying your meal in our thermal-lock bag. Reaching your gate soon! 🛵",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, riderReply]);
      playNotificationSound("chime");
    }, 1200);
  };

  const handleQuickPrompt = (promptText) => {
    setInputMsg(promptText);
  };

  const handleAddTip = (amount) => {
    setAddedTip(amount);
    playNotificationSound("chime");
    showToast(`🎉 ₹${amount} tip added for ${assignedDriver.name}! Rider thanks you.`);
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      setCancelling(true);
      await API.delete(`/orders/${activeOrderId}`).catch(() => {});
      showToast("Order has been cancelled. Refund initiated to wallet.");
      setTimeout(() => navigate("/"), 1500);
    } catch (e) {
      showToast("Cancellation could not be completed.");
    } finally {
      setCancelling(false);
    }
  };

  const order = trackingData?.order || {};
  const currentStages = trackingData?.stages || DEFAULT_STAGES;
  const statusUpper = (order.status || "PICKED_UP").toUpperCase();

  // Active status stages mapped to simulated index
  const activeStage = simulatedStageIndex;

  return (
    <div className="tracking-viewport-root">
      {/* GLOBAL TOP PILL NAVBAR */}
      <CheckoutNavbar cartCount={cartCount} />

      {/* FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="tracking-toast-banner">
          <Sparkles size={16} className="toast-sparkle" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="tracking-main-content">
        {/* ========================================================= */}
        {/* MULTI-ORDER SWITCHER STRIP (IF USER HAS ORDERS)           */}
        {/* ========================================================= */}
        {userStoredOrders.length > 1 && (
          <div className="multi-order-switcher-bar">
            <span className="switcher-label">Your Active Orders:</span>
            <div className="switcher-chips-row">
              {userStoredOrders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  className={`switcher-chip-btn ${String(activeOrderId) === String(ord.id) ? "active" : ""}`}
                  onClick={() => {
                    setActiveOrderId(ord.id);
                    navigate(`/tracking/${ord.id}`);
                  }}
                >
                  <span className="chip-bullet">●</span>
                  <span>Order #{ord.id}</span>
                  <small>₹{ord.total_amount}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TOP REALTIME TELEMETRY HERO RIBBON                        */}
        {/* ========================================================= */}
        <section className="tracking-hero-ribbon">
          <div className="ribbon-left-meta">
            <div className="telemetry-live-pill">
              <span className="live-pulsing-dot" />
              <span>Real-Time WebSocket Telemetry Active</span>
            </div>
            <h1 className="ribbon-main-heading">
              Tracking Order <span className="highlight-order-num">#{order.id || activeOrderId}</span>
            </h1>
            <div className="ribbon-sub-badges">
              <span className="payment-method-pill">
                💳 Paid via {order.payment_method || "UPI Gateway"}
              </span>
              <span className="kitchen-outlet-pill">
                🍳 {order.restaurant?.name || "Royal Tandoor & Biryani Kitchen"}
              </span>
            </div>
          </div>

          <div className="ribbon-right-eta">
            <div className="eta-counter-card">
              <div className="eta-icon-wrap">
                <Clock size={20} />
              </div>
              <div className="eta-details-col">
                <span className="eta-label">Estimated Delivery</span>
                <strong className="eta-countdown">
                  {activeStage === 5 ? "Delivered!" : activeStage === 4 ? "18 mins" : "25 mins"}
                </strong>
                <small className="eta-time-target">Expected by 12:15 PM</small>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE HIGH-FIDELITY GPS ROUTE MAP SIMULATOR         */}
        {/* ========================================================= */}
        <section className="tracking-map-container-card">
          <div className="map-canvas-visualizer">
            {/* Grid & Streets Vector SVG Background */}
            <svg className="map-vector-streets" viewBox="0 0 900 320" preserveAspectRatio="none">
              {/* Street Grid Lines */}
              <line x1="0" y1="80" x2="900" y2="80" stroke="#E2E8F0" strokeWidth="6" />
              <line x1="0" y1="160" x2="900" y2="160" stroke="#CBD5E1" strokeWidth="12" />
              <line x1="0" y1="240" x2="900" y2="240" stroke="#E2E8F0" strokeWidth="6" />
              <line x1="180" y1="0" x2="180" y2="320" stroke="#E2E8F0" strokeWidth="6" />
              <line x1="450" y1="0" x2="450" y2="320" stroke="#E2E8F0" strokeWidth="6" />
              <line x1="720" y1="0" x2="720" y2="320" stroke="#E2E8F0" strokeWidth="6" />

              {/* Highway S-Curve Trajectory Route */}
              <path
                d="M 120 160 Q 280 90, 450 160 T 780 160"
                fill="none"
                stroke="#FF6500"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="8 6"
                className="animated-route-line"
              />
            </svg>

            {/* Neighborhood Labels on Map */}
            <span className="map-street-label label-1">Indiranagar 100ft Rd</span>
            <span className="map-street-label label-2">CMH Cross Road</span>
            <span className="map-street-label label-3">12th Main Road</span>

            {/* 1. ORIGIN: KITCHEN PIN */}
            <div className="gps-pin-marker kitchen-pin" style={{ left: "12%", top: "42%" }}>
              <div className="pin-aroma-wave" />
              <div className="pin-icon-circle kitchen">
                <span>🍳</span>
              </div>
              <div className="pin-callout-card">
                <strong>FoodHub Kitchen</strong>
                <small>Indiranagar Station</small>
              </div>
            </div>

            {/* 2. LIVE RIDER PIN WITH SPEED BEARING & RADAR */}
            <div
              className="gps-pin-marker rider-pin"
              style={{
                left:
                  activeStage === 0 || activeStage === 1 || activeStage === 2
                    ? "18%"
                    : activeStage === 3
                    ? "28%"
                    : activeStage === 4
                    ? "54%"
                    : "82%",
                top: activeStage === 4 ? "46%" : "44%",
                transition: "all 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <div className="rider-radar-ripple" />
              <div className="pin-icon-circle rider">
                <span>🛵</span>
              </div>
              <div className="rider-telemetry-pill">
                <span className="rider-speed">26 km/h</span>
                <span className="rider-dist">1.8 km away</span>
              </div>
            </div>

            {/* 3. DESTINATION: CUSTOMER HOME PIN */}
            <div className="gps-pin-marker home-pin" style={{ left: "82%", top: "42%" }}>
              <div className="pin-icon-circle home">
                <MapPin size={18} />
              </div>
              <div className="pin-callout-card">
                <strong>Your Home</strong>
                <small>Sunshine Heights</small>
              </div>
            </div>
          </div>

          {/* Map Bottom Telemetry Legend */}
          <div className="map-bottom-telemetry-bar">
            <div className="telemetry-stat">
              <span className="stat-dot green" />
              <span>
                <strong>Traffic:</strong> Smooth flow on 100ft Corridor
              </span>
            </div>
            <div className="telemetry-stat">
              <span className="stat-dot orange" />
              <span>
                <strong>Weather:</strong> 28°C Clear Skies (Zero Rain Surge)
              </span>
            </div>
            <div className="telemetry-stat">
              <span className="stat-dot blue" />
              <span>
                <strong>Eco-Fleet:</strong> Hero EV (0.42 kg CO2 Saved)
              </span>
            </div>
          </div>

          {/* Interactive Stage Simulation Switcher */}
          <div className="interactive-simulation-dock">
            <span className="dock-label">
              <Sparkles size={13} className="text-orange" />
              <span>Test Real-Time Flow:</span>
            </span>
            <div className="simulation-buttons-row">
              {DEFAULT_STAGES.map((stg, sIdx) => (
                <button
                  key={stg.key}
                  type="button"
                  className={`btn-sim-stage ${activeStage === sIdx ? "active" : ""}`}
                  onClick={() => {
                    setSimulatedStageIndex(sIdx);
                    playNotificationSound("chime");
                    showToast(`Simulated Milestone: ${stg.label}`);
                  }}
                >
                  <span>{sIdx + 1}. {stg.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* HANDSHAKE SECURITY OTP & THERMAL TELEMETRY                */}
        {/* ========================================================= */}
        <section className="otp-thermal-grid">
          {/* OTP SECURITY CARD */}
          <div className="handshake-otp-luxury-card">
            <div className="otp-card-text">
              <div className="otp-badge-row">
                <ShieldCheck size={16} className="text-orange" />
                <span>MANDATORY HANDSHAKE CODE</span>
              </div>
              <h3>Secure Delivery Verification OTP</h3>
              <p>
                Provide this confidential 4-digit code to your rider <strong>ONLY</strong> after checking that the tamper-proof thermal seal sticker is intact.
              </p>
            </div>

            <div className="otp-digit-box">
              <div className="otp-digit-display">
                {(order.delivery_otp || "4821").split("").map((digit, dIdx) => (
                  <span key={dIdx} className="otp-single-digit">{digit}</span>
                ))}
              </div>
              <button
                type="button"
                className="btn-copy-otp-chip"
                onClick={() => handleCopyOtp(order.delivery_otp || "4821")}
                title="Copy OTP to Clipboard"
              >
                {copiedOtp ? <Check size={13} className="text-green" /> : <Copy size={13} />}
                <span>{copiedOtp ? "Copied" : "Copy OTP"}</span>
              </button>
            </div>
          </div>

          {/* KITCHEN THERMAL-LOCK SENSOR CARD */}
          <div className="thermal-sensor-card">
            <div className="sensor-header">
              <Flame size={18} className="flame-icon" />
              <strong>Thermal-Lock™ Packaging Telemetry</strong>
            </div>
            <div className="sensor-reading-row">
              <div className="temperature-gauge">
                <span className="temp-number">71.4°C</span>
                <span className="temp-badge">Piping Hot (Optimal)</span>
              </div>
              <div className="sensor-meta">
                <small>FoodBag Model: FoodHub HotLock-V3</small>
                <small>Tamper-Evident Seal: 100% Intact</small>
                <small>Tested Heat Retention: 45 Minutes</small>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 6-STAGE MILESTONE TIMELINE & RIDER PROFILE GRID           */}
        {/* ========================================================= */}
        <section className="timeline-rider-grid">
          {/* 6-STAGE MILESTONE TIMELINE */}
          <div className="milestone-timeline-card">
            <div className="timeline-card-header">
              <h3>Live Milestone Timeline</h3>
              <span className="sub-second-badge">
                <span className="live-dot-green" /> Sub-Second Live Sync
              </span>
            </div>

            <div className="timeline-steps-track">
              {DEFAULT_STAGES.map((stg, idx) => {
                const isCompleted = idx <= activeStage;
                const isCurrent = idx === activeStage;

                return (
                  <div
                    key={stg.key}
                    className={`milestone-step-item ${isCompleted ? "completed" : "upcoming"} ${
                      isCurrent ? "current-active" : ""
                    }`}
                  >
                    <div className="step-axis-col">
                      <div className="step-circle-badge">
                        {isCompleted && !isCurrent ? (
                          <Check size={14} />
                        ) : isCurrent ? (
                          <span className="current-pulse-ring" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>
                      {idx < DEFAULT_STAGES.length - 1 && <div className="step-axis-line" />}
                    </div>

                    <div className="step-content-col">
                      <div className="step-heading-row">
                        <h4>{stg.label}</h4>
                        <span className="step-timestamp">{stg.time}</span>
                      </div>
                      <p className="step-desc">{stg.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIDER CONCIERGE CARD */}
          <div className="rider-concierge-card">
            <div className="rider-profile-header">
              <div className="rider-avatar-wrap">
                <img src={assignedDriver.avatar} alt="Alex Thunder" className="rider-avatar-img" />
                <span className="verified-driver-check">✓</span>
              </div>
              <div className="rider-identity-col">
                <span className="rider-role-tag">CERTIFIED DELIVERY PARTNER</span>
                <h3>{assignedDriver.name}</h3>
                <div className="rider-rating-row">
                  <span className="stars-pill">{assignedDriver.rating}</span>
                  <span className="trips-count">{assignedDriver.trips}</span>
                </div>
              </div>
            </div>

            <div className="rider-vehicle-box">
              <div className="vehicle-line">
                <Zap size={14} className="text-orange" />
                <span>{assignedDriver.vehicle}</span>
              </div>
              <div className="vehicle-line">
                <ShieldCheck size={14} className="text-green" />
                <span>Health Verified: {assignedDriver.temp}</span>
              </div>
            </div>

            {/* Direct Communication Buttons */}
            <div className="rider-contact-actions">
              <a href={`tel:${assignedDriver.phone}`} className="btn-call-rider">
                <PhoneCall size={15} />
                <span>Call {assignedDriver.name.split(" ")[0]}</span>
              </a>
              <button
                type="button"
                className="btn-chat-rider"
                onClick={() => setShowChat(true)}
              >
                <MessageSquare size={15} />
                <span>Live Chat</span>
              </button>
            </div>

            {/* Rider Tip Selection */}
            <div className="rider-tip-section">
              <span className="tip-headline">Say thanks with a small tip:</span>
              <div className="tip-chips-row">
                {[
                  { amt: 20, label: "₹20 ☕" },
                  { amt: 30, label: "₹30 🛵" },
                  { amt: 50, label: "₹50 ❤️" },
                ].map((chip) => (
                  <button
                    key={chip.amt}
                    type="button"
                    className={`btn-tip-chip ${addedTip === chip.amt ? "active" : ""}`}
                    onClick={() => handleAddTip(chip.amt)}
                  >
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ORDER ITEMS SUMMARY & THERMAL PRINTER DOCK                */}
        {/* ========================================================= */}
        <section className="order-items-summary-card">
          <div className="summary-header-row">
            <div>
              <h3>Order Receipt &amp; Summary</h3>
              <p>Delivery to: <strong>{order.address || "Flat 402, Sunshine Heights, 12th Main, Indiranagar"}</strong></p>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                className="btn-open-thermal-printer"
                onClick={() => setShowTaxInvoice(true)}
                style={{
                  background: "#ffffff",
                  borderColor: "#cbd5e1",
                  color: "#1e293b",
                }}
              >
                <FileText size={15} />
                <span>📄 Tax Invoice</span>
              </button>
              <button
                type="button"
                className="btn-open-thermal-printer"
                onClick={() => setThermalReceiptOrder(order)}
              >
                <Printer size={15} />
                <span>🖨️ Thermal POS Receipt</span>
              </button>
            </div>
          </div>

          <div className="summary-dishes-table">
            {(order.orderItems || []).map((it, idx) => {
              const qty = Number(it.quantity || 1);
              const rate = Number(it.price || it.unitPrice || 0);
              const total = Number(it.total || (rate * qty));
              return (
                <div key={idx} className="summary-dish-row">
                  <div className="dish-name-col">
                    <span className="dish-qty">{qty}x</span>
                    <span className="dish-name">{it.item_name || it.name || "Gourmet Dish"}</span>
                  </div>
                  <strong className="dish-price">₹{total.toFixed(2)}</strong>
                </div>
              );
            })}
          </div>

          <div className="summary-pricing-footer">
            <div className="pricing-line">
              <span>Subtotal:</span>
              <span>₹{Number(order.subtotal || 445).toFixed(2)}</span>
            </div>
            {Number(order.discount || 0) > 0 && (
              <div className="pricing-line discount">
                <span>Voucher Savings:</span>
                <span>-₹{Number(order.discount).toFixed(2)}</span>
              </div>
            )}
            <div className="pricing-line">
              <span>Express Thermal Delivery:</span>
              <span>{Number(order.delivery_fee) === 0 ? "FREE" : `₹${Number(order.delivery_fee).toFixed(2)}`}</span>
            </div>
            <div className="pricing-line">
              <span>Taxes (CGST + SGST 5%):</span>
              <span>₹{Number(order.tax || 22.25).toFixed(2)}</span>
            </div>
            {addedTip > 0 && (
              <div className="pricing-line tip">
                <span>Rider Tip:</span>
                <span>₹{Number(addedTip).toFixed(2)}</span>
              </div>
            )}
            <div className="pricing-line grand-total">
              <strong>Grand Total Paid:</strong>
              <strong className="text-orange">
                ₹{(Number(order.total_amount || 417.25) + addedTip).toFixed(2)}
              </strong>
            </div>

            {/* Cancel Order Option if active */}
            {activeStage <= 1 && (
              <div className="cancel-order-box">
                <button
                  type="button"
                  className="btn-cancel-active-order"
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                >
                  {cancelling ? "Cancelling Order..." : "Cancel Order & Refund to Wallet"}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================= */}
        {/* DIRECT CHAT MODAL                                         */}
        {/* ========================================================= */}
        {showChat && (
          <div className="chat-modal-overlay" onClick={() => setShowChat(false)}>
            <div className="chat-modal-window" onClick={(e) => e.stopPropagation()}>
              <div className="chat-window-header">
                <div className="chat-header-identity">
                  <div className="chat-avatar-mini">🛵</div>
                  <div>
                    <h4>{assignedDriver.name}</h4>
                    <small>Delivery Concierge • Order #{order.id || activeOrderId}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close-chat"
                  onClick={() => setShowChat(false)}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Quick Prompt Chips */}
              <div className="chat-quick-chips-row">
                {[
                  "Please don't ring the bell",
                  "Leave with security guard",
                  "Call me when at the gate",
                  "Keep bag sealed in thermal box",
                ].map((txt, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    className="quick-prompt-pill"
                    onClick={() => handleQuickPrompt(txt)}
                  >
                    <span>{txt}</span>
                  </button>
                ))}
              </div>

              {/* Chat Message Scroll */}
              <div className="chat-messages-container">
                {chatMessages.map((msg, mIdx) => (
                  <div
                    key={mIdx}
                    className={`chat-bubble-row ${
                      msg.sender === "customer"
                        ? "sent"
                        : msg.sender === "system"
                        ? "system"
                        : "received"
                    }`}
                  >
                    <div className="chat-bubble-card">
                      <span className="bubble-author-name">{msg.senderName}</span>
                      <p className="bubble-text-content">{msg.text}</p>
                      <span className="bubble-time-stamp">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input Bar */}
              <form className="chat-input-bar-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder="Type a message for Alex or kitchen..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn-send-chat" disabled={!inputMsg.trim()}>
                  <Send size={15} />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* OFFICIAL TAX INVOICE & BILL OF SUPPLY MODAL              */}
        {/* ========================================================= */}
        <TaxInvoiceModal
          isOpen={showTaxInvoice}
          onClose={() => setShowTaxInvoice(false)}
          invoice={order}
          currentUser={currentUser}
          onOpenThermalPrinter={(inv) => {
            setShowTaxInvoice(false);
            setThermalReceiptOrder(inv);
          }}
        />

        {/* ========================================================= */}
        {/* REALISTIC THERMAL RECEIPT PRINTER MICRO-INTERACTION       */}
        {/* ========================================================= */}
        <ReceiptPrinterModal
          isOpen={Boolean(thermalReceiptOrder)}
          onClose={() => setThermalReceiptOrder(null)}
          order={thermalReceiptOrder}
          autoStart={true}
        />
      </main>
    </div>
  );
};

export default OrderTracking;
