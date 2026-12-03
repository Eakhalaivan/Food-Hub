import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Cart.css";
import { StoreContext } from "../../context/StoreContext";

const AVAILABLE_COUPONS = [
  {
    code: "WELCOME50",
    discountPct: 0.5,
    maxDiscount: 150,
    minOrder: 199,
    description: "50% OFF up to ₹150 on your first order",
    badge: "50% OFF",
  },
  {
    code: "FOODHUB100",
    flatDiscount: 100,
    minOrder: 399,
    description: "Flat ₹100 Instant Discount on orders > ₹399",
    badge: "Flat ₹100",
  },
  {
    code: "BIRYANI50",
    discountPct: 0.5,
    maxDiscount: 125,
    minOrder: 249,
    description: "50% OFF on Dum Biryanis & Tandoor",
    badge: "Biryani Special",
  },
  {
    code: "PAYTMUPI",
    flatDiscount: 75,
    minOrder: 299,
    description: "Flat ₹75 UPI Cashback on orders > ₹299",
    badge: "UPI ₹75",
  },
  {
    code: "B1G1PIZZA",
    flatDiscount: 175,
    minOrder: 349,
    description: "BUY 1 GET 1 Pizza Special (₹175 OFF)",
    badge: "BOGO",
  },
  {
    code: "FREEDELIVERY",
    isFreeDelivery: true,
    minOrder: 199,
    description: "100% Free Express Delivery",
    badge: "Free Delivery",
  },
  {
    code: "HDFC125",
    discountPct: 0.15,
    maxDiscount: 150,
    minOrder: 499,
    description: "15% Instant Savings with HDFC Bank",
    badge: "15% Bank",
  },
  {
    code: "PARTY500",
    flatDiscount: 500,
    minOrder: 1499,
    description: "Flat ₹500 OFF on bulk catering feasts",
    badge: "₹500 OFF",
  },
];

const TIP_OPTIONS = [
  { amount: 20, label: "₹20", icon: "☕" },
  { amount: 30, label: "₹30", icon: "🛵", popular: true },
  { amount: 50, label: "₹50", icon: "❤️" },
];

const Cart = () => {
  const {
    cartItems,
    food_list,
    addToCart,
    removeFromCart,
    removeItem,
    clearCart,
    getTotalCartAmount,
    getDeliveryFee,
  } = useContext(StoreContext);

  const navigate = useNavigate();

  // State
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem("appliedCoupon");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [couponError, setCouponError] = useState("");
  const [selectedTip, setSelectedTip] = useState(0);
  const [deliveryNote, setDeliveryNote] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("Flat 402, Sunshine Heights, 12th Main, Indiranagar, Bengaluru");
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [newAddressInput, setNewAddressInput] = useState(deliveryAddress);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filter products currently in cart
  const cartProducts = food_list.filter(
    (item) => Number(cartItems[String(item.id || item._id)] || 0) > 0
  );

  const totalCartItemCount = cartProducts.reduce(
    (sum, item) => sum + Number(cartItems[String(item.id || item._id)] || 0),
    0
  );

  // Recommendations: food items not yet in cart
  const recommendedItems = food_list
    .filter((item) => Number(cartItems[String(item.id || item._id)] || 0) === 0)
    .slice(0, 4);

  // Calculations
  const subtotal = getTotalCartAmount();
  const rawDeliveryFee = getDeliveryFee();

  // Discount calculation
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.isFreeDelivery || appliedCoupon.code === "FREEDELIVERY") {
      discountAmount = rawDeliveryFee;
    } else if (appliedCoupon.discountPct) {
      discountAmount = Math.min(
        subtotal * appliedCoupon.discountPct,
        appliedCoupon.maxDiscount || 150
      );
    } else if (appliedCoupon.flatDiscount || appliedCoupon.category === "flat") {
      discountAmount = Math.min(
        appliedCoupon.flatDiscount || appliedCoupon.maxDiscount || 100,
        subtotal
      );
    }
  }

  const finalDeliveryFee = appliedCoupon?.isFreeDelivery ? 0 : rawDeliveryFee;
  const taxableAmount = Math.max(0, subtotal - (appliedCoupon?.isFreeDelivery ? 0 : discountAmount));
  const tax = Number((taxableAmount * 0.05).toFixed(2));
  const grandTotal = Math.max(
    0,
    subtotal - discountAmount + finalDeliveryFee + tax + selectedTip
  );

  const totalSavings =
    discountAmount + (rawDeliveryFee === 0 && subtotal >= 500 ? 40 : 0);

  // Free delivery threshold (₹500)
  const freeDeliveryThreshold = 500;
  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  // Apply Coupon Handler
  const handleApplyCoupon = (codeToApply) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    setCouponError("");

    if (!code) {
      setCouponError("Please enter a valid coupon code.");
      return;
    }

    const found = AVAILABLE_COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError(`Coupon "${code}" is invalid or expired.`);
      return;
    }

    if (found.minOrder && subtotal < found.minOrder) {
      setCouponError(`Minimum order of ₹${found.minOrder} required for ${code}.`);
      return;
    }

    setAppliedCoupon(found);
    localStorage.setItem("appliedCoupon", JSON.stringify(found));
    setCouponInput("");
    setCouponError("");
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem("appliedCoupon");
    setCouponInput("");
    setCouponError("");
  };

  const handleSaveAddress = () => {
    if (newAddressInput.trim()) {
      setDeliveryAddress(newAddressInput.trim());
      setIsEditingAddress(false);
    }
  };

  const getProductImage = (item) => {
    if (!item?.image) {
      const fallbackNum = item?.id ? ((Number(item.id) - 1) % 32) + 1 : 1;
      return `/images/foods/food_${fallbackNum}.png`;
    }
    if (item.image.includes("cloudinary.com") || item.image.includes("food_")) {
      const match = item.image.match(/food_(\d+)\.png/);
      if (match) return `/images/foods/food_${match[1]}.png`;
    }
    if (item.image.startsWith("http://localhost:4000/uploads/")) {
      const filename = item.image.replace("http://localhost:4000/uploads/", "");
      return `/images/foods/${filename}`;
    }
    if (item.image.startsWith("/uploads/")) {
      const filename = item.image.replace("/uploads/", "");
      return `/images/foods/${filename}`;
    }
    return item.image;
  };

  return (
    <div className="cart-page-wrapper">
      {/* ======================================================== */}
      {/* TOP STEP BREADCRUMB */}
      {/* ======================================================== */}
      <div className="cart-checkout-stepper">
        <div className="stepper-step active">
          <span className="step-circle">1</span>
          <span className="step-title">Review Basket</span>
        </div>
        <div className="stepper-connector active"></div>
        <div className="stepper-step" onClick={() => cartProducts.length > 0 && navigate("/order")}>
          <span className="step-circle">2</span>
          <span className="step-title">Delivery & Address</span>
        </div>
        <div className="stepper-connector"></div>
        <div className="stepper-step">
          <span className="step-circle">3</span>
          <span className="step-title">Secure Payment</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* EMPTY CART STATE */}
      {/* ======================================================== */}
      {cartProducts.length === 0 ? (
        <div className="empty-cart-card">
          <div className="empty-cart-art">
            <span className="empty-basket-emoji">🛒</span>
            <div className="empty-sparkles">✨</div>
          </div>
          <h2>Your Food Basket is Empty</h2>
          <p>
            Explore our sizzling handi biryanis, wood-fired pizzas, gourmet bowls, and fresh salads to start your order.
          </p>
          <div className="empty-cart-actions">
            <button
              type="button"
              className="btn-primary-explore"
              onClick={() => navigate("/")}
            >
              🍽️ Explore Today's Menu →
            </button>
            <button
              type="button"
              className="btn-secondary-restaurants"
              onClick={() => navigate("/restaurants")}
            >
              🏪 Browse Restaurants
            </button>
          </div>

          <div className="empty-quick-categories">
            <span>Quick picks:</span>
            <button type="button" onClick={() => navigate("/")}>🍲 Biryani</button>
            <button type="button" onClick={() => navigate("/")}>🍕 Pizza</button>
            <button type="button" onClick={() => navigate("/")}>🍔 Burger</button>
            <button type="button" onClick={() => navigate("/")}>🥗 Salad</button>
            <button type="button" onClick={() => navigate("/")}>🍰 Desserts</button>
          </div>
        </div>
      ) : (
        /* ======================================================== */
        /* POPULATED CART LAYOUT */
        /* ======================================================== */
        <div className="cart-main-grid">
          {/* ======================================================== */}
          {/* LEFT COLUMN: ITEMS, ADDRESS, RECOMMENDATIONS & NOTES */}
          {/* ======================================================== */}
          <div className="cart-left-column">
            {/* DELIVERY ADDRESS & ETA CARD */}
            <div className="cart-delivery-eta-card">
              <div className="eta-icon-wrap">
                <span className="eta-icon">📍</span>
              </div>
              <div className="eta-info-copy">
                <div className="eta-header-line">
                  <strong>Delivering to: Home</strong>
                  <button
                    type="button"
                    className="btn-change-address"
                    onClick={() => {
                      setIsEditingAddress(!isEditingAddress);
                      setNewAddressInput(deliveryAddress);
                    }}
                  >
                    {isEditingAddress ? "Cancel" : "Change Address"}
                  </button>
                </div>
                {isEditingAddress ? (
                  <div className="address-edit-box">
                    <input
                      type="text"
                      value={newAddressInput}
                      onChange={(e) => setNewAddressInput(e.target.value)}
                      placeholder="Enter street, apartment, landmark..."
                    />
                    <button type="button" onClick={handleSaveAddress}>
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="eta-address-text">{deliveryAddress}</p>
                )}
                <div className="eta-badge-row">
                  <span className="eta-pill">⚡ Standard Delivery • <strong>25 - 30 mins</strong></span>
                  <span className="eta-pill safety">🛡️ Contactless & Spill-Proof</span>
                </div>
              </div>
            </div>

            {/* FREE DELIVERY PROGRESS BANNER */}
            <div className="free-delivery-meter-card">
              <div className="meter-header">
                {amountNeededForFreeDelivery > 0 ? (
                  <span>
                    Add <strong>₹{amountNeededForFreeDelivery.toFixed(0)}</strong> more to get{" "}
                    <strong className="accent-green">FREE Delivery!</strong> 🛵
                  </span>
                ) : (
                  <span className="accent-green font-bold">
                    🎉 You've unlocked FREE Delivery on this order!
                  </span>
                )}
                <small className="threshold-pill">Target: ₹{freeDeliveryThreshold}</small>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>

            {/* CART ITEMS HEADER */}
            <div className="cart-section-title-bar">
              <div>
                <h2>Your Order Items ({totalCartItemCount})</h2>
                <small>Freshly prepared by partner kitchen</small>
              </div>
              <button
                type="button"
                className="btn-clear-cart"
                onClick={() => setShowClearConfirm(true)}
              >
                Clear Cart
              </button>
            </div>

            {/* CLEAR CART MODAL CONFIRMATION */}
            {showClearConfirm && (
              <div className="clear-confirm-banner">
                <span>Are you sure you want to remove all items from your cart?</span>
                <div className="clear-confirm-buttons">
                  <button
                    type="button"
                    className="btn-confirm-yes"
                    onClick={() => {
                      clearCart();
                      setShowClearConfirm(false);
                    }}
                  >
                    Yes, Clear All
                  </button>
                  <button
                    type="button"
                    className="btn-confirm-no"
                    onClick={() => setShowClearConfirm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* PRODUCT CARDS LIST */}
            <div className="cart-items-stack">
              {cartProducts.map((item) => {
                const id = String(item.id || item._id);
                const quantity = Number(cartItems[id] || 0);
                const itemTotal = Number(item.price || 0) * quantity;
                const img = getProductImage(item);
                const isVeg = item.is_veg ?? (item.category?.name?.toLowerCase().includes("veg") || item.name.toLowerCase().includes("veg"));

                return (
                  <div className="modern-cart-item-card" key={id}>
                    {/* DISH VISUAL */}
                    <div className="item-thumbnail-box">
                      {img ? (
                        <img
                          src={img}
                          alt={item.name}
                          className="item-thumb-img"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            const fallbackNum = item.id ? ((Number(item.id) - 1) % 32) + 1 : 1;
                            e.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
                          }}
                        />
                      ) : (
                        <div className="item-thumb-placeholder">
                          {isVeg ? "🥗" : "🍗"}
                        </div>
                      )}
                      <span className={`diet-dot ${isVeg ? "veg" : "non-veg"}`} title={isVeg ? "Pure Vegetarian" : "Non-Vegetarian"}>
                        <span className="dot-inner" />
                      </span>
                    </div>

                    {/* DISH DETAILS */}
                    <div className="item-details-box">
                      <div className="item-title-row">
                        <h3>{item.name}</h3>
                        <span className="item-unit-price">₹{Number(item.price).toFixed(2)}</span>
                      </div>
                      <p className="item-snippet">
                        {item.description || "Authentic chef delicacy made with fresh farm ingredients."}
                      </p>
                      <div className="item-meta-tags">
                        <span className="meta-tag">🍽️ Fresh Portion</span>
                        <span className="meta-tag">🔥 Hot Pack</span>
                      </div>
                    </div>

                    {/* QUANTITY STEPPER */}
                    <div className="item-stepper-box">
                      <div className="modern-quantity-pill">
                        <button
                          type="button"
                          className="btn-qty-minus"
                          onClick={() => removeFromCart(id)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="btn-qty-plus"
                          onClick={() => addToCart(id)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <strong className="item-total-price">₹{itemTotal.toFixed(2)}</strong>
                    </div>

                    {/* REMOVE BUTTON */}
                    <button
                      type="button"
                      className="btn-remove-item"
                      onClick={() => removeItem(id)}
                      title="Remove item from basket"
                      aria-label="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>

            {/* COOKING & DELIVERY INSTRUCTIONS BOX */}
            <div className="cart-instructions-card">
              <div
                className="instructions-header"
                onClick={() => setShowNoteInput(!showNoteInput)}
              >
                <div className="inst-icon-title">
                  <span className="inst-icon">📝</span>
                  <div>
                    <strong>Cooking & Delivery Instructions</strong>
                    <small>
                      {deliveryNote ? `Note: "${deliveryNote}"` : "Add preferences like 'Extra spicy', 'Leave at door', etc."}
                    </small>
                  </div>
                </div>
                <button type="button" className="btn-toggle-note">
                  {showNoteInput ? "Close" : deliveryNote ? "Edit" : "+ Add Note"}
                </button>
              </div>

              {showNoteInput && (
                <div className="instructions-textarea-box">
                  <textarea
                    rows="2"
                    placeholder="E.g., Please make it mild spicy, don't ring the doorbell, keep cutlery separate..."
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                  />
                  <div className="note-quick-tags">
                    <span onClick={() => setDeliveryNote((prev) => (prev ? `${prev}, ` : "") + "Leave at door")}>🚪 Leave at door</span>
                    <span onClick={() => setDeliveryNote((prev) => (prev ? `${prev}, ` : "") + "Don't ring bell")}>🔕 Don't ring bell</span>
                    <span onClick={() => setDeliveryNote((prev) => (prev ? `${prev}, ` : "") + "Extra napkins")}>🧻 Extra napkins</span>
                    <span onClick={() => setDeliveryNote((prev) => (prev ? `${prev}, ` : "") + "Less spicy")}>🌶️ Less spicy</span>
                  </div>
                </div>
              )}
            </div>

            {/* COMPLETE YOUR MEAL (CROSS-SELL RECOMMENDATIONS) */}
            {recommendedItems.length > 0 && (
              <div className="complete-meal-card">
                <div className="complete-meal-title">
                  <div>
                    <h3>Complete Your Meal</h3>
                    <small>Popular sides, beverages & accompaniments</small>
                  </div>
                  <span className="complete-meal-badge">Chef Picks</span>
                </div>

                <div className="complete-meal-grid">
                  {recommendedItems.map((rec) => {
                    const recImg = getProductImage(rec);
                    return (
                      <div className="rec-mini-card" key={rec.id}>
                        <div className="rec-img-wrap">
                          {recImg ? (
                            <img
                              src={recImg}
                              alt={rec.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                const fallbackNum = rec.id ? ((Number(rec.id) - 1) % 32) + 1 : 1;
                                e.currentTarget.src = `/images/foods/food_${fallbackNum}.png`;
                              }}
                            />
                          ) : (
                            <span className="rec-placeholder">🍽️</span>
                          )}
                        </div>
                        <div className="rec-info">
                          <strong>{rec.name}</strong>
                          <span className="rec-price">₹{Number(rec.price).toFixed(2)}</span>
                        </div>
                        <button
                          type="button"
                          className="btn-rec-add"
                          onClick={() => addToCart(String(rec.id))}
                        >
                          + Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: STICKY ORDER SUMMARY, COUPONS & CHECKOUT */}
          {/* ======================================================== */}
          <div className="cart-right-column">
            <div className="sticky-summary-card">
              {/* COUPON & OFFERS SECTION */}
              <div className="cart-coupon-box">
                <span className="coupon-box-title">🏷️ Apply Coupon Code</span>

                {appliedCoupon ? (
                  <div className="applied-coupon-pill">
                    <div className="coupon-pill-info">
                      <span className="coupon-code-badge">✓ {appliedCoupon.code}</span>
                      <small>{appliedCoupon.description}</small>
                    </div>
                    <button
                      type="button"
                      className="btn-remove-coupon"
                      onClick={handleRemoveCoupon}
                      title="Remove coupon"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="coupon-input-group">
                    <input
                      type="text"
                      placeholder="Enter promo code (e.g. WELCOME50)"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn-apply-coupon"
                      onClick={() => handleApplyCoupon()}
                    >
                      Apply
                    </button>
                  </div>
                )}

                {couponError && <p className="coupon-error-text">{couponError}</p>}

                {/* Available Quick Coupon Chips */}
                {!appliedCoupon && (
                  <div className="quick-coupon-chips">
                    {AVAILABLE_COUPONS.map((cpn) => (
                      <div
                        key={cpn.code}
                        className="quick-coupon-chip"
                        onClick={() => handleApplyCoupon(cpn.code)}
                      >
                        <strong>{cpn.code}</strong>
                        <small>{cpn.badge}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DELIVERY HERO TIP OPTION */}
              <div className="cart-tip-box">
                <div className="tip-header">
                  <span>🛵 Delivery Partner Tip</span>
                  <small>100% goes to rider</small>
                </div>
                <div className="tip-buttons-row">
                  {TIP_OPTIONS.map((tip) => (
                    <button
                      key={tip.amount}
                      type="button"
                      className={`tip-btn ${selectedTip === tip.amount ? "active" : ""}`}
                      onClick={() =>
                        setSelectedTip(selectedTip === tip.amount ? 0 : tip.amount)
                      }
                    >
                      <span className="tip-icon">{tip.icon}</span>
                      <span>{tip.label}</span>
                      {tip.popular && <span className="tip-pop-tag">⭐</span>}
                    </button>
                  ))}
                  {selectedTip > 0 && (
                    <button
                      type="button"
                      className="tip-clear-btn"
                      onClick={() => setSelectedTip(0)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* BILL DETAILS */}
              <div className="bill-details-container">
                <h3>Bill Details</h3>

                <div className="bill-row">
                  <span>Item Subtotal ({totalCartItemCount} items)</span>
                  <strong>₹{subtotal.toFixed(2)}</strong>
                </div>

                {discountAmount > 0 && (
                  <div className="bill-row discount-row">
                    <span>
                      Coupon Discount (<strong>{appliedCoupon?.code}</strong>)
                    </span>
                    <strong className="discount-amount">−₹{discountAmount.toFixed(2)}</strong>
                  </div>
                )}

                <div className="bill-row">
                  <span>Delivery Partner Fee</span>
                  <strong>
                    {finalDeliveryFee === 0 ? (
                      <span className="free-text">FREE</span>
                    ) : (
                      `₹${finalDeliveryFee.toFixed(2)}`
                    )}
                  </strong>
                </div>

                <div className="bill-row">
                  <span>Govt. Taxes & Restaurant Packaging (5%)</span>
                  <strong>₹{tax.toFixed(2)}</strong>
                </div>

                {selectedTip > 0 && (
                  <div className="bill-row">
                    <span>Delivery Partner Tip</span>
                    <strong>₹{selectedTip.toFixed(2)}</strong>
                  </div>
                )}

                <div className="bill-divider" />

                <div className="bill-total-row">
                  <div>
                    <strong className="total-label">To Pay</strong>
                    <small className="inclusive-tax">Inclusive of all taxes</small>
                  </div>
                  <strong className="grand-total-amount">₹{grandTotal.toFixed(2)}</strong>
                </div>
              </div>

              {/* SAVINGS BADGE */}
              {totalSavings > 0 && (
                <div className="total-savings-banner">
                  <span className="savings-sparkle">🎉</span>
                  <span>
                    Hurray! You are saving <strong>₹{totalSavings.toFixed(2)}</strong> on this order!
                  </span>
                </div>
              )}

              {/* PROCEED TO CHECKOUT BUTTON */}
              <button
                type="button"
                className="btn-proceed-checkout"
                onClick={() => navigate("/order")}
              >
                <span>Proceed to Checkout</span>
                <span className="checkout-price-tag">₹{grandTotal.toFixed(2)} →</span>
              </button>

              {/* CONTINUE SHOPPING BUTTON */}
              <button
                type="button"
                className="btn-continue-shopping"
                onClick={() => navigate("/")}
              >
                ← Add More Food Items
              </button>

              {/* TRUST SIGNALS */}
              <div className="cart-trust-badges">
                <div className="trust-item">
                  <span>🔒</span>
                  <small>100% Safe Payments</small>
                </div>
                <div className="trust-item">
                  <span>⚡</span>
                  <small>Fast Live Dispatch</small>
                </div>
                <div className="trust-item">
                  <span>🛡️</span>
                  <small>Food Safety Assured</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
