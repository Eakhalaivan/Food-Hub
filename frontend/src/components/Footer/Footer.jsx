import React from "react";
import { useNavigate } from "react-router-dom";
import "./Footer.css";
import { assets } from "../../assets/assets/frontend_assets/assets";

const Footer = () => {
  const navigate = useNavigate();
  return (
    <div className="footer" id="footer">
      <div className="footer-content">

        <div className="footer-content-left">
          <div className="footer-logo-text" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
            🍔 Food<span>Hub</span>
          </div>

          <p>
            FoodHub delivers fresh and delicious meals to your doorstep with fast delivery,
            great quality, and affordable prices. Enjoy your favorite food anytime,
            anywhere
          </p>

          <div className="footer-social-icons">
            <img src={assets.facebook_icon} alt="facebook" onError={() => console.log("Facebook image failed")} />

            <img src={assets.twitter_icon} alt="twitter" />
            <img src={assets.linkedin_icon} alt="linkedin" />
          </div>
        </div>

        <div className="footer-content-center">
          <h2>COMPANY</h2>
          <ul>
            <li onClick={() => navigate("/")} style={{ cursor: "pointer" }}>Home</li>
            <li onClick={() => navigate("/about")} style={{ cursor: "pointer" }}>About us</li>
            <li onClick={() => navigate("/restaurants")} style={{ cursor: "pointer" }}>Restaurants</li>
            <li onClick={() => navigate("/offers")} style={{ cursor: "pointer" }}>Offers &amp; Deals</li>
            <li onClick={() => navigate("/contact")} style={{ cursor: "pointer" }}>Contact &amp; Support</li>
          </ul>
        </div>

        <div className="footer-content-right">
          <h2>GET IN TOUCH</h2>
          <ul>
            <li onClick={() => navigate("/contact")} style={{ cursor: "pointer" }}>📞 +91 70106 38522</li>
            <li onClick={() => navigate("/contact")} style={{ cursor: "pointer" }}>✉️ support@foodhub.com</li>
            <li onClick={() => navigate("/contact")} style={{ cursor: "pointer" }}>💬 24/7 Live Concierge</li>
          </ul>
        </div>

      </div>

      <hr />

      <p className="footer-copyright">
        Copyright © 2026 FoodHub.com - All Rights Reserved.
      </p>
    </div>
  );
};

export default Footer;