import React from "react";

const TRUST_ITEMS = [
  {
    icon: "🛡️",
    title: "Secure Payment",
    subtitle: "100% Safe & Secure",
  },
  {
    icon: "🛵",
    title: "Fast Delivery",
    subtitle: "30 mins or less",
  },
  {
    icon: "🎧",
    title: "24/7 Support",
    subtitle: "Always here for you",
  },
  {
    icon: "⭐",
    title: "Top Rated",
    subtitle: "Customer satisfaction",
  },
];

const CheckoutTrustBar = () => {
  return (
    <div className="checkout-luxury-trust-bar">
      {TRUST_ITEMS.map((item, idx) => (
        <div key={idx} className="trust-bar-item">
          <span className="trust-bar-icon">{item.icon}</span>
          <div className="trust-bar-text">
            <strong>{item.title}</strong>
            <small>{item.subtitle}</small>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CheckoutTrustBar;
