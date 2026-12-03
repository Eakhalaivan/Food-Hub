import React from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import "./AboutPage.css";

const MILESTONES = [
  {
    year: "2024",
    title: "The Seed in Indiranagar",
    desc: "Started with 12 passionate cloud kitchen partners and a simple conviction: Great food must arrive steaming hot, exactly as the chef created it.",
    tag: "Genesis",
    icon: "🌱",
  },
  {
    year: "2025",
    title: "Thermal-Lock™ Packaging",
    desc: "Invented patented thermal hotbags preserving dish temperature at 68°C+ for up to 45 minutes, expanding to 450+ verified kitchens.",
    tag: "Innovation",
    icon: "🔥",
  },
  {
    year: "2026",
    title: "Enterprise Multi-Portal Ecosystem",
    desc: "Launched real-time Socket.IO live order tracking, EV-only green delivery fleets, and surpassed 500,000 happy handcrafted orders.",
    tag: "Scale & Impact",
    icon: "🚀",
  },
];

const PILLARS = [
  {
    icon: "🛡️",
    badge: "Hygiene First",
    title: "50-Point Kitchen Audits",
    desc: "Every culinary partner passes mandatory FSSAI hygiene audits, stainless steel prep checks, and daily temperature logging before receiving a single order.",
  },
  {
    icon: "⚡",
    badge: "Speed & Freshness",
    title: "22-Minute Precision Dispatch",
    desc: "Our hyper-local dispatch algorithm syncs the kitchen finish time with nearby delivery partners so your handi arrives steaming within 22 minutes.",
  },
  {
    icon: "🌾",
    badge: "Pure Sourcing",
    title: "Farm-to-Fork Ingredients",
    desc: "Zero artificial food colorants, cold-pressed oils, and non-GMO basmati rice sourced directly from certified organic farmer collectives.",
  },
  {
    icon: "🛵",
    badge: "Eco & Human Care",
    title: "EV Fleet & Fair Rider Payouts",
    desc: "92% of our delivery fleet operates on clean electric vehicles. Our delivery partners receive daily instant payouts, fair wages, and health insurance.",
  },
];

const LEADERSHIP = [
  {
    name: "Chef Rajeshwar Rao",
    role: "Head of Culinary Excellence",
    exp: "20+ Years Experience • Dum Pukht Specialist",
    avatar: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80",
    quote: "Authentic cooking cannot be rushed in the pan, but must be rushed on the road to the diner.",
  },
  {
    name: "Dr. Ananya Sengupta",
    role: "Chief Food Safety & Nutrition Officer",
    exp: "Ex-CFTRI • Nutrition Scientist",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    quote: "We test our packaging materials continuously to ensure zero plastic leach and 100% compostability.",
  },
  {
    name: "Vikramaditya Hegde",
    role: "VP of Engineering & Logistics",
    exp: "Ex-Google Distributed Systems",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    quote: "Real-time WebSockets and sub-second dispatch make sure riders never wait at kitchens and food never sits on counters.",
  },
  {
    name: "Pooja Varma",
    role: "Director of Partner Community",
    exp: "12+ Years Restaurant Operations",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    quote: "When restaurant partners thrive with transparent margins, customers get richer portions and better food.",
  },
];

const PRESS_QUOTES = [
  {
    outlet: "Bangalore Food Chronicle",
    quote: "FoodHub has raised the bar for online food delivery by turning everyday takeout into an authentic restaurant experience.",
    year: "2026 Editor's Choice",
  },
  {
    outlet: "Tech & Consumer Daily",
    quote: "Their sub-25 minute thermal-lock packaging is a game-changer for handi biryanis and gourmet thin-crust pizzas.",
    year: "Best FoodTech Platform",
  },
  {
    outlet: "Sustainable Living Review",
    quote: "A rare food platform that balances rapid delivery with zero-emission EV fleets and compostable packaging.",
    year: "Green Innovation Award",
  },
];

const AboutPage = () => {
  const navigate = useNavigate();
  const { cartItems } = useContext(StoreContext);
  const totalCartCount = Object.values(cartItems || {}).reduce(
    (acc, q) => acc + Number(q || 0),
    0
  );

  return (
    <div className="about-page-root">
      {/* ======================================================== */}
      {/* TOP FLOATING NAVIGATION BAR */}
      {/* ======================================================== */}
      <header className="about-nav-bar">
        <div className="about-nav-container">
          <button
            type="button"
            className="about-nav-back-btn"
            onClick={() => navigate("/")}
            title="Return to FoodHub Home"
          >
            <span className="arrow-icon">←</span>
            <span>Back to Menu</span>
          </button>

          <div className="about-nav-brand" onClick={() => navigate("/")}>
            <span className="brand-hat-icon">
              <svg viewBox="0 0 40 40" className="svg-chef-hat-icon">
                <path
                  d="M12 18C10 18 8 20 8 22C8 24.2 9.8 26 12 26V28C12 30 14 31 16 31H24C26 31 28 30 28 28V26C30.2 26 32 24.2 32 22C32 20 30 18 28 18C28 15 25 12 20 12C15 12 12 15 12 18Z"
                  stroke="#ff5e00"
                  strokeWidth="2.5"
                  fill="#fff5eb"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M14 26H26" stroke="#ff5e00" strokeWidth="2" strokeLinecap="round" />
                <path d="M16 31V34M24 31V34" stroke="#ff5e00" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="about-brand-text">
              Food<span className="accent-hub">Hub</span>
            </span>
          </div>

          <div className="about-nav-actions">
            <button
              type="button"
              className="about-nav-cta-btn"
              onClick={() => navigate("/")}
            >
              <span>Explore Dishes</span>
              <span>→</span>
            </button>
            <button
              type="button"
              className="about-nav-cart-btn"
              onClick={() => navigate("/cart")}
              title="View Cart"
            >
              <span>🛒</span>
              {totalCartCount > 0 && <span className="cart-badge-dot">{totalCartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* HERO SECTION */}
      {/* ======================================================== */}
      <section className="about-hero-section">
        <div className="about-hero-glow-bg" />
        <div className="about-hero-container">
          <div className="about-hero-pill-badge">
            <span className="sparkle-icon">✨</span>
            <span>Our Story • Passion • Culinary Mission</span>
          </div>

          <h1 className="about-hero-headline">
            Crafting Culinary Joy, Handcrafted &amp; Delivered
            <br />
            <span className="accent-script-text">Steaming Hot in Minutes.</span>
          </h1>

          <p className="about-hero-description">
            FoodHub was born from a fundamental frustration: great food cooked with love should never
            arrive lukewarm, soggy, or lost in transit. We built a next-generation food platform connecting
            discerning foodies with top-tier cloud kitchens, master chefs, and five-star establishments.
          </p>

          {/* LIVE KPI METRICS RIBBON */}
          <div className="about-kpi-ribbon">
            <div className="kpi-card">
              <div className="kpi-icon-wrap">🍛</div>
              <div className="kpi-data">
                <strong className="kpi-number">500,000+</strong>
                <span className="kpi-label">Meals Delivered Hot</span>
              </div>
            </div>

            <div className="kpi-divider" />

            <div className="kpi-card">
              <div className="kpi-icon-wrap">⚡</div>
              <div className="kpi-data">
                <strong className="kpi-number">22 Mins</strong>
                <span className="kpi-label">Average Delivery Time</span>
              </div>
            </div>

            <div className="kpi-divider" />

            <div className="kpi-card">
              <div className="kpi-icon-wrap">🛡️</div>
              <div className="kpi-data">
                <strong className="kpi-number">1,250+</strong>
                <span className="kpi-label">FSSAI Certified Outlets</span>
              </div>
            </div>

            <div className="kpi-divider" />

            <div className="kpi-card">
              <div className="kpi-icon-wrap">⭐</div>
              <div className="kpi-data">
                <strong className="kpi-number">4.9 / 5</strong>
                <span className="kpi-label">From 180k+ Reviews</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 2: THE FOODHUB PROMISE & STORY */}
      {/* ======================================================== */}
      <section className="about-story-section">
        <div className="about-section-container">
          <div className="story-split-grid">
            <div className="story-text-col">
              <span className="section-eyebrow">THE FOODHUB ORIGIN</span>
              <h2>We Believe Every Meal Should Feel Like a Celebration.</h2>
              <p>
                In 2024, our founders gathered in a small kitchen in Indiranagar, Bengaluru. We asked a
                simple question: <em>Why does restaurant-quality food lose its magic the moment it leaves
                the kitchen door?</em>
              </p>
              <p>
                The answer was clear: standard delivery services treat food like freight parcels. FoodHub
                was designed from the kitchen up: custom thermal packaging that keeps clay-pot handi biryanis
                steaming at 68°C, crisp sourdough pizzas that stay crunchy, and real-time Socket.IO dispatch
                that pairs riders precisely when the chef plates the dish.
              </p>

              <div className="story-quote-card">
                <span className="quote-mark">“</span>
                <p>
                  We don't deliver groceries or packages. We deliver culinary experiences that bring
                  families, colleagues, and friends together.
                </p>
                <strong>— FoodHub Culinary Collective</strong>
              </div>
            </div>

            <div className="story-visual-col">
              <div className="visual-image-card main-visual">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
                  alt="FoodHub Kitchen Experience"
                  className="story-main-img"
                />
                <div className="visual-float-badge badge-top-right">
                  <span className="badge-fl-icon">🔥</span>
                  <div>
                    <strong>68°C Guaranteed</strong>
                    <small>Thermal-Lock™ Seal</small>
                  </div>
                </div>
                <div className="visual-float-badge badge-bottom-left">
                  <span className="badge-fl-icon">🌱</span>
                  <div>
                    <strong>100% Compostable</strong>
                    <small>Plastic-Free Packaging</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 3: THE 4 PILLARS OF EXCELLENCE */}
      {/* ======================================================== */}
      <section className="about-pillars-section">
        <div className="about-section-container">
          <div className="section-center-head">
            <span className="section-eyebrow">OUR CORE VALUES</span>
            <h2>Built on Uncompromising Quality &amp; Precision</h2>
            <p>Every single dish that travels through our platform adheres to our Four Core Pillars.</p>
          </div>

          <div className="pillars-grid">
            {PILLARS.map((p, idx) => (
              <div className="pillar-card" key={idx}>
                <div className="pillar-head">
                  <div className="pillar-icon-box">{p.icon}</div>
                  <span className="pillar-badge">{p.badge}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 4: INTERACTIVE JOURNEY / TIMELINE */}
      {/* ======================================================== */}
      <section className="about-timeline-section">
        <div className="about-section-container">
          <div className="section-center-head">
            <span className="section-eyebrow">HOW WE GREW</span>
            <h2>Milestones Along Our Journey</h2>
            <p>From a single neighborhood kitchen hub to an enterprise culinary ecosystem.</p>
          </div>

          <div className="timeline-cards-row">
            {MILESTONES.map((m, idx) => (
              <div className="timeline-node-card" key={idx}>
                <div className="timeline-badge-row">
                  <span className="timeline-year">{m.year}</span>
                  <span className="timeline-tag">{m.tag}</span>
                </div>
                <div className="timeline-icon-bubble">{m.icon}</div>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 5: CULINARY LEADERSHIP COUNCIL */}
      {/* ======================================================== */}
      <section className="about-team-section">
        <div className="about-section-container">
          <div className="section-center-head">
            <span className="section-eyebrow">THE CULINARY COUNCIL</span>
            <h2>Guided by Master Chefs &amp; Tech Visionaries</h2>
            <p>Passionate craftsmen committed to food safety, taste authenticity, and seamless delivery.</p>
          </div>

          <div className="team-cards-grid">
            {LEADERSHIP.map((lead, idx) => (
              <div className="team-leader-card" key={idx}>
                <div className="leader-photo-wrap">
                  <img src={lead.avatar} alt={lead.name} className="leader-avatar-img" />
                </div>
                <div className="leader-info">
                  <h3>{lead.name}</h3>
                  <strong className="leader-role">{lead.role}</strong>
                  <span className="leader-exp">{lead.exp}</span>
                  <p className="leader-quote">“{lead.quote}”</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 6: PRESS & CRITIC RECOGNITION */}
      {/* ======================================================== */}
      <section className="about-press-section">
        <div className="about-section-container">
          <div className="section-center-head">
            <span className="section-eyebrow">INDUSTRY ACCLAIM</span>
            <h2>What Critics Say About FoodHub</h2>
          </div>

          <div className="press-cards-grid">
            {PRESS_QUOTES.map((pq, idx) => (
              <div className="press-card" key={idx}>
                <span className="press-tag">{pq.year}</span>
                <p className="press-quote">“{pq.quote}”</p>
                <strong className="press-outlet">— {pq.outlet}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION 7: CALL TO ACTION BANNER */}
      {/* ======================================================== */}
      <section className="about-cta-section">
        <div className="about-cta-box">
          <div className="cta-left">
            <span className="cta-sparkle">🚀 Savor The Difference</span>
            <h2>Hungry for Something Extraordinary?</h2>
            <p>
              Order right now and get flat 50% OFF up to ₹120 on your first meal with code{" "}
              <strong>WELCOME50</strong>.
            </p>
          </div>
          <div className="cta-buttons-row">
            <button
              type="button"
              className="btn-cta-order-now"
              onClick={() => navigate("/")}
            >
              <span>Explore Today's Menu</span>
              <span>→</span>
            </button>
            <button
              type="button"
              className="btn-cta-partner"
              onClick={() => navigate("/restaurant")}
            >
              <span>Join as Partner Kitchen</span>
              <span>↗</span>
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* MINIMAL BRAND FOOTER */}
      {/* ======================================================== */}
      <footer className="about-footer-simple">
        <div className="footer-simple-content">
          <p>© 2026 FoodHub Platform Technologies Pvt. Ltd. All Rights Reserved.</p>
          <div className="footer-links-row">
            <span onClick={() => navigate("/")}>Home</span>
            <span onClick={() => navigate("/restaurants")}>Restaurants</span>
            <span onClick={() => navigate("/cart")}>Cart</span>
            <span onClick={() => navigate("/tracking")}>Live Tracking</span>
            <span onClick={() => navigate("/admin")}>Admin Hub</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;
