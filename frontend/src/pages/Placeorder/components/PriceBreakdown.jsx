import React from "react";

const PriceBreakdown = ({
  itemTotal = 0,
  deliveryFee = 40,
  platformFee = 10,
  discount = 25,
  couponCode = "WELCOME10",
  finalTotal = 0,
}) => {
  return (
    <div className="luxury-price-breakdown-section">
      {/* Item Total */}
      <div className="breakdown-row">
        <span>Item Total</span>
        <span className="breakdown-value">₹{itemTotal.toFixed(2)}</span>
      </div>

      {/* Delivery Fee */}
      <div className="breakdown-row">
        <span>
          Delivery Fee{" "}
          <span
            className="info-circle"
            title="Standard express delivery fee calculated by distance"
          >
            ⓘ
          </span>
        </span>
        <span className="breakdown-value">
          {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
        </span>
      </div>

      {/* Platform Fee */}
      <div className="breakdown-row">
        <span>
          Platform Fee{" "}
          <span className="info-circle" title="Continuous platform & security maintenance fee">
            ⓘ
          </span>
        </span>
        <span className="breakdown-value">₹{platformFee.toFixed(2)}</span>
      </div>

      {/* Discount Row */}
      {discount > 0 && (
        <div className="breakdown-row discount-row">
          <span>Discount ({couponCode})</span>
          <span className="discount-value">- ₹{discount.toFixed(2)}</span>
        </div>
      )}

      {/* Divider */}
      <div className="summary-total-divider" />

      {/* Final Total Amount */}
      <div className="breakdown-total-row">
        <span className="total-label">Total Amount</span>
        <span className="total-price-value">₹{finalTotal.toFixed(2)}</span>
      </div>
    </div>
  );
};

export default PriceBreakdown;
