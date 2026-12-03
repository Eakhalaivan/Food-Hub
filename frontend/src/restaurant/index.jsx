import React, { useEffect, useState } from "react";
import API from "../shared/services/api";
import { getSocket, playNotificationSound } from "../shared/services/socket";
import "./restaurant.css";

const RestaurantPortal = () => {
  const [activeTab, setActiveTab] = useState("kds");
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [finance, setFinance] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rejection modal state
  const [rejectOrderId, setRejectOrderId] = useState(null);
  const [rejectReason, setRejectReason] = useState("Kitchen at maximum capacity");

  // Real-time incoming new order notification
  const [incomingOrderModal, setIncomingOrderModal] = useState(null);
  const [orderCountdown, setOrderCountdown] = useState(120);

  // Multi-branch state
  const [branches, setBranches] = useState([
    { id: 1, name: "Indiranagar Flagship", address: "100 Ft Rd, Indiranagar", status: "Active", openOrders: 4 },
    { id: 2, name: "Koramangala Cloud Kitchen", address: "4th Block, Koramangala", status: "Active", openOrders: 2 },
    { id: 3, name: "Whitefield Tech Hub", address: "ITPL Main Rd, Whitefield", status: "Active", openOrders: 1 },
  ]);
  const [selectedBranch, setSelectedBranch] = useState(1);

  // Offers state
  const [offers, setOffers] = useState([
    { id: 1, code: "CHEF20", discount: "20% OFF", minOrder: 300, validTill: "2026-12-31", active: true },
    { id: 2, code: "WEEKEND50", discount: "₹50 FLAT", minOrder: 450, validTill: "2026-11-30", active: true },
  ]);
  const [newOfferCode, setNewOfferCode] = useState("");
  const [newOfferDiscount, setNewOfferDiscount] = useState("");

  // Staff state
  const [staffList, setStaffList] = useState([
    { id: 1, name: "Rajesh Kumar", role: "Head Chef", shift: "Morning (09:00 - 17:00)", status: "On Duty" },
    { id: 2, name: "Ananya Sharma", role: "Store Manager", shift: "Full Day (10:00 - 22:00)", status: "On Duty" },
    { id: 3, name: "Deepak Verma", role: "Expeditor / Packer", shift: "Evening (16:00 - 00:00)", status: "On Duty" },
    { id: 4, name: "Manoj Singh", role: "Cashier / Billing", shift: "Morning (09:00 - 17:00)", status: "Off Duty" },
  ]);

  // Reviews state
  const [reviews, setReviews] = useState([
    { id: 1, user: "Kavita S.", rating: 5, comment: "The pasta was sizzling hot and delicious. Packaging was spill proof!", time: "1 hour ago", reply: null },
    { id: 2, user: "Arjun P.", rating: 4, comment: "Loved the Greek salad, very crisp dressing. Rider was on time.", time: "3 hours ago", reply: "Thank you Arjun! Looking forward to serving you again." },
    { id: 3, user: "Rohan M.", rating: 5, comment: "Ordered peri peri rolls for the team. 10/10 quality.", time: "Yesterday", reply: null },
  ]);
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    fetchData();

    // Socket.IO real-time subscription
    const socket = getSocket();
    socket.emit("join:restaurant", selectedBranch);

    const handleNewOrder = (data) => {
      console.log("⚡ New incoming order received via socket:", data);
      playNotificationSound("order_alert");
      if (data?.order) {
        setIncomingOrderModal(data.order);
        setOrderCountdown(data.countdownSeconds || 120);
      }
      fetchData();
    };

    const handleOrderUpdated = (data) => {
      console.log("⚡ Order updated event:", data);
      fetchData();
    };

    const handleDriverAssigned = (data) => {
      console.log("⚡ Driver assigned to order:", data);
      fetchData();
    };

    socket.on("restaurant:new_order", handleNewOrder);
    socket.on("restaurant:order_updated", handleOrderUpdated);
    socket.on("restaurant:driver_assigned", handleDriverAssigned);

    return () => {
      socket.off("restaurant:new_order", handleNewOrder);
      socket.off("restaurant:order_updated", handleOrderUpdated);
      socket.off("restaurant:driver_assigned", handleDriverAssigned);
    };
  }, [selectedBranch]);

  // Incoming order countdown timer
  useEffect(() => {
    let timer;
    if (incomingOrderModal && orderCountdown > 0) {
      timer = setInterval(() => setOrderCountdown((c) => c - 1), 1000);
    } else if (orderCountdown === 0 && incomingOrderModal) {
      // Auto-dismiss or alert
      setIncomingOrderModal(null);
    }
    return () => clearInterval(timer);
  }, [incomingOrderModal, orderCountdown]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordRes, itemRes, finRes] = await Promise.all([
        API.get("/orders"),
        API.get("/menus/items"),
        API.get("/finance/restaurant/1").catch(() => ({ data: null })),
      ]);
      setOrders(ordRes.data || []);
      setItems(itemRes.data || []);
      setFinance(finRes.data || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus, options = {}) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: newStatus, ...options });
      fetchData();
    } catch (e) {
      alert("Error updating order status: " + (e.message || e));
    }
  };

  const handleAcceptOrder = async (orderId, prepTime = 25) => {
    try {
      await API.put(`/orders/${orderId}/accept`, { estimatedPrepTime: prepTime });
      if (incomingOrderModal && incomingOrderModal.id === orderId) {
        setIncomingOrderModal(null);
      }
      fetchData();
    } catch (e) {
      alert("Error accepting order: " + (e.message || e));
    }
  };

  const handleRejectOrder = async () => {
    if (!rejectOrderId) return;
    if (!rejectReason?.trim()) {
      alert("Please provide a valid rejection reason.");
      return;
    }
    try {
      await API.put(`/orders/${rejectOrderId}/reject`, {
        rejectionReason: rejectReason,
      });
      alert(`Order #${rejectOrderId} rejected. Customer notified and refunded.`);
      setRejectOrderId(null);
      if (incomingOrderModal && incomingOrderModal.id === rejectOrderId) {
        setIncomingOrderModal(null);
      }
      fetchData();
    } catch (e) {
      alert("Error rejecting order: " + (e.message || e));
    }
  };

  const toggleItemStock = async (itemId, currentQty) => {
    try {
      const newQty = currentQty > 0 ? 0 : 50;
      await API.patch(`/menus/items/${itemId}/stock`, { stock_quantity: newQty });
      fetchData();
    } catch (e) {
      alert("Error updating stock: " + e.message);
    }
  };

  const handleAddOffer = (e) => {
    e.preventDefault();
    if (!newOfferCode.trim()) return;
    setOffers([
      ...offers,
      {
        id: Date.now(),
        code: newOfferCode.toUpperCase(),
        discount: newOfferDiscount || "15% OFF",
        minOrder: 300,
        validTill: "2026-12-31",
        active: true,
      },
    ]);
    setNewOfferCode("");
    setNewOfferDiscount("");
  };

  const handleSendReply = (reviewId) => {
    const text = replyText[reviewId];
    if (!text || !text.trim()) return;
    setReviews(
      reviews.map((r) => (r.id === reviewId ? { ...r, reply: text } : r))
    );
    setReplyText({ ...replyText, [reviewId]: "" });
  };

  // KDS Exact State Workflow Filter:
  // NEW -> ACCEPTED -> PREPARING -> READY_FOR_PICKUP -> PICKED_UP -> DELIVERED
  const newOrders = orders.filter(
    (o) => o.status === "NEW" || o.status === "Placed" || o.status === "Pending"
  );
  const acceptedOrders = orders.filter(
    (o) => o.status === "ACCEPTED" || o.status === "Confirmed"
  );
  const prepOrders = orders.filter(
    (o) => o.status === "PREPARING" || o.status === "InKitchen"
  );
  const readyOrders = orders.filter(
    (o) => o.status === "READY_FOR_PICKUP" || o.status === "DriverAssigned"
  );
  const transitOrders = orders.filter(
    (o) => o.status === "PICKED_UP" || o.status === "OutForDelivery" || o.status === "DELIVERED"
  );

  return (
    <div className="restaurant-portal">
      {/* Sidebar: DreamsPOS Styled Navigation */}
      <div className="merchant-sidebar">
        <div className="merchant-brand">
          <h2>🍳 DreamsPOS Hub</h2>
          <span className="merchant-tag">FoodHub Grand Central Kitchen</span>
        </div>

        {/* Branch quick switch */}
        <div className="branch-selector-pill">
          <small>CURRENT OUTLET:</small>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(Number(e.target.value))}
            className="branch-quick-select"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                📍 {b.name}
              </option>
            ))}
          </select>
        </div>

        <nav className="merchant-nav">
          <button
            className={`nav-item ${activeTab === "kds" ? "active" : ""}`}
            onClick={() => setActiveTab("kds")}
          >
            🔥 Kitchen Display (KDS)
            {newOrders.length + prepOrders.length > 0 && (
              <span className="nav-badge">{newOrders.length + prepOrders.length}</span>
            )}
          </button>
          <button
            className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            📊 Analytics & Sales
          </button>
          <button
            className={`nav-item ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            📦 Orders Monitor ({orders.length})
          </button>
          <button
            className={`nav-item ${activeTab === "inventory" ? "active" : ""}`}
            onClick={() => setActiveTab("inventory")}
          >
            🥘 Menu & 86 Inventory
          </button>
          <button
            className={`nav-item ${activeTab === "customization" ? "active" : ""}`}
            onClick={() => setActiveTab("customization")}
          >
            ⚙️ Sizes & Add-on Toppings
          </button>
          <button
            className={`nav-item ${activeTab === "branches" ? "active" : ""}`}
            onClick={() => setActiveTab("branches")}
          >
            🏢 Branches & Outlets ({branches.length})
          </button>
          <button
            className={`nav-item ${activeTab === "offers" ? "active" : ""}`}
            onClick={() => setActiveTab("offers")}
          >
            🏷️ Offers & Discounts
          </button>
          <button
            className={`nav-item ${activeTab === "reviews" ? "active" : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            ⭐ Customer Reviews ({reviews.length})
          </button>
          <button
            className={`nav-item ${activeTab === "staff" ? "active" : ""}`}
            onClick={() => setActiveTab("staff")}
          >
            👥 Staff & Roles ({staffList.length})
          </button>
          <button
            className={`nav-item ${activeTab === "finance" ? "active" : ""}`}
            onClick={() => setActiveTab("finance")}
          >
            💰 Payouts & Commission
          </button>
          <button
            className={`nav-item ${activeTab === "onboarding" ? "active" : ""}`}
            onClick={() => setActiveTab("onboarding")}
          >
            🛡️ Verification & KYC
          </button>
        </nav>

        <div className="merchant-footer-info">
          <div className="status-pill open">● Kitchen Accepting Live Orders</div>
          <small>FSSAI Lic: 11223344556677</small>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="merchant-content">
        {/* ======================================================== */}
        {/* TAB 1: KITCHEN DISPLAY SYSTEM (DreamsPOS KDS) */}
        {/* ======================================================== */}
        {activeTab === "kds" && (
          <div className="kds-view">
            <div className="section-header">
              <div>
                <h2>Live Kitchen Display System (KDS)</h2>
                <p>Status Workflow: NEW → ACCEPTED → PREPARING → READY_FOR_PICKUP → PICKED_UP</p>
              </div>
              <div className="header-actions">
                <span className="live-pulse">🟢 Real-Time Synced</span>
                <button className="btn-refresh" onClick={fetchData}>↻ Refresh Tickets</button>
              </div>
            </div>

            <div className="kds-kanban-board-expanded">
              {/* Column 1: NEW INCOMING ORDERS */}
              <div className="kanban-column col-new">
                <div className="column-header">
                  <h3>1. New Orders ({newOrders.length})</h3>
                  <span>Needs acceptance</span>
                </div>
                <div className="ticket-list">
                  {newOrders.map((ord) => (
                    <div key={ord.id} className="kds-ticket ticket-new">
                      <div className="ticket-header">
                        <span className="ticket-id">#{ord.id}</span>
                        <span className="ticket-time">Just now</span>
                      </div>
                      <div className="ticket-customer">
                        <strong>{ord.first_name} {ord.last_name}</strong>
                        <small>📍 {ord.address || "Local Delivery"}</small>
                        {ord.notes && <div className="ord-customer-note">Note: {ord.notes}</div>}
                      </div>
                      <div className="ticket-items">
                        {ord.orderItems?.map((it) => (
                          <div key={it.id} className="ticket-item-row">
                            <span className="item-qty">{it.quantity}x</span>
                            <span className="item-name">{it.item_name}</span>
                          </div>
                        ))}
                      </div>
                      <div className="ticket-actions-dual">
                        <button
                          className="btn-kds-accept"
                          onClick={() => handleAcceptOrder(ord.id, 25)}
                        >
                          ✓ Accept Order
                        </button>
                        <button
                          className="btn-kds-reject"
                          onClick={() => setRejectOrderId(ord.id)}
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                  {newOrders.length === 0 && <div className="empty-kds">No pending incoming orders</div>}
                </div>
              </div>

              {/* Column 2: ACCEPTED / PREPARING */}
              <div className="kanban-column col-cooking">
                <div className="column-header">
                  <h3>2. In Preparation ({acceptedOrders.length + prepOrders.length})</h3>
                  <span>Chef cooking</span>
                </div>
                <div className="ticket-list">
                  {[...acceptedOrders, ...prepOrders].map((ord) => (
                    <div key={ord.id} className="kds-ticket ticket-cooking">
                      <div className="ticket-header">
                        <span className="ticket-id">#{ord.id}</span>
                        <span className="ticket-timer">⏱️ 14 mins prep</span>
                      </div>
                      <div className="ticket-customer">
                        <strong>{ord.first_name}</strong>
                        <span className="prep-tag">{ord.status === "ACCEPTED" ? "Order Accepted" : "On Stove"}</span>
                      </div>
                      <div className="ticket-items">
                        {ord.orderItems?.map((it) => (
                          <div key={it.id} className="ticket-item-row">
                            <span className="item-qty">{it.quantity}x</span>
                            <span className="item-name">{it.item_name}</span>
                          </div>
                        ))}
                      </div>
                      <div className="ticket-actions">
                        {ord.status === "ACCEPTED" ? (
                          <button
                            className="btn-kds-stove"
                            onClick={() => updateOrderStatus(ord.id, "PREPARING")}
                          >
                            🍳 Start Cooking (Send to Stove)
                          </button>
                        ) : (
                          <button
                            className="btn-kds-ready"
                            onClick={() => updateOrderStatus(ord.id, "READY_FOR_PICKUP")}
                          >
                            ✓ Mark Ready for Pickup
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {acceptedOrders.length + prepOrders.length === 0 && (
                    <div className="empty-kds">No orders currently on stove</div>
                  )}
                </div>
              </div>

              {/* Column 3: READY FOR PICKUP */}
              <div className="kanban-column col-ready">
                <div className="column-header">
                  <h3>3. Ready for Rider ({readyOrders.length})</h3>
                  <span>Packed & Tagged</span>
                </div>
                <div className="ticket-list">
                  {readyOrders.map((ord) => (
                    <div key={ord.id} className="kds-ticket ticket-ready">
                      <div className="ticket-header">
                        <span className="ticket-id">#{ord.id}</span>
                        <span className="badge-dispatch">🛵 Rider Dispatched</span>
                      </div>
                      <div className="ticket-customer">
                        <strong>{ord.first_name}</strong>
                        <div className="ticket-otp-badge">Handover OTP: <strong>{ord.delivery_otp || "4821"}</strong></div>
                      </div>
                      <div className="ticket-actions">
                        <button
                          className="btn-kds-dispatch"
                          onClick={() => updateOrderStatus(ord.id, "PICKED_UP")}
                        >
                          Handover to Driver →
                        </button>
                      </div>
                    </div>
                  ))}
                  {readyOrders.length === 0 && <div className="empty-kds">No packed orders awaiting pickup</div>}
                </div>
              </div>

              {/* Column 4: IN TRANSIT / COMPLETED */}
              <div className="kanban-column col-transit">
                <div className="column-header">
                  <h3>4. On Road / Done ({transitOrders.length})</h3>
                  <span>En route / Delivered</span>
                </div>
                <div className="ticket-list">
                  {transitOrders.slice(0, 5).map((ord) => (
                    <div key={ord.id} className="kds-ticket ticket-transit">
                      <div className="ticket-header">
                        <span className="ticket-id">#{ord.id}</span>
                        <span className="badge-transit-status">{ord.status}</span>
                      </div>
                      <div className="ticket-customer">
                        <strong>{ord.first_name}</strong> • ₹{ord.total_amount}
                      </div>
                      <small className="transit-rider-caption">Driver: Alex Thunder (Hero Electric)</small>
                    </div>
                  ))}
                  {transitOrders.length === 0 && <div className="empty-kds">No active trips</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: ANALYTICS & DASHBOARD */}
        {/* ======================================================== */}
        {activeTab === "dashboard" && (
          <div className="merchant-dashboard-view">
            <h2>Merchant Sales Overview</h2>
            <div className="merchant-kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Gross Revenue Today</span>
                <span className="kpi-val">₹{finance?.grossSales || "3,480.00"}</span>
                <small className="kpi-trend">+18.2% vs last week</small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Total Orders Processed</span>
                <span className="kpi-val">{orders.length}</span>
                <small className="kpi-sub">Fulfillment rate: 99.1%</small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Average Prep Time</span>
                <span className="kpi-val">16 mins</span>
                <small className="kpi-trend green">⚡ 4 mins faster than area avg</small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Customer Rating</span>
                <span className="kpi-val">★ 4.85</span>
                <small className="kpi-sub">Based on 342 verified reviews</small>
              </div>
            </div>

            {/* Performance breakdown card */}
            <div className="performance-summary-panel">
              <h3>Peak Order Hours (DreamsPOS Heatmap)</h3>
              <div className="hourly-bars">
                {[
                  { hour: "12 PM", val: 65 },
                  { hour: "1 PM", val: 95 },
                  { hour: "2 PM", val: 80 },
                  { hour: "7 PM", val: 70 },
                  { hour: "8 PM", val: 100 },
                  { hour: "9 PM", val: 85 },
                  { hour: "10 PM", val: 40 },
                ].map((b) => (
                  <div key={b.hour} className="hour-bar-col">
                    <div className="bar-fill" style={{ height: `${b.val}%` }}></div>
                    <span className="bar-label">{b.hour}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: INVENTORY & 86 MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === "inventory" && (
          <div className="inventory-view">
            <div className="section-header">
              <div>
                <h2>Live Menu & Stock Management</h2>
                <p>Toggle availability instantly to "86" an item when ingredients run out.</p>
              </div>
              <button className="btn-refresh" onClick={fetchData}>↻ Refresh Stock</button>
            </div>

            <div className="inventory-table-card">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Dish Name</th>
                    <th>Price</th>
                    <th>Stock Units</th>
                    <th>Availability Status</th>
                    <th>Instant Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td className="item-cell">
                        <img src={it.image} alt={it.name} className="item-thumb" />
                        <div>
                          <strong>{it.name}</strong>
                          <small>{it.food_type} • {it.calories} cal</small>
                        </div>
                      </td>
                      <td>₹{it.price}</td>
                      <td>
                        <span className={`stock-badge ${it.stock_quantity > 0 ? "in-stock" : "out-stock"}`}>
                          {it.stock_quantity} in stock
                        </span>
                      </td>
                      <td>
                        <span className={`status-dot ${it.availability && it.stock_quantity > 0 ? "active" : "inactive"}`}>
                          {it.availability && it.stock_quantity > 0 ? "Serving (Active)" : "🚫 86ed (Sold Out)"}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn-stock-toggle ${it.stock_quantity > 0 ? "btn-86" : "btn-restock"}`}
                          onClick={() => toggleItemStock(it.id, it.stock_quantity)}
                        >
                          {it.stock_quantity > 0 ? "🚫 86 Item" : "✓ Restock (50)"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: SIZES & ADD-ON CUSTOMIZATION */}
        {/* ======================================================== */}
        {activeTab === "customization" && (
          <div className="customization-view">
            <div className="section-header">
              <div>
                <h2>Portion Sizes & Gourmet Add-ons</h2>
                <p>Configure portion variants and side toppings offered to customers.</p>
              </div>
            </div>

            <div className="custom-config-grid">
              <div className="config-card">
                <h3>Portion Size Rules</h3>
                <div className="config-item-row">
                  <div>
                    <strong>Regular (Default)</strong>
                    <p>Base price as specified in dish item</p>
                  </div>
                  <span className="badge-free">Base Price</span>
                </div>
                <div className="config-item-row">
                  <div>
                    <strong>Medium Portion</strong>
                    <p>30% larger serving, extra sides</p>
                  </div>
                  <strong className="text-primary">+₹30.00</strong>
                </div>
                <div className="config-item-row">
                  <div>
                    <strong>Large / Sharing Platter</strong>
                    <p>Double portion, serves 2-3 guests</p>
                  </div>
                  <strong className="text-primary">+₹60.00</strong>
                </div>
              </div>

              <div className="config-card">
                <h3>Gourmet Toppings & Add-ons</h3>
                {[
                  { name: "Extra Melted Mozzarella", price: 35, category: "Dairy & Cheese" },
                  { name: "Creamy Garlic Herb Dip", price: 25, category: "Sauces" },
                  { name: "Spicy Peri Peri Seasoning", price: 15, category: "Spices" },
                  { name: "Crispy Sourdough Toast", price: 30, category: "Bakery" },
                ].map((top) => (
                  <div key={top.name} className="config-item-row">
                    <div>
                      <strong>{top.name}</strong>
                      <small>{top.category}</small>
                    </div>
                    <strong>+₹{top.price}.00</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: BRANCHES & OUTLETS */}
        {/* ======================================================== */}
        {activeTab === "branches" && (
          <div className="branches-view">
            <div className="section-header">
              <div>
                <h2>Multi-Outlet & Branch Network</h2>
                <p>Manage operating hours and kitchen availability across your restaurant branches.</p>
              </div>
            </div>

            <div className="branches-grid">
              {branches.map((b) => (
                <div key={b.id} className="branch-card">
                  <div className="branch-header">
                    <h3>{b.name}</h3>
                    <span className="badge-active">● {b.status}</span>
                  </div>
                  <p className="branch-address">📍 {b.address}</p>
                  <div className="branch-meta">
                    <span>Active Orders: <strong>{b.openOrders}</strong></span>
                    <span>Staff On Duty: <strong>4</strong></span>
                  </div>
                  <button
                    className={`btn-branch-toggle ${selectedBranch === b.id ? "active-branch" : ""}`}
                    onClick={() => setSelectedBranch(b.id)}
                  >
                    {selectedBranch === b.id ? "✓ Currently Managing" : "Switch to this Branch"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: OFFERS & DISCOUNTS */}
        {/* ======================================================== */}
        {activeTab === "offers" && (
          <div className="offers-view">
            <div className="section-header">
              <div>
                <h2>Restaurant Promotional Discounts</h2>
                <p>Launch targeted discount vouchers to boost lunchtime or late-night volume.</p>
              </div>
            </div>

            {/* Create Offer Form */}
            <form onSubmit={handleAddOffer} className="create-offer-form">
              <h3>Create New Discount Voucher</h3>
              <div className="form-row-dual">
                <input
                  type="text"
                  placeholder="Code (e.g. MONSOON25)"
                  value={newOfferCode}
                  onChange={(e) => setNewOfferCode(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Discount (e.g. 25% OFF or ₹75 FLAT)"
                  value={newOfferDiscount}
                  onChange={(e) => setNewOfferDiscount(e.target.value)}
                  required
                />
                <button type="submit" className="btn-add-offer">+ Launch Promo</button>
              </div>
            </form>

            <div className="offers-list-grid">
              {offers.map((off) => (
                <div key={off.id} className="offer-badge-tile">
                  <div className="offer-code-chip">{off.code}</div>
                  <h3>{off.discount}</h3>
                  <small>Min Order: ₹{off.minOrder} • Valid till {off.validTill}</small>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: CUSTOMER REVIEWS */}
        {/* ======================================================== */}
        {activeTab === "reviews" && (
          <div className="reviews-merchant-view">
            <div className="section-header">
              <div>
                <h2>Customer Ratings & Feedback</h2>
                <p>Respond to customer reviews to build brand loyalty and repeat visits.</p>
              </div>
            </div>

            <div className="merchant-reviews-list">
              {reviews.map((rev) => (
                <div key={rev.id} className="merchant-review-card">
                  <div className="rev-card-head">
                    <div>
                      <strong>{rev.user}</strong>
                      <span className="rev-stars">{"★".repeat(rev.rating)}</span>
                    </div>
                    <small>{rev.time}</small>
                  </div>
                  <p className="rev-text">"{rev.comment}"</p>
                  {rev.reply ? (
                    <div className="store-reply-box">
                      <strong>Your Reply:</strong>
                      <p>{rev.reply}</p>
                    </div>
                  ) : (
                    <div className="reply-input-row">
                      <input
                        type="text"
                        placeholder="Write a public response..."
                        value={replyText[rev.id] || ""}
                        onChange={(e) => setReplyText({ ...replyText, [rev.id]: e.target.value })}
                      />
                      <button onClick={() => handleSendReply(rev.id)}>Reply</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: STAFF & PERMISSIONS */}
        {/* ======================================================== */}
        {activeTab === "staff" && (
          <div className="staff-view">
            <div className="section-header">
              <div>
                <h2>Staff Accounts & Kitchen Roles</h2>
                <p>Manage cashier, chef, and manager access to DreamsPOS features.</p>
              </div>
            </div>

            <div className="staff-table-card">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Staff Member</th>
                    <th>Designated Role</th>
                    <th>Current Shift</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {staffList.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong></td>
                      <td><span className="badge-role">{s.role}</span></td>
                      <td>{s.shift}</td>
                      <td>
                        <span className={`status-pill ${s.status === "On Duty" ? "open" : ""}`}>
                          ● {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 9: ORDERS MONITOR */}
        {/* ======================================================== */}
        {activeTab === "orders" && (
          <div className="orders-view">
            <h2>All Historical & Live Orders</h2>
            <div className="orders-table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>State Transition</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>
                        <strong>{o.first_name} {o.last_name}</strong>
                        <br />
                        <small>{o.phone}</small>
                      </td>
                      <td>
                        {o.orderItems?.map((it) => `${it.quantity}x ${it.item_name}`).join(", ") || "Food items"}
                      </td>
                      <td><strong>₹{o.total_amount}</strong></td>
                      <td><span className="badge-status">{o.status}</span></td>
                      <td>
                        <select
                          className="status-select"
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        >
                          <option value="NEW">NEW</option>
                          <option value="ACCEPTED">ACCEPTED</option>
                          <option value="PREPARING">PREPARING</option>
                          <option value="READY_FOR_PICKUP">READY_FOR_PICKUP</option>
                          <option value="PICKED_UP">PICKED_UP</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="REJECTED">REJECTED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 10: FINANCE & PAYOUTS */}
        {/* ======================================================== */}
        {activeTab === "finance" && (
          <div className="finance-view">
            <h2>Merchant Finance & Payout Settlements</h2>
            <div className="finance-summary-card">
              <div className="fin-row">
                <span>Gross Order Value:</span>
                <strong>₹{finance?.grossSales || "3,480.00"}</strong>
              </div>
              <div className="fin-row">
                <span>Platform Commission (15%):</span>
                <strong className="text-danger">- ₹{finance?.commissionDeducted || "522.00"}</strong>
              </div>
              <div className="fin-row total">
                <span>Net Disbursable Balance:</span>
                <strong className="text-success">₹{finance?.netPayout || "2,958.00"}</strong>
              </div>
              <button
                className="btn-payout"
                onClick={() =>
                  alert(
                    "Payout request of ₹" +
                      (finance?.netPayout || "2,958.00") +
                      " submitted to HDFC Bank ****4921."
                  )
                }
              >
                Request Bank Transfer Now →
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 11: ONBOARDING & KYC DOCUMENTS */}
        {/* ======================================================== */}
        {activeTab === "onboarding" && (
          <div className="onboarding-view">
            <div className="section-header">
              <div>
                <h2>Outlet Verification & Licensing Documentation</h2>
                <p>Status of required regulatory compliances and verified banking certificates.</p>
              </div>
            </div>

            <div className="kyc-cards-grid">
              <div className="kyc-tile verified">
                <div className="kyc-icon">📜</div>
                <div>
                  <strong>FSSAI Food Hygiene License</strong>
                  <p>Reg: 11223344556677 • Valid until Dec 2028</p>
                </div>
                <span className="badge-verified">✓ Verified</span>
              </div>

              <div className="kyc-tile verified">
                <div className="kyc-icon">🏢</div>
                <div>
                  <strong>GSTIN Tax Registration</strong>
                  <p>GSTIN: 29AAAAA0000A1Z5</p>
                </div>
                <span className="badge-verified">✓ Verified</span>
              </div>

              <div className="kyc-tile verified">
                <div className="kyc-icon">🏦</div>
                <div>
                  <strong>Bank Account & Automated Mandate</strong>
                  <p>HDFC Bank • A/C No: *******4921</p>
                </div>
                <span className="badge-verified">✓ Verified</span>
              </div>

              <div className="kyc-tile verified">
                <div className="kyc-icon">🔥</div>
                <div>
                  <strong>Commercial Kitchen Fire NOC</strong>
                  <p>Clearance cert: NOC-BLR-2026-991</p>
                </div>
                <span className="badge-verified">✓ Verified</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* REAL-TIME INCOMING ORDER ALERT MODAL */}
      {/* ======================================================== */}
      {incomingOrderModal && (
        <div className="modal-backdrop" style={{ zIndex: 1100 }}>
          <div
            className="incoming-order-modal-card"
            style={{
              background: "#fff",
              borderRadius: "18px",
              padding: "24px",
              maxWidth: "520px",
              width: "90%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              animation: "slideInUp 0.3s ease-out",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "24px" }}>🔔</span>
                <h3 style={{ margin: 0, color: "#ff5722", fontWeight: "800" }}>NEW ORDER RECEIVED!</h3>
              </div>
              <span
                style={{
                  background: "#ffebee",
                  color: "#d32f2f",
                  fontWeight: "700",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  fontSize: "13px",
                }}
              >
                ⏱️ {orderCountdown}s left
              </span>
            </div>

            {/* Progress countdown bar */}
            <div style={{ height: "6px", background: "#f1f3f5", borderRadius: "3px", overflow: "hidden", marginBottom: "18px" }}>
              <div
                style={{
                  height: "100%",
                  width: `${(orderCountdown / 120) * 100}%`,
                  background: orderCountdown < 30 ? "#f44336" : "#ff5722",
                  transition: "width 1s linear",
                }}
              ></div>
            </div>

            <div style={{ background: "#f8f9fa", borderRadius: "12px", padding: "14px", marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700", fontSize: "16px", marginBottom: "4px" }}>
                <span>Order #{incomingOrderModal.id} {incomingOrderModal.order_number ? `(${incomingOrderModal.order_number})` : ""}</span>
                <span style={{ color: "#2e7d32" }}>₹{Number(incomingOrderModal.total_amount).toFixed(2)}</span>
              </div>
              <div style={{ fontSize: "13px", color: "#666" }}>
                Customer: <strong>{incomingOrderModal.first_name} {incomingOrderModal.last_name || ""}</strong> ({incomingOrderModal.phone})
              </div>
              <div style={{ fontSize: "13px", color: "#666", marginTop: "2px" }}>
                📍 {incomingOrderModal.address}, {incomingOrderModal.city}
              </div>
              {incomingOrderModal.notes && (
                <div style={{ fontSize: "12px", color: "#e65100", marginTop: "6px", fontStyle: "italic" }}>
                  Special Note: "{incomingOrderModal.notes}"
                </div>
              )}
            </div>

            <div style={{ maxHeight: "160px", overflowY: "auto", marginBottom: "18px", border: "1px solid #eee", borderRadius: "8px", padding: "10px" }}>
              <strong style={{ fontSize: "13px", color: "#555" }}>Ordered Items:</strong>
              {(incomingOrderModal.orderItems || []).map((it, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginTop: "6px" }}>
                  <span>{it.quantity}x {it.item_name}</span>
                  <span style={{ fontWeight: "600" }}>₹{Number(it.total || it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                style={{
                  padding: "10px 18px",
                  borderRadius: "10px",
                  border: "1px solid #ddd",
                  background: "#fff",
                  color: "#d32f2f",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setRejectOrderId(incomingOrderModal.id);
                  setIncomingOrderModal(null);
                }}
              >
                ✕ Reject Order
              </button>
              <button
                style={{
                  padding: "10px 22px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg, #4caf50, #2e7d32)",
                  color: "#fff",
                  fontWeight: "700",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(46, 125, 50, 0.3)",
                }}
                onClick={() => handleAcceptOrder(incomingOrderModal.id, 25)}
              >
                ✓ Accept Order (25 mins prep)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* REJECTION WORKFLOW MODAL */}
      {/* ======================================================== */}
      {rejectOrderId && (
        <div className="modal-backdrop" onClick={() => setRejectOrderId(null)}>
          <div className="reject-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Reject Order #{rejectOrderId}</h3>
            <p>Please select a reason for order rejection. The customer will be instantly notified and refunded:</p>
            <div className="reasons-list">
              {[
                "Kitchen at maximum capacity",
                "Key ingredients out of stock",
                "Store closing for operational cleaning",
                "High delivery distance beyond reach",
              ].map((reason) => (
                <label key={reason} className="reason-tile">
                  <input
                    type="radio"
                    name="reason"
                    checked={rejectReason === reason}
                    onChange={() => setRejectReason(reason)}
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
            <div className="reject-actions">
              <button className="btn-cancel" onClick={() => setRejectOrderId(null)}>
                Dismiss
              </button>
              <button className="btn-confirm-reject" onClick={handleRejectOrder}>
                Confirm Order Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantPortal;
