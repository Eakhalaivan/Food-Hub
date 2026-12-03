import React from "react";
import { FaHome, FaBriefcase, FaMapMarkerAlt, FaPlus, FaPencilAlt, FaTrashAlt } from "react-icons/fa";

const DeliveryAddress = ({
  addresses = [],
  selectedId,
  onSelectAddress,
  onOpenAddModal,
  onEditAddress,
  onDeleteAddress,
}) => {
  return (
    <section className="checkout-step-block step-delivery-address">
      {/* Header Row: Step Number, Title, and Add Action */}
      <div className="step-header-row">
        <div className="step-badge-title">
          <span className="step-num-circle">1</span>
          <h2 className="step-title-text">Delivery Address</h2>
        </div>
        <button
          type="button"
          className="btn-add-new-address"
          onClick={onOpenAddModal}
        >
          <FaPlus className="plus-icon-tiny" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* List of Saved Addresses */}
      <div className="saved-addresses-list">
        {addresses.map((addr) => {
          const isSelected = selectedId === addr.id;
          return (
            <div
              key={addr.id}
              className={`exact-address-card ${isSelected ? "selected" : ""}`}
              onClick={() => onSelectAddress(addr.id)}
            >
              {/* Type Icon (Home / Work / Other) */}
              <div className="address-house-icon-box">
                {addr.type === "Work" ? (
                  <FaBriefcase className="house-icon" />
                ) : addr.type === "Other" ? (
                  <FaMapMarkerAlt className="house-icon" />
                ) : (
                  <FaHome className="house-icon" />
                )}
              </div>

              {/* Address Information */}
              <div className="address-content-block">
                <p className="address-main-line">{addr.address_line}</p>
                <p className="address-sub-line">
                  {addr.type || "Home"} • {addr.phone || "+91 98765 43210"}
                </p>
              </div>

              {/* Selection Radio & Quick Controls */}
              <div className="address-actions-block">
                <div className={`custom-radio-circle ${isSelected ? "checked" : ""}`}>
                  {isSelected && <span className="radio-inner-dot" />}
                </div>
                <button
                  type="button"
                  className="btn-action-icon edit-icon"
                  onClick={(e) => onEditAddress(addr, e)}
                  title="Edit address"
                  aria-label="Edit address"
                >
                  <FaPencilAlt />
                </button>
                <button
                  type="button"
                  className="btn-action-icon delete-icon"
                  onClick={(e) => onDeleteAddress(addr.id, e)}
                  title="Delete address"
                  aria-label="Delete address"
                >
                  <FaTrashAlt />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DeliveryAddress;
