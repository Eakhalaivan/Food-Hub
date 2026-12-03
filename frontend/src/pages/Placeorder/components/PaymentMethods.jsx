import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCreditCard,
  FaUniversity,
  FaWallet,
  FaShieldAlt,
  FaArrowLeft,
} from "react-icons/fa";

const PaymentMethods = ({ selectedMethod = "card", onSelectMethod }) => {
  const navigate = useNavigate();

  return (
    <section className="checkout-step-block step-payment-method">
      {/* Step Header */}
      <div className="step-badge-title">
        <span className="step-num-circle">3</span>
        <h2 className="step-title-text">Payment Method</h2>
      </div>

      {/* 4 Selectable Payment Cards */}
      <div className="payment-options-grid">
        {/* 1. Credit / Debit Card */}
        <div
          className={`payment-option-card ${selectedMethod === "card" ? "active" : ""}`}
          onClick={() => onSelectMethod("card")}
          role="radio"
          aria-checked={selectedMethod === "card"}
          tabIndex={0}
        >
          <div className="payment-card-radio-row">
            <div className={`custom-radio-circle ${selectedMethod === "card" ? "checked" : ""}`}>
              {selectedMethod === "card" && <span className="radio-inner-dot" />}
            </div>
          </div>
          <FaCreditCard className="payment-method-icon" />
          <span className="payment-card-label">Credit / Debit Card</span>
        </div>

        {/* 2. UPI */}
        <div
          className={`payment-option-card ${selectedMethod === "upi" ? "active" : ""}`}
          onClick={() => onSelectMethod("upi")}
          role="radio"
          aria-checked={selectedMethod === "upi"}
          tabIndex={0}
        >
          <div className="payment-card-radio-row">
            <div className={`custom-radio-circle ${selectedMethod === "upi" ? "checked" : ""}`}>
              {selectedMethod === "upi" && <span className="radio-inner-dot" />}
            </div>
          </div>
          <div className="upi-icon-badge">
            <span className="upi-arrow up">▲</span>
            <span className="upi-arrow down">▼</span>
          </div>
          <span className="payment-card-label">UPI</span>
        </div>

        {/* 3. NetBanking */}
        <div
          className={`payment-option-card ${selectedMethod === "netbanking" ? "active" : ""}`}
          onClick={() => onSelectMethod("netbanking")}
          role="radio"
          aria-checked={selectedMethod === "netbanking"}
          tabIndex={0}
        >
          <div className="payment-card-radio-row">
            <div className={`custom-radio-circle ${selectedMethod === "netbanking" ? "checked" : ""}`}>
              {selectedMethod === "netbanking" && <span className="radio-inner-dot" />}
            </div>
          </div>
          <FaUniversity className="payment-method-icon" />
          <span className="payment-card-label">NetBanking</span>
        </div>

        {/* 4. Cash on Delivery */}
        <div
          className={`payment-option-card ${selectedMethod === "cod" ? "active" : ""}`}
          onClick={() => onSelectMethod("cod")}
          role="radio"
          aria-checked={selectedMethod === "cod"}
          tabIndex={0}
        >
          <div className="payment-card-radio-row">
            <div className={`custom-radio-circle ${selectedMethod === "cod" ? "checked" : ""}`}>
              {selectedMethod === "cod" && <span className="radio-inner-dot" />}
            </div>
          </div>
          <FaWallet className="payment-method-icon" />
          <span className="payment-card-label">Cash on Delivery</span>
        </div>
      </div>

      {/* Selected Payment Inline Micro-Form / Confirmation */}
      {selectedMethod === "card" && (
        <div className="payment-extra-panel">
          <div className="mock-card-strip">
            <span>💳 Saved Cards:</span>
            <strong>HDFC Bank Debit Card •••• 4242</strong>
            <span className="cvv-badge">CVV required on proceed</span>
          </div>
        </div>
      )}

      {selectedMethod === "upi" && (
        <div className="payment-extra-panel">
          <div className="mock-upi-strip">
            <span>Instant UPI: Google Pay, PhonePe, Paytm, or BHIM</span>
          </div>
        </div>
      )}

      {selectedMethod === "netbanking" && (
        <div className="payment-extra-panel">
          <div className="mock-banks-strip">
            <span className="bank-pill active">HDFC</span>
            <span className="bank-pill">SBI</span>
            <span className="bank-pill">ICICI</span>
            <span className="bank-pill">Axis</span>
            <span className="bank-pill">Other Banks</span>
          </div>
        </div>
      )}

      {selectedMethod === "cod" && (
        <div className="payment-extra-panel">
          <div className="mock-cod-strip">
            <span>💵 Pay via Cash, UPI, or Card upon delivery to your doorstep.</span>
          </div>
        </div>
      )}

      {/* Security Guarantee & Card Network Logos */}
      <div className="payment-security-strip">
        <div className="security-notice">
          <FaShieldAlt className="shield-icon-gold" />
          <span>Your payment information is secure and encrypted</span>
        </div>
        <div className="payment-card-brand-logos">
          <img
            src="/checkout-payment-logos.png"
            alt="VISA, Mastercard, RuPay"
            className="logos-img"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      </div>

      {/* Back to Cart Action Button */}
      <div className="checkout-back-cart-row">
        <button
          type="button"
          className="btn-back-to-cart"
          onClick={() => navigate("/cart")}
        >
          <FaArrowLeft className="back-arrow" />
          <span>Back to Cart</span>
        </button>
      </div>
    </section>
  );
};

export default PaymentMethods;
