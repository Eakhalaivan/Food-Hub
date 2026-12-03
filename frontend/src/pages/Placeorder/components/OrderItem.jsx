import React from "react";

const OrderItem = ({ item, onIncrease, onDecrease }) => {
  return (
    <div className="luxury-summary-item-row">
      {/* Food Thumbnail */}
      <img
        src={item.image || "/food_13.png"}
        alt={item.name}
        className="summary-item-thumb"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/food_13.png";
        }}
      />

      {/* Item Details */}
      <div className="summary-item-details">
        <strong className="item-name">{item.name}</strong>
        <span className="item-variant">
          {item.variant || item.category || "Standard"}
        </span>
      </div>

      {/* Quantity Pill Controls */}
      <div className="summary-qty-pill">
        <button
          type="button"
          className="qty-btn"
          onClick={() => onDecrease(item)}
          aria-label={`Decrease ${item.name} quantity`}
        >
          -
        </button>
        <span className="qty-number">{item.quantity}</span>
        <button
          type="button"
          className="qty-btn"
          onClick={() => onIncrease(item)}
          aria-label={`Increase ${item.name} quantity`}
        >
          +
        </button>
      </div>

      {/* Item Total Price */}
      <span className="summary-item-price">
        ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
      </span>
    </div>
  );
};

export default OrderItem;
