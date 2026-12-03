import React from "react";
import { FaShoppingBag, FaCrown, FaStar, FaClock, FaLock } from "react-icons/fa";
import OrderItem from "./OrderItem";
import PriceBreakdown from "./PriceBreakdown";

const OrderSummary = ({
  items = [],
  onIncreaseQty,
  onDecreaseQty,
  itemTotal,
  deliveryFee,
  platformFee,
  discount,
  finalTotal,
  onProceedToPay,
  loading = false,
}) => {
  return (
    <div className="checkout-summary-column">
      {/* Top Decorative Biryani Dish nestled gracefully above the Order Summary card */}
      <div className="checkout-top-dish-nest">
        <img
          src="/checkout-biryani-clean-trans.png"
          alt="Steaming Chicken Biryani"
          className="checkout-top-dish-img"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/food_13.png";
          }}
        />
      </div>

      <div className="exact-order-summary-card">
        {/* Deep Emerald Green Header Banner */}
        <div className="summary-card-header">
          <div className="summary-title-group">
            <div className="summary-bag-icon-bubble">
              <FaShoppingBag className="header-bag-icon" />
            </div>
            <div>
              <h3 className="summary-header-title">Order Summary</h3>
              <p className="summary-header-subtitle">Review your order details</p>
            </div>
          </div>

          {/* Fast Delivery Golden Crown Badge */}
          <div className="summary-crown-badge">
            <FaCrown className="crown-icon-gold" />
            <div className="crown-badge-text">
              <strong>Fast Delivery</strong>
              <small>30 mins</small>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="summary-card-body">
          {/* Restaurant Details Row */}
          <div className="summary-restaurant-row">
            <div className="summary-restaurant-info">
              <div className="rest-avatar-badge">
                <span className="badge-hat-icon">👨‍🍳</span>
                <span className="badge-title-text">
                  Biryani<br />House
                </span>
              </div>
              <div className="rest-text-block">
                <strong className="rest-name">Biryani House</strong>
                <div className="rest-rating-row">
                  <FaStar className="star-rating-icon" />
                  <span>4.6 (12k+ reviews)</span>
                </div>
              </div>
            </div>
            <div className="rest-delivery-time">
              <FaClock className="clock-icon" />
              <span>30 mins</span>
            </div>
          </div>

          {/* Food Items List */}
          <div className="summary-items-list">
            {items.map((item) => (
              <OrderItem
                key={item.id}
                item={item}
                onIncrease={onIncreaseQty}
                onDecrease={onDecreaseQty}
              />
            ))}
          </div>

          {/* Pricing Breakdown */}
          <PriceBreakdown
            itemTotal={itemTotal}
            deliveryFee={deliveryFee}
            platformFee={platformFee}
            discount={discount}
            couponCode="WELCOME10"
            finalTotal={finalTotal}
          />

          {/* Primary Action Button */}
          <button
            type="button"
            className="btn-proceed-to-pay"
            onClick={onProceedToPay}
            disabled={loading}
          >
            <FaLock className="lock-icon" />
            <span>{loading ? "Processing..." : "Proceed to Pay →"}</span>
          </button>

          {/* Delicate Golden Curved Flourish Underneath */}
          <div className="checkout-btn-flourish-wrap">
            <svg className="checkout-btn-flourish" viewBox="0 0 140 16" fill="none">
              <path
                d="M6 10C40 2 100 2 134 10"
                stroke="#FF6500"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
