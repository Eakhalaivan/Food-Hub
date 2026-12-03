import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Tag,
  Zap,
  Percent,
  CreditCard,
  Gift,
  Copy,
  Check,
  Sparkles,
  Award,
  ArrowRight,
  Clock,
  ShieldCheck,
  ChevronDown,
  Info,
  ExternalLink,
} from "lucide-react";
import CheckoutNavbar from "../Placeorder/components/CheckoutNavbar";
import { StoreContext } from "../../context/StoreContext";
import "./OffersPage.css";

const COUPONS_DATA = [
  {
    id: "c1",
    code: "WELCOME50",
    category: "percent",
    title: "50% OFF Up to ₹150",
    subtitle: "New FoodHub Member Special",
    minOrder: 199,
    maxDiscount: 150,
    validUntil: "30 Nov 2026",
    badge: "First Order",
    badgeColor: "orange",
    description: "Enjoy half off on your debut culinary journey with FoodHub. Valid across all 150+ verified kitchens.",
    terms: "Valid once per customer on their first completed food order. Minimum cart value of ₹199.",
  },
  {
    id: "c2",
    code: "FOODHUB100",
    category: "flat",
    title: "Flat ₹100 Instant Discount",
    subtitle: "Gourmet Weekday Delight",
    minOrder: 399,
    maxDiscount: 100,
    validUntil: "28 Nov 2026",
    badge: "Trending",
    badgeColor: "gold",
    description: "Get flat ₹100 off on any lunch or dinner order above ₹399 from any cloud kitchen or restaurant.",
    terms: "Applicable on all food orders exceeding ₹399. Valid twice per week per registered user.",
  },
  {
    id: "c3",
    code: "BIRYANI50",
    category: "percent",
    title: "50% OFF on Dum Biryanis",
    subtitle: "Royal Tandoor & Feast",
    minOrder: 249,
    maxDiscount: 125,
    validUntil: "25 Nov 2026",
    badge: "Chef Special",
    badgeColor: "emerald",
    description: "Feast on fragrant dum biryanis, tandoori platters, and kebabs at an irresistible half-price rate.",
    terms: "Valid on all biryani and tandoori specialty items. Maximum cashback savings capped at ₹125.",
  },
  {
    id: "c4",
    code: "PAYTMUPI",
    category: "bank",
    title: "Flat ₹75 UPI Cashback",
    subtitle: "Paytm & Instant UPI Payment",
    minOrder: 299,
    maxDiscount: 75,
    validUntil: "15 Dec 2026",
    badge: "UPI Exclusive",
    badgeColor: "blue",
    description: "Pay using any UPI app (GPay, PhonePe, Paytm) and get flat ₹75 credited to your FoodHub wallet.",
    terms: "Valid on minimum transaction of ₹299 paid via UPI gateway. Cashback credited within 24 hours.",
  },
  {
    id: "c5",
    code: "B1G1PIZZA",
    category: "bogo",
    title: "BUY 1 GET 1 FREE",
    subtitle: "Woodfired Artisan Pizzas",
    minOrder: 349,
    maxDiscount: 350,
    validUntil: "22 Nov 2026",
    badge: "Double Treat",
    badgeColor: "purple",
    description: "Order any 11-inch sourdough pizza and receive a second chef-selected pizza completely free of cost.",
    terms: "Discount applies to equal or lower-priced pizza in cart. Applicable at Milano and Italian ovens.",
  },
  {
    id: "c6",
    code: "FREEDELIVERY",
    category: "flat",
    title: "100% Free Express Delivery",
    subtitle: "Flash 25-Min Dispatch",
    minOrder: 199,
    maxDiscount: 45,
    validUntil: "31 Dec 2026",
    badge: "Unlimited",
    badgeColor: "green",
    description: "Save on delivery fees. Zero surge pricing, zero packaging surcharge on orders above ₹199.",
    terms: "Valid across all delivery zones up to 10 km. No limit on coupon applications.",
  },
  {
    id: "c7",
    code: "HDFC125",
    category: "bank",
    title: "15% OFF with HDFC Cards",
    subtitle: "HDFC Bank Credit & Debit Cards",
    minOrder: 499,
    maxDiscount: 150,
    validUntil: "10 Dec 2026",
    badge: "Bank Partner",
    badgeColor: "blue",
    description: "Use your HDFC Bank credit or debit card at checkout for an instant 15% discount deduction.",
    terms: "Valid on Friday, Saturday, and Sunday. Once per card per weekend cycle.",
  },
  {
    id: "c8",
    code: "PARTY500",
    category: "flat",
    title: "Flat ₹500 OFF Big Feasts",
    subtitle: "Catering & Group Gatherings",
    minOrder: 1499,
    maxDiscount: 500,
    validUntil: "31 Dec 2026",
    badge: "Mega Saver",
    badgeColor: "orange",
    description: "Host office parties, game nights, or family get-togethers with ₹500 off on large bulk orders.",
    terms: "Minimum cart total of ₹1,499. Includes priority thermal container dispatch.",
  },
];

const OffersPage = () => {
  const navigate = useNavigate();
  const { cartItems } = useContext(StoreContext) || { cartItems: {} };
  const cartCount = Object.values(cartItems || {}).reduce((s, q) => s + Number(q || 0), 0);

  const [activeCategory, setActiveCategory] = useState("all");
  const [copiedCode, setCopiedCode] = useState(null);
  const [appliedCode, setAppliedCode] = useState(() => {
    try {
      const saved = localStorage.getItem("appliedCoupon");
      return saved ? JSON.parse(saved)?.code : null;
    } catch {
      return null;
    }
  });
  const [toastMessage, setToastMessage] = useState(null);
  const [expandedTermsId, setExpandedTermsId] = useState(null);

  const filteredCoupons = COUPONS_DATA.filter((c) => {
    if (activeCategory === "all") return true;
    return c.category === activeCategory;
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const copyToClipboard = (code, e) => {
    e?.stopPropagation();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedCode(code);
    showToast(`Coupon code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const applyCoupon = (coupon, e) => {
    e?.stopPropagation();
    localStorage.setItem("appliedCoupon", JSON.stringify(coupon));
    setAppliedCode(coupon.code);
    showToast(`🎉 "${coupon.code}" activated for your checkout!`);
  };

  return (
    <div className="offers-page-viewport">
      {/* GLOBAL TOP PILL NAVBAR */}
      <CheckoutNavbar cartCount={cartCount} />

      {/* FLOATING TOAST ALERT */}
      {toastMessage && (
        <div className="offers-toast-banner">
          <Sparkles size={16} className="toast-sparkle" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="offers-main-container">
        {/* ========================================================= */}
        {/* HERO DISCOVERY HEADER                                     */}
        {/* ========================================================= */}
        <section className="offers-hero-banner">
          <div className="hero-text-content">
            <div className="hero-badge-tag">
              <Zap size={14} className="bolt-icon" />
              <span>Verified FoodHub Deals &amp; Vouchers</span>
            </div>
            <h1 className="hero-main-title">
              Savor More, Spend Less: <span className="highlight-gradient">Exclusive FoodHub Offers</span>
            </h1>
            <p className="hero-description">
              Apply hand-curated promo codes, unlock bank partner cashbacks, and redeem VIP points. Guaranteed valid on all 150+ gourmet kitchens.
            </p>

            <div className="hero-metrics-ribbon">
              <div className="metric-pill">
                <Percent size={13} className="text-orange" />
                <span>Up to 50% OFF</span>
              </div>
              <div className="metric-pill">
                <CreditCard size={13} className="text-blue" />
                <span>Bank &amp; UPI Cashback</span>
              </div>
              <div className="metric-pill">
                <ShieldCheck size={13} className="text-green" />
                <span>100% Guaranteed Valid</span>
              </div>
            </div>
          </div>

          <div className="hero-voucher-stamp-card">
            <div className="stamp-circle">
              <Gift size={28} />
            </div>
            <div className="stamp-details">
              <strong>VIP Privilege Pass</strong>
              <small>Extra 10% cashback on all orders</small>
            </div>
            <button
              type="button"
              className="btn-stamp-action"
              onClick={() => {
                copyToClipboard("WELCOME50");
              }}
            >
              Use Top Code: WELCOME50
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CATEGORY FILTER TABS                                      */}
        {/* ========================================================= */}
        <section className="offers-filter-bar">
          <div className="filter-tabs-row">
            {[
              { id: "all", label: "All Offers", icon: "🏷️", count: COUPONS_DATA.length },
              { id: "percent", label: "Percentage OFF", icon: "⚡", count: 2 },
              { id: "flat", label: "Flat Discounts", icon: "💰", count: 3 },
              { id: "bank", label: "Bank & UPI Cashback", icon: "💳", count: 2 },
              { id: "bogo", label: "BOGO & Freebies", icon: "🍕", count: 1 },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`offer-tab-btn ${activeCategory === tab.id ? "active" : ""}`}
                onClick={() => setActiveCategory(tab.id)}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span className="tab-label">{tab.label}</span>
                <span className="tab-count">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="filter-summary-row">
            <span>
              Showing <strong>{filteredCoupons.length}</strong> verified offers ready to apply
            </span>
            {appliedCode && (
              <span className="active-applied-badge">
                ✓ Currently Active: <strong>{appliedCode}</strong>
              </span>
            )}
          </div>
        </section>

        {/* ========================================================= */}
        {/* COUPON TICKETS GRID                                       */}
        {/* ========================================================= */}
        <section className="coupons-ticket-grid">
          {filteredCoupons.map((coupon) => {
            const isCopied = copiedCode === coupon.code;
            const isApplied = appliedCode === coupon.code;
            const isTermsExpanded = expandedTermsId === coupon.id;

            return (
              <div key={coupon.id} className={`coupon-ticket-card badge-${coupon.badgeColor}`}>
                {/* TICKET LEFT STUB: DISCOUNT CALLOUT */}
                <div className="ticket-stub-col">
                  <div className="stub-badge-label">{coupon.badge}</div>
                  <div className="stub-discount-title">{coupon.title}</div>
                  <div className="stub-expiry">
                    <Clock size={11} />
                    <span>{coupon.validUntil}</span>
                  </div>
                </div>

                {/* PERFORATED NOTCHES */}
                <div className="ticket-perforation-divider">
                  <div className="notch top" />
                  <div className="notch-line" />
                  <div className="notch bottom" />
                </div>

                {/* TICKET RIGHT BODY: DETAILS & ACTIONS */}
                <div className="ticket-body-col">
                  <div className="body-header-row">
                    <div>
                      <h3 className="coupon-subtitle">{coupon.subtitle}</h3>
                      <p className="coupon-description">{coupon.description}</p>
                    </div>
                  </div>

                  <div className="coupon-code-interaction-box">
                    <div className="code-pill">
                      <Tag size={13} className="tag-icon" />
                      <code>{coupon.code}</code>
                      <button
                        type="button"
                        className="btn-copy-code"
                        onClick={(e) => copyToClipboard(coupon.code, e)}
                        title="Copy promo code"
                      >
                        {isCopied ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                        <span>{isCopied ? "Copied" : "Copy"}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className={`btn-apply-coupon ${isApplied ? "applied" : ""}`}
                      onClick={(e) => applyCoupon(coupon, e)}
                    >
                      {isApplied ? (
                        <>
                          <Check size={14} /> <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <span>Apply</span> <ArrowRight size={13} />
                        </>
                      )}
                    </button>
                  </div>

                  <div className="ticket-footer-row">
                    <span className="min-order-note">
                      Min order: <strong>₹{coupon.minOrder}</strong>
                    </span>

                    <button
                      type="button"
                      className="btn-toggle-terms"
                      onClick={() => setExpandedTermsId(isTermsExpanded ? null : coupon.id)}
                    >
                      <Info size={12} />
                      <span>{isTermsExpanded ? "Hide T&C" : "View T&C"}</span>
                      <ChevronDown size={11} className={`chevron-terms ${isTermsExpanded ? "open" : ""}`} />
                    </button>
                  </div>

                  {/* EXPANDABLE TERMS ACCORDION */}
                  {isTermsExpanded && (
                    <div className="ticket-terms-accordion">
                      <p>{coupon.terms}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* ========================================================= */}
        {/* VIP LOYALTY & REFERRAL SECTION                            */}
        {/* ========================================================= */}
        <section className="offers-vip-referral-grid">
          {/* VIP POINTS CARD */}
          <div className="vip-points-luxury-card">
            <div className="vip-card-header">
              <span className="vip-crown">👑</span>
              <div>
                <h3>FoodHub VIP Club</h3>
                <small>Tier 1 Platinum Member</small>
              </div>
            </div>
            <div className="vip-balance-row">
              <div className="points-number">350</div>
              <div className="points-meta">
                <strong>Reward Points</strong>
                <span>Worth ₹35.00 in cashback</span>
              </div>
            </div>
            <p className="vip-explainer">
              Earn 5 points for every ₹100 spent. Convert points into instant bill discounts at checkout.
            </p>
            <button
              type="button"
              className="btn-redeem-vip"
              onClick={() => showToast("🎁 ₹35 cashback token activated for your next order!")}
            >
              <span>Redeem 350 pts for ₹35 Discount</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* REFERRAL REWARDS CARD */}
          <div className="referral-rewards-card">
            <div className="referral-header">
              <div className="referral-icon-circle">🎁</div>
              <div>
                <h3>Invite Friends, Eat Together</h3>
                <p>Share your code and both of you get <strong>₹100 OFF</strong> on orders above ₹299!</p>
              </div>
            </div>

            <div className="referral-share-box">
              <div className="share-code-pill">
                <code>FOODHUB50</code>
                <button
                  type="button"
                  onClick={() => copyToClipboard("FOODHUB50")}
                  className="btn-copy-ref"
                >
                  <Copy size={13} /> Copy Code
                </button>
              </div>

              <div className="share-buttons-row">
                <button
                  type="button"
                  className="btn-share-social whatsapp"
                  onClick={() => {
                    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(
                      "Hey! Use my FoodHub invite code FOODHUB50 to get flat ₹100 OFF on your first food order: http://localhost:5173"
                    )}`;
                    window.open(url, "_blank");
                  }}
                >
                  💬 Share on WhatsApp
                </button>
                <button
                  type="button"
                  className="btn-share-social generic"
                  onClick={() => copyToClipboard("http://localhost:5173/?ref=FOODHUB50")}
                >
                  🔗 Copy Invite Link
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* PARTNER BANK OFFERS STRIP                                 */}
        {/* ========================================================= */}
        <section className="bank-partners-section">
          <div className="bank-partners-header">
            <h3>Banking &amp; Digital Wallet Partners</h3>
            <p>Save more when paying with these trusted institutions</p>
          </div>

          <div className="bank-cards-grid">
            <div className="bank-card-item">
              <div className="bank-logo hdfc">HDFC BANK</div>
              <strong>15% Instant Savings</strong>
              <small>On HDFC Credit Cards • Code HDFC125</small>
            </div>
            <div className="bank-card-item">
              <div className="bank-logo icici">ICICI Bank</div>
              <strong>Flat ₹100 OFF</strong>
              <small>On Netbanking orders above ₹499</small>
            </div>
            <div className="bank-card-item">
              <div className="bank-logo paytm">Paytm UPI</div>
              <strong>Flat ₹75 Cashback</strong>
              <small>Direct wallet refund • Code PAYTMUPI</small>
            </div>
            <div className="bank-card-item">
              <div className="bank-logo cred">CRED pay</div>
              <strong>Up to ₹120 Cashback</strong>
              <small>On CRED UPI transactions</small>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* BOTTOM CALL TO ACTION                                     */}
        {/* ========================================================= */}
        <section className="offers-bottom-cta">
          <div>
            <h2>Ready to Order with Your Discount?</h2>
            <p>Pick from 150+ gourmet destinations in Chennai and enjoy 25-minute delivery.</p>
          </div>
          <button
            type="button"
            className="btn-explore-restaurants"
            onClick={() => navigate("/restaurants")}
          >
            <span>Browse Restaurants &amp; Order Now</span>
            <ArrowRight size={16} />
          </button>
        </section>
      </main>
    </div>
  );
};

export default OffersPage;
