import React from "react";
import { useNavigate } from "react-router-dom";
import "./About.css";

const About = () => {
  const navigate = useNavigate();

  return (
    <section className="about-upgraded-section" id="about">
      <div className="about-upgraded-container">
        {/* TOP ROW: STORY & HIGH-RES VISUAL */}
        <div className="about-upgraded-hero-grid">
          <div className="about-upgraded-visual-wrap">
            <div className="about-visual-card">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
                alt="FoodHub Fresh Kitchen"
                className="about-visual-image"
              />
              <div className="about-floating-pill-badge top-right">
                <span className="fl-badge-icon">🔥</span>
                <div>
                  <strong>68°C Hot Guarantee</strong>
                  <small>Thermal-Lock™ Packaging</small>
                </div>
              </div>
              <div className="about-floating-pill-badge bottom-left">
                <span className="fl-badge-icon">🌿</span>
                <div>
                  <strong>100% Organic Sourcing</strong>
                  <small>Zero Preservatives</small>
                </div>
              </div>
            </div>
          </div>

          <div className="about-upgraded-text-wrap">
            <div className="about-eyebrow-tag">
              <span>👑 ABOUT FOODHUB ENTERPRISE</span>
            </div>

            <h2 className="about-main-title">
              Crafting Culinary Joy, Handcrafted &amp; Delivered
              <br />
              <span className="accent-highlight">Hot to Your Door.</span>
            </h2>

            <p className="about-lead-copy">
              FoodHub was born from a simple belief: Great food cooked with love should never arrive
              lukewarm, soggy, or compromised. We connect food lovers with verified master chefs,
              FSSAI-certified cloud kitchens, and gourmet establishments.
            </p>

            <div className="about-core-metrics-row">
              <div className="metric-box">
                <strong>500K+</strong>
                <span>Meals Delivered</span>
              </div>
              <div className="metric-box">
                <strong>22 Mins</strong>
                <span>Avg. Speed</span>
              </div>
              <div className="metric-box">
                <strong>4.9 ★</strong>
                <span>From 180k+ Foodies</span>
              </div>
            </div>

            <div className="about-action-buttons">
              <button
                type="button"
                className="btn-about-explore"
                onClick={() => navigate("/about")}
              >
                <span>Read Full Story &amp; Mission</span>
                <span>→</span>
              </button>
              <button
                type="button"
                className="btn-about-menu"
                onClick={() => {
                  const el = document.getElementById("explore-menu") || document.getElementById("feedme-content-start");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                  else navigate("/");
                }}
              >
                <span>Order Now</span>
                <span>🍽️</span>
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: 3 KEY GUARANTEES */}
        <div className="about-guarantees-strip">
          <div className="guarantee-item">
            <span className="guarantee-icon">🛡️</span>
            <div>
              <strong>50-Point Hygiene Check</strong>
              <p>Strict FSSAI compliance, hairnets, masks, and sanitization logs.</p>
            </div>
          </div>

          <div className="guarantee-divider" />

          <div className="guarantee-item">
            <span className="guarantee-icon">⚡</span>
            <div>
              <strong>Instant Real-Time Sync</strong>
              <p>Live WebSockets connect customer, kitchen, and rider in sub-seconds.</p>
            </div>
          </div>

          <div className="guarantee-divider" />

          <div className="guarantee-item">
            <span className="guarantee-icon">🛵</span>
            <div>
              <strong>Eco-Friendly EV Fleet</strong>
              <p>Green electric deliveries, zero carbon footprint, fair rider pay.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
