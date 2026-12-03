import React from "react";
import { Link } from "react-router-dom";
import { FaHome } from "react-icons/fa";

const CheckoutHeader = () => {
  return (
    <div className="checkout-luxury-header-section">
      <div className="checkout-header-left">
        {/* Breadcrumb Navigation */}
        <nav className="checkout-breadcrumb-row" aria-label="Breadcrumb">
          <Link to="/" className="crumb-link">
            <FaHome className="crumb-home-icon" /> Home
          </Link>
          <span className="crumb-sep">&gt;</span>
          <span className="crumb-active">Checkout</span>
        </nav>

        {/* Primary Page Title & Secure Guarantee */}
        <h1 className="checkout-page-title">Checkout</h1>
        <div className="checkout-title-sub-row">
          <p className="checkout-page-subtitle">Complete your order securely</p>
          <svg className="checkout-title-swoosh" viewBox="0 0 160 16" fill="none">
            <path
              d="M4 10C45 3 115 3 156 10"
              stroke="#FF6500"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Center Cursive Handwritten Headline */}
      <div className="checkout-header-cursive-box">
        <span className="checkout-cursive-text">
          Delicious Food, Just a Click Away... ♡
        </span>
      </div>
    </div>
  );
};

export default CheckoutHeader;
