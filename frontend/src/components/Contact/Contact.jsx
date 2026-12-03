import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PhoneCall,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Headphones,
  Utensils,
  Briefcase,
  HelpCircle,
  ChevronDown,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  MessageSquare,
  Zap,
  ArrowRight,
  Building2,
  Calendar,
} from "lucide-react";
import CheckoutNavbar from "../../pages/Placeorder/components/CheckoutNavbar";
import { StoreContext } from "../../context/StoreContext";
import "./Contact.css";

const SUPPORT_CHANNELS = [
  {
    id: "live-orders",
    title: "Live Order & Delivery Help",
    subtitle: "Active Delivery Dispatch Support",
    icon: Headphones,
    statusText: "24/7 Live Hotline",
    badgeColor: "orange",
    description: "Get real-time assistance with order status, address modifications, rider contact, or delivery delays.",
    primaryAction: {
      type: "tel",
      label: "+91 70106 38522",
      href: "tel:+917010638522",
    },
    secondaryAction: {
      type: "link",
      label: "Track Live Order",
      to: "/tracking",
    },
  },
  {
    id: "customer-care",
    title: "Customer Care & Refunds",
    subtitle: "Billing, Wallet & Quality Resolution",
    icon: ShieldCheck,
    statusText: "Instant Resolution",
    badgeColor: "green",
    description: "Inquire about wallet cashback, payment verifications, coupon inquiries, or taste feedback.",
    primaryAction: {
      type: "mailto",
      label: "support@foodhub.com",
      href: "mailto:support@foodhub.com?subject=FoodHub%20Support%20Request",
    },
    secondaryAction: {
      type: "whatsapp",
      label: "WhatsApp Concierge",
      href: "https://api.whatsapp.com/send?phone=917010638522&text=Hello%20FoodHub%20Support%2C%20I%20need%20help%20with%20my%20order.",
    },
  },
  {
    id: "partnerships",
    title: "Restaurant & Cloud Kitchens",
    subtitle: "Merchant Onboarding & Growth",
    icon: Utensils,
    statusText: "24-Hr Onboarding",
    badgeColor: "purple",
    description: "Join 450+ verified culinary partners. List your menu, expand cloud kitchens, and grow revenue.",
    primaryAction: {
      type: "mailto",
      label: "partners@foodhub.com",
      href: "mailto:partners@foodhub.com?subject=Restaurant%20Partnership%20Inquiry",
    },
    secondaryAction: {
      type: "link",
      label: "Partner Portal",
      to: "/restaurant",
    },
  },
  {
    id: "corporate",
    title: "Corporate & Event Feasts",
    subtitle: "Bulk Catering & Team Meals",
    icon: Briefcase,
    statusText: "Dedicated Planner",
    badgeColor: "blue",
    description: "Custom office lunches, corporate offsites, and festive family party platters in thermal packaging.",
    primaryAction: {
      type: "mailto",
      label: "corporate@foodhub.com",
      href: "mailto:corporate@foodhub.com?subject=Corporate%20Bulk%20Catering%20Quote",
    },
    secondaryAction: {
      type: "action",
      label: "Request Bulk Quote",
      topic: "corporate",
    },
  },
];

const REGIONAL_HUBS = [
  {
    id: "chennai",
    city: "Chennai (Headquarters)",
    badge: "Main Tech Campus",
    address: "Tower 4, OMR Tech Corridor & Anna Nagar West Extension, Chennai, Tamil Nadu - 600040",
    phone: "+91 70106 38522",
    email: "chennai.hub@foodhub.com",
    hours: "Open 24/7 • Kitchen Fleet: 7:00 AM – 3:00 AM",
    coverage: "Anna Nagar, T. Nagar, OMR, Adyar, Besant Nagar, Velachery, Nungambakkam",
  },
  {
    id: "bengaluru",
    city: "Bengaluru Regional Hub",
    badge: "Dispatch & Ops",
    address: "100ft Road, 4th Block, Defence Colony, Indiranagar, Bengaluru, Karnataka - 560038",
    phone: "+91 80 4910 2200",
    email: "blr.hub@foodhub.com",
    hours: "Open Daily: 7:00 AM – 3:00 AM",
    coverage: "Indiranagar, Koramangala, HSR Layout, Whitefield, Bellandur, MG Road",
  },
  {
    id: "coimbatore",
    city: "Coimbatore Dispatch Center",
    badge: "Cloud Kitchen Fleet",
    address: "DB Road, Near Flower Market, RS Puram, Coimbatore, Tamil Nadu - 641002",
    phone: "+91 422 254 1100",
    email: "cbe.hub@foodhub.com",
    hours: "Open Daily: 8:00 AM – 12:00 AM",
    coverage: "RS Puram, Gandhipuram, Peelamedu, Saibaba Colony, Race Course",
  },
];

const FAQS = [
  {
    id: "f1",
    question: "How fast will my food order arrive?",
    answer: "Our smart hyper-local dispatch matches your order with the nearest cloud kitchen or gourmet partner. 92% of orders arrive within 22-25 minutes in thermal hotbags sealed at 68°C+.",
  },
  {
    id: "f2",
    question: "My delivery is running late or an item is missing. What should I do?",
    answer: "You can track your rider via GPS in real-time on our Live Tracking page (/tracking). If you need immediate assistance, call our 24/7 hotline at +91 70106 38522 or click the WhatsApp Concierge button for a sub-2-minute resolution.",
  },
  {
    id: "f3",
    question: "How does the FoodHub instant refund policy work?",
    answer: "In the rare event of a spillage, missing item, or cancellation, our automated system refunds the full amount directly to your FoodHub Wallet within 10 minutes. Bank card reversals reflect within 2-4 business days.",
  },
  {
    id: "f4",
    question: "How do I list my restaurant or cloud kitchen on FoodHub?",
    answer: "Visit our Restaurant Portal (/restaurant) and submit your FSSAI license and basic menu. Our culinary onboarding team completes verification and kitchen sanitation inspection within 24 hours.",
  },
  {
    id: "f5",
    question: "Can I place advance bulk catering orders for office lunches or parties?",
    answer: "Yes! Choose the 'Corporate Catering' category in the form below or email corporate@foodhub.com. Orders over ₹1,499 qualify for flat ₹500 discount with promo code PARTY500 and priority temperature-controlled delivery.",
  },
  {
    id: "f6",
    question: "What hygiene and packaging standards do your kitchens follow?",
    answer: "All partner kitchens undergo mandatory 50-point FSSAI inspections. Every food bowl and biryani handi is packed in tamper-evident, 100% spill-proof, biodegradable packaging with hygiene seal stickers.",
  },
];

const TOPICS = [
  { id: "orders", label: "Order & Delivery Help", icon: "🛵" },
  { id: "refunds", label: "Wallet & Refunds", icon: "💰" },
  { id: "partnerships", label: "Restaurant Partnership", icon: "🍳" },
  { id: "corporate", label: "Corporate Catering", icon: "🎉" },
  { id: "feedback", label: "Feedback & Suggestions", icon: "⭐" },
];

const PRIORITIES = [
  { id: "normal", label: "Normal Priority", badge: "Within 24h", color: "blue" },
  { id: "high", label: "High Priority", badge: "Within 2h", color: "gold" },
  { id: "urgent", label: "Urgent (Order in Transit)", badge: "Within 4 Mins", color: "red" },
];

const Contact = () => {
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

  // Form State
  const [topic, setTopic] = useState("orders");
  const [priority, setPriority] = useState("normal");
  const [form, setForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "+91 ",
    orderId: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedTicketId, setCopiedTicketId] = useState(false);
  const [openFaqId, setOpenFaqId] = useState("f1");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCopyTicket = (ticketId) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(ticketId);
    }
    setCopiedTicketId(true);
    showToast(`Ticket reference ${ticketId} copied to clipboard!`);
    setTimeout(() => setCopiedTicketId(false), 2500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast("⚠️ Please fill in all required fields (Name, Email, Message).");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const ticketId = `FHB-${Math.floor(100000 + Math.random() * 900000)}`;
      const newTicket = {
        id: ticketId,
        topic,
        priority,
        ...form,
        createdAt: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        status: "Open • In Review",
      };

      try {
        const prev = JSON.parse(localStorage.getItem("foodhub_support_tickets") || "[]");
        localStorage.setItem("foodhub_support_tickets", JSON.stringify([newTicket, ...prev]));
      } catch (err) {
        console.warn("Could not save ticket locally", err);
      }

      setIsSubmitting(false);
      setSubmittedTicket(newTicket);
      showToast(`🎉 Support ticket #${ticketId} created successfully!`);
    }, 900);
  };

  const handleResetForm = () => {
    setSubmittedTicket(null);
    setForm({
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "+91 ",
      orderId: "",
      subject: "",
      message: "",
    });
  };

  return (
    <div className="contact-page-viewport">
      {/* GLOBAL TOP PILL NAVBAR */}
      <CheckoutNavbar cartCount={cartCount} />

      {/* FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="contact-toast-banner">
          <Sparkles size={16} className="toast-sparkle" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="contact-main-container">
        {/* ========================================================= */}
        {/* HERO SECTION                                              */}
        {/* ========================================================= */}
        <section className="contact-hero-banner">
          <div className="contact-hero-content">
            <div className="contact-hero-badge">
              <Zap size={14} className="bolt-icon" />
              <span>24/7 Dedicated Concierge &amp; Customer Support</span>
            </div>
            <h1 className="contact-hero-title">
              We're Here to Help, Listen &amp; <span className="highlight-gradient">Deliver Excellence</span>
            </h1>
            <p className="contact-hero-description">
              Have a question about an active delivery in transit, restaurant partnerships, corporate catering, or feedback? Our team is on standby and responds in under 4 minutes.
            </p>

            <div className="contact-hero-metrics">
              <div className="metric-chip">
                <Clock size={14} className="text-orange" />
                <span>&lt; 4 Mins Avg Response</span>
              </div>
              <div className="metric-chip">
                <CheckCircle2 size={14} className="text-green" />
                <span>99.4% Issue Resolution</span>
              </div>
              <div className="metric-chip">
                <ShieldCheck size={14} className="text-blue" />
                <span>100% Sealed Food Guarantee</span>
              </div>
              <div className="metric-chip">
                <MapPin size={14} className="text-purple" />
                <span>3 Regional Tech Hubs</span>
              </div>
            </div>
          </div>

          <div className="contact-hero-quick-card">
            <div className="emergency-header">
              <span className="live-dot" />
              <strong>Emergency Hotline</strong>
            </div>
            <p className="emergency-note">Active order delay or delivery issue right now?</p>
            <a href="tel:+917010638522" className="btn-call-emergency">
              <PhoneCall size={16} />
              <span>+91 70106 38522</span>
            </a>
            <a
              href="https://api.whatsapp.com/send?phone=917010638522&text=Hello%20FoodHub%20Support%2C%20I%20have%20an%20urgent%20inquiry%20regarding%20my%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp-emergency"
            >
              <span>Chat on WhatsApp</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4 PRIMARY SUPPORT CHANNELS GRID                           */}
        {/* ========================================================= */}
        <section className="support-channels-section">
          <div className="section-title-wrap">
            <span className="section-label">COMMUNICATION CHANNELS</span>
            <h2>Select How You'd Like to Connect</h2>
            <p>Direct routes tailored to diners, restaurant owners, and corporate coordinators</p>
          </div>

          <div className="support-channels-grid">
            {SUPPORT_CHANNELS.map((channel) => {
              const IconComp = channel.icon;
              return (
                <div key={channel.id} className={`channel-card badge-${channel.badgeColor}`}>
                  <div className="channel-card-top">
                    <div className="channel-icon-circle">
                      <IconComp size={22} />
                    </div>
                    <span className="channel-status-pill">{channel.statusText}</span>
                  </div>

                  <h3 className="channel-title">{channel.title}</h3>
                  <small className="channel-subtitle">{channel.subtitle}</small>
                  <p className="channel-desc">{channel.description}</p>

                  <div className="channel-actions-row">
                    <a
                      href={channel.primaryAction.href}
                      className="btn-channel-primary"
                    >
                      {channel.primaryAction.type === "tel" ? <Phone size={13} /> : <Mail size={13} />}
                      <span>{channel.primaryAction.label}</span>
                    </a>

                    {channel.secondaryAction.type === "link" && (
                      <Link to={channel.secondaryAction.to} className="btn-channel-secondary">
                        <span>{channel.secondaryAction.label}</span>
                        <ArrowRight size={13} />
                      </Link>
                    )}

                    {channel.secondaryAction.type === "whatsapp" && (
                      <a
                        href={channel.secondaryAction.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-channel-secondary whatsapp"
                      >
                        <span>WhatsApp</span>
                        <ExternalLink size={12} />
                      </a>
                    )}

                    {channel.secondaryAction.type === "action" && (
                      <button
                        type="button"
                        className="btn-channel-secondary"
                        onClick={() => {
                          setTopic("corporate");
                          const el = document.getElementById("ticket-form-section");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        <span>Get Quote</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================= */}
        {/* SMART TICKET & INQUIRY FORM                               */}
        {/* ========================================================= */}
        <section className="contact-form-section" id="ticket-form-section">
          <div className="form-card-container">
            <div className="form-header-column">
              <span className="form-tag">OFFICIAL INQUIRY DESK</span>
              <h2>Send Us a Message or Create a Support Ticket</h2>
              <p>
                Fill out the details below. Our concierge team logs your request and will reach out via WhatsApp, phone, or email.
              </p>

              {/* Priority Concierge Trust Indicators */}
              <div className="form-trust-bullets">
                <div className="trust-bullet">
                  <span className="bullet-icon">⚡</span>
                  <div>
                    <strong>Sub-4 Minute Escalation</strong>
                    <small>Urgent order tickets auto-route to the live dispatch desk</small>
                  </div>
                </div>
                <div className="trust-bullet">
                  <span className="bullet-icon">🛡️</span>
                  <div>
                    <strong>Encrypted &amp; Confidential</strong>
                    <small>Your contact information is never shared with third parties</small>
                  </div>
                </div>
                <div className="trust-bullet">
                  <span className="bullet-icon">📜</span>
                  <div>
                    <strong>Full Audit &amp; Ticket Tracking</strong>
                    <small>Receive a verifiable Ticket ID for continuous reference</small>
                  </div>
                </div>
              </div>

              {/* Direct Quick Info Block */}
              <div className="concierge-direct-info">
                <h4>Direct Customer Desk:</h4>
                <div className="direct-item">
                  <Phone size={14} className="text-orange" />
                  <span>+91 70106 38522 (Toll-Free, 24/7)</span>
                </div>
                <div className="direct-item">
                  <Mail size={14} className="text-blue" />
                  <span>support@foodhub.com</span>
                </div>
                <div className="direct-item">
                  <MapPin size={14} className="text-green" />
                  <span>Chennai • Bengaluru • Coimbatore</span>
                </div>
              </div>
            </div>

            {/* FORM RIGHT COLUMN */}
            <div className="form-interactive-column">
              {submittedTicket ? (
                <div className="ticket-success-card">
                  <div className="success-icon-badge">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3>Ticket Registered Successfully!</h3>
                  <p>
                    Thank you, <strong>{submittedTicket.name}</strong>. Your inquiry has been routed to our live concierge desk.
                  </p>

                  <div className="ticket-receipt-box">
                    <div className="receipt-row">
                      <span className="lbl">Ticket Reference:</span>
                      <div className="ticket-id-copy">
                        <code>#{submittedTicket.id}</code>
                        <button
                          type="button"
                          className="btn-copy-ticket"
                          onClick={() => handleCopyTicket(submittedTicket.id)}
                        >
                          {copiedTicketId ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                          <span>{copiedTicketId ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="receipt-row">
                      <span className="lbl">Topic:</span>
                      <strong>
                        {TOPICS.find((t) => t.id === submittedTicket.topic)?.label || submittedTicket.topic}
                      </strong>
                    </div>

                    <div className="receipt-row">
                      <span className="lbl">Priority:</span>
                      <span className={`priority-pill ${submittedTicket.priority}`}>
                        {PRIORITIES.find((p) => p.id === submittedTicket.priority)?.label}
                      </span>
                    </div>

                    <div className="receipt-row">
                      <span className="lbl">Logged Time:</span>
                      <span>{submittedTicket.createdAt}</span>
                    </div>

                    <div className="receipt-row">
                      <span className="lbl">Expected Contact:</span>
                      <strong className="text-green">
                        {submittedTicket.priority === "urgent"
                          ? "Within 4 minutes"
                          : submittedTicket.priority === "high"
                          ? "Within 2 hours"
                          : "Within 24 hours"}
                      </strong>
                    </div>
                  </div>

                  <div className="success-actions-row">
                    <button
                      type="button"
                      className="btn-reset-form"
                      onClick={handleResetForm}
                    >
                      Submit Another Inquiry
                    </button>
                    <button
                      type="button"
                      className="btn-track-order-cta"
                      onClick={() => navigate("/restaurants")}
                    >
                      <span>Explore Restaurants</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <form className="interactive-contact-form" onSubmit={handleSubmit}>
                  {/* STEP 1: TOPIC CHIPS */}
                  <div className="form-group-block">
                    <label className="field-label">What can we help you with today? *</label>
                    <div className="topic-chips-row">
                      {TOPICS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`topic-chip-btn ${topic === t.id ? "active" : ""}`}
                          onClick={() => setTopic(t.id)}
                        >
                          <span className="chip-icon">{t.icon}</span>
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* STEP 2: PRIORITY SELECTOR */}
                  <div className="form-group-block">
                    <label className="field-label">Inquiry Priority Level</label>
                    <div className="priority-chips-row">
                      {PRIORITIES.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`priority-chip-btn ${priority === p.id ? "active" : ""} ${p.color}`}
                          onClick={() => setPriority(p.id)}
                        >
                          <span className="priority-name">{p.label}</span>
                          <span className="priority-badge">{p.badge}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* STEP 3: CONTACT FIELDS (2 COLUMNS) */}
                  <div className="fields-grid-2col">
                    <div className="input-group">
                      <label htmlFor="form-name">Full Name *</label>
                      <input
                        id="form-name"
                        type="text"
                        name="name"
                        placeholder="e.g. Rahul Sharma"
                        value={form.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label htmlFor="form-email">Email Address *</label>
                      <input
                        id="form-email"
                        type="email"
                        name="email"
                        placeholder="rahul@example.com"
                        value={form.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="fields-grid-2col">
                    <div className="input-group">
                      <label htmlFor="form-phone">Phone / WhatsApp Number</label>
                      <input
                        id="form-phone"
                        type="tel"
                        name="phone"
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="input-group">
                      <label htmlFor="form-orderId">Order ID (If Applicable)</label>
                      <input
                        id="form-orderId"
                        type="text"
                        name="orderId"
                        placeholder="e.g. #ORD-7819"
                        value={form.orderId}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="form-subject">Subject / Summary</label>
                    <input
                      id="form-subject"
                      type="text"
                      name="subject"
                      placeholder="Brief headline of your inquiry"
                      value={form.subject}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-group">
                    <div className="label-with-count">
                      <label htmlFor="form-message">Detailed Message *</label>
                      <span className="char-count">{form.message.length}/1000</span>
                    </div>
                    <textarea
                      id="form-message"
                      name="message"
                      rows={4}
                      maxLength={1000}
                      placeholder="Describe your inquiry, order details, or questions in detail..."
                      value={form.message}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-submit-ticket"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="submitting-spinner-wrap">
                        <span className="submit-spinner" />
                        <span>Registering Ticket...</span>
                      </span>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Submit Support Ticket</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* REGIONAL HUBS & PHYSICAL DISPATCH CENTERS                 */}
        {/* ========================================================= */}
        <section className="regional-hubs-section">
          <div className="section-title-wrap">
            <span className="section-label">PHYSICAL FOOTPRINT</span>
            <h2>Regional Headquarters &amp; Operations Hubs</h2>
            <p>Our engineering, logistics, and culinary dispatch centers powering south India</p>
          </div>

          <div className="regional-hubs-grid">
            {REGIONAL_HUBS.map((hub) => (
              <div key={hub.id} className="hub-card">
                <div className="hub-card-header">
                  <div className="hub-city-col">
                    <span className="hub-icon">🏢</span>
                    <div>
                      <h3>{hub.city}</h3>
                      <span className="hub-badge">{hub.badge}</span>
                    </div>
                  </div>
                </div>

                <div className="hub-details-list">
                  <div className="hub-detail-item">
                    <MapPin size={15} className="hub-meta-icon text-orange" />
                    <span>{hub.address}</span>
                  </div>

                  <div className="hub-detail-item">
                    <Clock size={15} className="hub-meta-icon text-green" />
                    <span>{hub.hours}</span>
                  </div>

                  <div className="hub-detail-item">
                    <Phone size={15} className="hub-meta-icon text-blue" />
                    <a href={`tel:${hub.phone}`}>{hub.phone}</a>
                  </div>

                  <div className="hub-detail-item">
                    <Mail size={15} className="hub-meta-icon text-purple" />
                    <a href={`mailto:${hub.email}`}>{hub.email}</a>
                  </div>
                </div>

                <div className="hub-coverage-box">
                  <small>Delivery Zones Covered:</small>
                  <p>{hub.coverage}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* FREQUENTLY ASKED QUESTIONS ACCORDION                      */}
        {/* ========================================================= */}
        <section className="contact-faq-section">
          <div className="section-title-wrap">
            <span className="section-label">COMMON QUESTIONS</span>
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to our most common dining, delivery, and refund inquiries</p>
          </div>

          <div className="faq-accordion-container">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className={`faq-accordion-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="faq-question-btn"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                  >
                    <div className="question-left">
                      <HelpCircle size={17} className="faq-icon" />
                      <span>{faq.question}</span>
                    </div>
                    <ChevronDown size={16} className={`faq-chevron ${isOpen ? "open" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="faq-answer-panel">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================= */}
        {/* BOTTOM CALL TO ACTION STRIP                               */}
        {/* ========================================================= */}
        <section className="contact-bottom-cta">
          <div>
            <h2>Craving Gourmet Handcrafted Food?</h2>
            <p>Order from 150+ verified kitchens in Chennai and enjoy steaming 25-minute dispatch.</p>
          </div>
          <div className="bottom-cta-buttons">
            <button
              type="button"
              className="btn-cta-explore"
              onClick={() => navigate("/restaurants")}
            >
              <span>Explore Restaurants</span>
              <ArrowRight size={16} />
            </button>
            <a
              href="https://api.whatsapp.com/send?phone=917010638522&text=Hello%20FoodHub%20Concierge"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cta-whatsapp"
            >
              <span>WhatsApp Concierge</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Contact;
