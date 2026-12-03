import React from "react";
import { FaRegCommentDots } from "react-icons/fa";

const QUICK_INSTRUCTION_TAGS = [
  "🔔 Avoid ringing bell",
  "🚪 Leave at door",
  "📞 Call before delivery",
  "😷 Contactless delivery",
];

const DeliveryInstructions = ({ value = "", onChange }) => {
  const maxLength = 250;

  const handleChipClick = (tag) => {
    if (value.includes(tag)) return;
    const separator = value.trim().length > 0 ? ", " : "";
    const updated = (value + separator + tag).slice(0, maxLength);
    onChange(updated);
  };

  return (
    <section className="checkout-step-block step-instructions">
      {/* Step Header */}
      <div className="step-badge-title">
        <span className="step-num-circle">2</span>
        <h2 className="step-title-text">
          Delivery Instructions <span className="optional-tag">(Optional)</span>
        </h2>
      </div>

      {/* Input Textarea Wrapper */}
      <div className="instruction-input-wrapper">
        <FaRegCommentDots className="instruction-icon" />
        <textarea
          rows="2"
          className="instruction-textarea-field"
          placeholder="Any special instructions for delivery (e.g. Landmark, gate code, gate directions)..."
          value={value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      {/* Counter & Quick Tags */}
      <div className="instruction-footer-row">
        <div className="quick-tags-strip">
          {QUICK_INSTRUCTION_TAGS.map((tag) => (
            <button
              type="button"
              key={tag}
              className={`quick-tag-chip ${value.includes(tag) ? "selected" : ""}`}
              onClick={() => handleChipClick(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <span className="char-counter">
          {value.length} / {maxLength}
        </span>
      </div>
    </section>
  );
};

export default DeliveryInstructions;
