import React, { useEffect, useState } from "react";
import API from "../shared/services/api";
import { getSocket, playNotificationSound } from "../shared/services/socket";
import "./admin.css";

const SuperAdminControlCenter = () => {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter and search for orders
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [orderSearch, setOrderSearch] = useState("");

  // New Promotion form state
  const [promoCode, setPromoCode] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [discountVal, setDiscountVal] = useState("20");
  const [minOrder, setMinOrder] = useState("200");

  // Geographical & Tax Settings State
  const [serviceZones, setServiceZones] = useState([
    { id: 1, city: "Bengaluru", zone: "Indiranagar & Koramangala", deliveryRadiusKm: 12, baseDeliveryFee: 40, status: "Active" },
    { id: 2, city: "Mumbai", zone: "Bandra & BKC Tech Zone", deliveryRadiusKm: 10, baseDeliveryFee: 50, status: "Active" },
    { id: 3, city: "Delhi NCR", zone: "Connaught Place & Cyber City", deliveryRadiusKm: 15, baseDeliveryFee: 45, status: "Active" },
  ]);
  const [foodGstRate, setFoodGstRate] = useState("5");
  const [platformFeeTax, setPlatformFeeTax] = useState("18");

  // Subscriptions Plans State
  const [subscriptionPlans] = useState([
    { id: 1, name: "Starter Cloud", fee: "₹999 / mo", commission: "15%", features: "Standard KDS, Basic Analytics, 2 Outlets" },
    { id: 2, name: "Growth Partner", fee: "₹2,499 / mo", commission: "10%", features: "Advanced KDS, Heatmap Analytics, 5 Outlets, Priority Dispatch" },
    { id: 3, name: "Enterprise Fleet", fee: "₹5,999 / mo", commission: "7%", features: "Unlimited Outlets, Dedicated Account Manager, 0% Payout Fee" },
  ]);

  // Review moderation state
  const [adminReviews, setAdminReviews] = useState([
    { id: 1, author: "Sarah J.", restaurant: "FoodHub Grand Central", rating: 5, comment: "Crispy crust and rapid delivery! 5 stars.", status: "Approved" },
    { id: 2, author: "Rahul V.", restaurant: "Bella Italia", rating: 5, comment: "Fresh ingredients, generous portions.", status: "Approved" },
    { id: 3, author: "Spam Bot", restaurant: "FoodHub Grand Central", rating: 1, comment: "Click here to win gift cards http://spam.xyz", status: "Flagged" },
  ]);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([
    { id: 1, action: "COMMISSION_CHANGE", admin: "SuperAdmin", target: "FoodHub Grand Central (15%)", time: "10 mins ago" },
    { id: 2, action: "KYC_VERIFICATION", admin: "OpsManager", target: "Rider Alex Thunder Verified", time: "35 mins ago" },
    { id: 3, action: "COUPON_CREATED", admin: "MarketingLead", target: "Code WELCOME50", time: "2 hours ago" },
    { id: 4, action: "SECURITY_LOGIN", admin: "System", target: "IP 192.168.1.1 (Success)", time: "3 hours ago" },
  ]);

  useEffect(() => {
    fetchAdminData();

    // Socket.IO real-time administrative telemetry
    const socket = getSocket();
    socket.emit("join:admin");

    const handleRealtimeOrder = (payload) => {
      console.log("⚡ Admin real-time event received:", payload);
      playNotificationSound("chime");
      fetchAdminData();
    };

    socket.on("admin:order_created", handleRealtimeOrder);
    socket.on("admin:order_updated", handleRealtimeOrder);
    socket.on("admin:delivery_updated", handleRealtimeOrder);
    socket.on("admin:payment_updated", handleRealtimeOrder);

    return () => {
      socket.off("admin:order_created", handleRealtimeOrder);
      socket.off("admin:order_updated", handleRealtimeOrder);
      socket.off("admin:delivery_updated", handleRealtimeOrder);
      socket.off("admin:payment_updated", handleRealtimeOrder);
    };
  }, [activeSection]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [ovRes, uRes, rRes, oRes, pRes, tRes] = await Promise.all([
        API.get("/finance/overview").catch(() => ({ data: null })),
        API.get("/users").catch(() => ({ data: [] })),
        API.get("/restaurants").catch(() => ({ data: [] })),
        API.get("/orders").catch(() => ({ data: [] })),
        API.get("/promotions").catch(() => ({ data: [] })),
        API.get("/support").catch(() => ({ data: [] })),
      ]);
      setOverview(ovRes.data || null);
      setUsers(uRes.data || []);
      setRestaurants(rRes.data || []);
      setOrders(oRes.data || []);
      setPromotions(pRes.data || []);
      setTickets(tRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    try {
      await API.post("/promotions", {
        code: promoCode,
        description: promoDesc,
        discount_type: "PERCENT",
        discount_val: Number(discountVal),
        min_order_val: Number(minOrder),
      });
      alert(`Promotion code ${promoCode} created successfully!`);
      setPromoCode("");
      setPromoDesc("");
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResolveTicket = async (ticketId) => {
    try {
      await API.put(`/support/${ticketId}/resolve`);
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleModerateReview = (revId, newStatus) => {
    setAdminReviews(
      adminReviews.map((r) => (r.id === revId ? { ...r, status: newStatus } : r))
    );
  };

  const handleToggleUserBlock = (userId) => {
    setUsers(
      users.map((u) =>
        u.id === userId ? { ...u, is_blocked: !u.is_blocked } : u
      )
    );
  };

  const handleToggleRestaurantStatus = (restId) => {
    setRestaurants(
      restaurants.map((r) =>
        r.id === restId
          ? { ...r, is_active: r.is_active === false ? true : false }
          : r
      )
    );
  };

  const handleAdminStatusOverride = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, {
        status: newStatus,
        actorRole: "admin",
        notes: `Administrative manual override to ${newStatus}`,
      });
      alert(`Order #${orderId} status set to ${newStatus}`);
      fetchAdminData();
    } catch (e) {
      alert("Error: " + (e.message || e));
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    const matchesFilter = orderFilter === "ALL" || o.status === orderFilter;
    const matchesSearch =
      String(o.id).includes(orderSearch) ||
      (o.order_number && o.order_number.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.first_name && o.first_name.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (o.address && o.address.toLowerCase().includes(orderSearch.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="super-admin-layout">
      {/* Sidebar: Food Delivery Admin Panel Style */}
      <div className="admin-side-menu">
        <div className="admin-brand-header">
          <h2>🛡️ Super Admin</h2>
          <small>Platform Control Center</small>
        </div>

        <nav className="admin-nav-list">
          <button
            className={`admin-nav-btn ${activeSection === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveSection("dashboard")}
          >
            📊 Platform Overview
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "restaurants" ? "active" : ""}`}
            onClick={() => setActiveSection("restaurants")}
          >
            🏪 Restaurants ({restaurants.length})
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "delivery" ? "active" : ""}`}
            onClick={() => setActiveSection("delivery")}
          >
            🛵 Delivery Fleet
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "orders" ? "active" : ""}`}
            onClick={() => setActiveSection("orders")}
          >
            📦 Global Orders ({orders.length})
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "customers" ? "active" : ""}`}
            onClick={() => setActiveSection("customers")}
          >
            👥 User Directory ({users.length})
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "promotions" ? "active" : ""}`}
            onClick={() => setActiveSection("promotions")}
          >
            🏷️ Promo Campaigns
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "finance" ? "active" : ""}`}
            onClick={() => setActiveSection("finance")}
          >
            💳 Commission & Ledger
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "subscriptions" ? "active" : ""}`}
            onClick={() => setActiveSection("subscriptions")}
          >
            📜 Partner Plans & Subscriptions
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "geo" ? "active" : ""}`}
            onClick={() => setActiveSection("geo")}
          >
            🌐 City Zones & Tax Settings
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "reviews" ? "active" : ""}`}
            onClick={() => setActiveSection("reviews")}
          >
            ⭐ Review Moderation
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "roles" ? "active" : ""}`}
            onClick={() => setActiveSection("roles")}
          >
            🔐 Roles & RBAC
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "audit" ? "active" : ""}`}
            onClick={() => setActiveSection("audit")}
          >
            📋 Audit Logs
          </button>
          <button
            className={`admin-nav-btn ${activeSection === "support" ? "active" : ""}`}
            onClick={() => setActiveSection("support")}
          >
            🎧 Support Desk ({tickets.filter((t) => t.status === "OPEN").length})
          </button>
        </nav>
      </div>

      {/* Main Panel */}
      <div className="admin-main-panel">
        {/* ======================================================== */}
        {/* SECTION 1: DASHBOARD */}
        {/* ======================================================== */}
        {activeSection === "dashboard" && (
          <div>
            <div className="admin-view-header">
              <h1>Platform Performance Metrics</h1>
              <p>Real-time analytics across all multi-vendor outlets, delivery zones, and customer cohorts.</p>
            </div>

            <div className="admin-metric-cards">
              <div className="metric-box">
                <span>Gross Merchandise Value (GMV)</span>
                <h2>₹{overview?.gmv || "24,850.00"}</h2>
                <small className="trend-pos">+22.4% this week</small>
              </div>
              <div className="metric-box">
                <span>Platform Commission Take</span>
                <h2>₹{overview?.platformCommission || "3,727.50"}</h2>
                <small className="trend-pos">15% net take rate</small>
              </div>
              <div className="metric-box">
                <span>Active Partner Outlets</span>
                <h2>{restaurants.length || 4}</h2>
                <small>100% operational uptime</small>
              </div>
              <div className="metric-box">
                <span>Total Orders Processed</span>
                <h2>{orders.length}</h2>
                <small className="trend-pos">98.2% fulfillment rate</small>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 2: RESTAURANTS */}
        {/* ======================================================== */}
        {activeSection === "restaurants" && (
          <div>
            <div className="admin-view-header">
              <h1>Restaurant Merchant Directory & Governance</h1>
              <p>Approve onboarding, configure commission rates, or suspend non-compliant kitchens.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Cuisine</th>
                  <th>Rating</th>
                  <th>Commission Rate</th>
                  <th>Status</th>
                  <th>Governance Action</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.name}</strong>
                      <br />
                      <small>{r.slug}</small>
                    </td>
                    <td>{r.cuisine}</td>
                    <td>★ {r.rating} ({r.review_count || 320})</td>
                    <td><strong>{r.commission_rate || 15}%</strong></td>
                    <td>
                      <span className={`badge-active ${r.is_active === false ? "badge-inactive" : ""}`}>
                        {r.is_active === false ? "Suspended" : "Operational"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn-action-small ${r.is_active === false ? "btn-unblock" : "btn-suspend"}`}
                        onClick={() => handleToggleRestaurantStatus(r.id)}
                      >
                        {r.is_active === false ? "Reactivate" : "Suspend Outlet"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 3: DELIVERY FLEET */}
        {/* ======================================================== */}
        {activeSection === "delivery" && (
          <div>
            <div className="admin-view-header">
              <h1>Delivery Fleet Operations Monitor</h1>
              <p>Rider telemetry, compliance verification status, and active delivery assignments.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Rider Name</th>
                  <th>Vehicle Model</th>
                  <th>Rating</th>
                  <th>KYC Status</th>
                  <th>Availability</th>
                  <th>Current Task</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { id: 1, name: "Alex Thunder", vehicle: "Hero Electric Flash (KA 03 EV 4892)", rating: "4.9★", kyc: "Verified", duty: "On Duty", task: "Delivering Order #1" },
                  { id: 2, name: "Kiran Rao", vehicle: "Ather 450X (KA 04 EL 9912)", rating: "4.8★", kyc: "Verified", duty: "On Duty", task: "Idle in Indiranagar Zone" },
                  { id: 3, name: "Samir Khan", vehicle: "TVS iQube (KA 01 EV 1029)", rating: "4.95★", kyc: "Verified", duty: "Off Duty", task: "Shift ended" },
                ].map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.vehicle}</td>
                    <td>{d.rating}</td>
                    <td><span className="badge-active">✓ {d.kyc}</span></td>
                    <td><span className={`badge-role ${d.duty === "On Duty" ? "customer" : "admin"}`}>● {d.duty}</span></td>
                    <td>{d.task}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 4: GLOBAL ORDERS */}
        {/* ======================================================== */}
        {activeSection === "orders" && (
          <div>
            <div className="admin-view-header">
              <h1>Global Orders Telemetry & Dispute Resolution</h1>
              <p>Search, filter across all status stages, and inspect customer handover OTPs.</p>
            </div>

            {/* Orders Controls */}
            <div className="orders-admin-controls">
              <input
                type="text"
                placeholder="Search by Order #, customer name, or address..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="admin-search-input"
              />

              <div className="status-filter-pills">
                {["ALL", "NEW", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "DELIVERED", "CANCELLED"].map(
                  (st) => (
                    <button
                      key={st}
                      className={`filter-pill ${orderFilter === st ? "active" : ""}`}
                      onClick={() => setOrderFilter(st)}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Address & Phone</th>
                  <th>Amount & Payment</th>
                  <th>Status</th>
                  <th>OTP</th>
                  <th>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>#{o.id}</strong>
                      {o.order_number && <><br /><small style={{ color: "#888" }}>{o.order_number}</small></>}
                    </td>
                    <td><strong>{o.first_name} {o.last_name}</strong><br /><small>{o.email}</small></td>
                    <td>{o.address}, {o.city}<br /><small>{o.phone}</small></td>
                    <td>
                      <strong>₹{o.total_amount}</strong>
                      <br />
                      <small style={{ color: o.payment_status === "Paid" ? "#2e7d32" : "#e65100" }}>
                        {o.payment_method} ({o.payment_status || "Pending"})
                      </small>
                    </td>
                    <td><span className={`badge-status-order status-${(o.status || "").toLowerCase()}`}>{o.status}</span></td>
                    <td><code>{o.delivery_otp || "4821"}</code></td>
                    <td>
                      <select
                        style={{ padding: "4px 8px", borderRadius: "6px", fontSize: "12px", border: "1px solid #ccc" }}
                        value={o.status}
                        onChange={(e) => handleAdminStatusOverride(o.id, e.target.value)}
                      >
                        <option value="NEW_ORDER">NEW_ORDER</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="PREPARING">PREPARING</option>
                        <option value="READY_FOR_PICKUP">READY_FOR_PICKUP</option>
                        <option value="PICKED_UP">PICKED_UP</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "24px" }}>
                      No orders match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 5: CUSTOMER USERS */}
        {/* ======================================================== */}
        {activeSection === "customers" && (
          <div>
            <div className="admin-view-header">
              <h1>Platform Users & RBAC Roles</h1>
              <p>Manage customer profiles, loyalty wallets, and administrative role assignments.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Wallet Balance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.phone || "+91 98765 43210"}</td>
                    <td><span className={`badge-role ${u.role}`}>{u.role}</span></td>
                    <td>₹{u.wallet_balance || 0}</td>
                    <td>
                      <button
                        className={`btn-action-small ${u.is_blocked ? "btn-unblock" : "btn-suspend"}`}
                        onClick={() => handleToggleUserBlock(u.id)}
                      >
                        {u.is_blocked ? "Unblock User" : "Block User"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 6: PROMOTIONS */}
        {/* ======================================================== */}
        {activeSection === "promotions" && (
          <div>
            <div className="admin-view-header">
              <h1>Promotional Campaigns & Platform Vouchers</h1>
              <p>Create sitewide coupons to drive volume across customer onboarding.</p>
            </div>

            <form className="promo-create-form" onSubmit={handleCreatePromo}>
              <h3>Create New Coupon</h3>
              <div className="promo-inputs">
                <input
                  type="text"
                  placeholder="CODE (e.g. MEGA50)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  required
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={promoDesc}
                  onChange={(e) => setPromoDesc(e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Discount %"
                  value={discountVal}
                  onChange={(e) => setDiscountVal(e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Min Order (₹)"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  required
                />
                <button type="submit" className="btn-add-promo">+ Launch Coupon</button>
              </div>
            </form>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((p) => (
                  <tr key={p.id}>
                    <td><code>{p.code}</code></td>
                    <td>{p.description}</td>
                    <td>{p.discount_val}% OFF</td>
                    <td>₹{p.min_order_val}</td>
                    <td><span className="badge-active">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 7: FINANCE */}
        {/* ======================================================== */}
        {activeSection === "finance" && (
          <div>
            <div className="admin-view-header">
              <h1>Platform Financial Settlement Ledger</h1>
              <p>Platform commission automatically deducted from merchant settlements.</p>
            </div>

            <div className="finance-ledger-card">
              <h3>Net Revenue Summary</h3>
              <div className="ledger-stats">
                <div className="ledger-stat">
                  <span>Gross Platform GMV:</span>
                  <strong>₹{overview?.gmv || "24,850.00"}</strong>
                </div>
                <div className="ledger-stat">
                  <span>Merchant Disbursements (85%):</span>
                  <strong>₹{((overview?.gmv || 24850) * 0.85).toFixed(2)}</strong>
                </div>
                <div className="ledger-stat highlight">
                  <span>Net Platform Commission Profit (15%):</span>
                  <strong>₹{overview?.platformCommission || "3,727.50"}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 8: PARTNER SUBSCRIPTIONS */}
        {/* ======================================================== */}
        {activeSection === "subscriptions" && (
          <div>
            <div className="admin-view-header">
              <h1>Restaurant Partner Subscription Tiers</h1>
              <p>Tiered plans offering reduced commission rates and priority fleet dispatching.</p>
            </div>

            <div className="subscription-plans-grid">
              {subscriptionPlans.map((plan) => (
                <div key={plan.id} className="plan-card">
                  <h3>{plan.name}</h3>
                  <div className="plan-fee">{plan.fee}</div>
                  <div className="plan-comm">
                    <span>Commission Take:</span>
                    <strong>{plan.commission}</strong>
                  </div>
                  <p className="plan-features">{plan.features}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 9: GEOGRAPHICAL ZONES & TAX */}
        {/* ======================================================== */}
        {activeSection === "geo" && (
          <div className="geo-tax-view">
            <div className="admin-view-header">
              <h1>Geographical Delivery Zones & Tax Configuration</h1>
              <p>Define operational radius per metro zone and specify national GST compliance rates.</p>
            </div>

            <div className="tax-config-card">
              <h3>🏛️ Tax Settings (GST Compliance)</h3>
              <div className="tax-inputs-row">
                <div>
                  <label>Food Items GST Rate (%):</label>
                  <input
                    type="number"
                    value={foodGstRate}
                    onChange={(e) => setFoodGstRate(e.target.value)}
                  />
                </div>
                <div>
                  <label>Platform Service Fee GST Rate (%):</label>
                  <input
                    type="number"
                    value={platformFeeTax}
                    onChange={(e) => setPlatformFeeTax(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="btn-save-tax"
                  onClick={() => alert(`Tax configurations updated to ${foodGstRate}% Food GST.`)}
                >
                  Save Tax Rules
                </button>
              </div>
            </div>

            <h3 style={{ marginTop: "24px" }}>Active Metro Delivery Zones</h3>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Service Zone</th>
                  <th>Max Delivery Radius</th>
                  <th>Base Delivery Fee</th>
                  <th>Zone Status</th>
                </tr>
              </thead>
              <tbody>
                {serviceZones.map((z) => (
                  <tr key={z.id}>
                    <td><strong>{z.city}</strong></td>
                    <td>{z.zone}</td>
                    <td>{z.deliveryRadiusKm} km</td>
                    <td>₹{z.baseDeliveryFee}.00</td>
                    <td><span className="badge-active">● {z.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 10: REVIEW MODERATION */}
        {/* ======================================================== */}
        {activeSection === "reviews" && (
          <div>
            <div className="admin-view-header">
              <h1>Customer Review & Sentiment Moderation</h1>
              <p>Moderate spam or abusive reviews to preserve restaurant brand reputation.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Author</th>
                  <th>Restaurant</th>
                  <th>Rating</th>
                  <th>Review Comment</th>
                  <th>Status</th>
                  <th>Moderation Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminReviews.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.author}</strong></td>
                    <td>{r.restaurant}</td>
                    <td>★ {r.rating}</td>
                    <td>"{r.comment}"</td>
                    <td>
                      <span className={`badge-active ${r.status === "Flagged" ? "badge-inactive" : ""}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="mod-actions">
                        <button
                          className="btn-mod-approve"
                          onClick={() => handleModerateReview(r.id, "Approved")}
                        >
                          ✓ Approve
                        </button>
                        <button
                          className="btn-mod-flag"
                          onClick={() => handleModerateReview(r.id, "Flagged")}
                        >
                          🚩 Flag / Hide
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 11: ROLES & RBAC */}
        {/* ======================================================== */}
        {activeSection === "roles" && (
          <div>
            <div className="admin-view-header">
              <h1>Role-Based Access Control (RBAC) Matrix</h1>
              <p>Define permissions for platform administrators, city operations, and customer support.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Platform Role</th>
                  <th>Description</th>
                  <th>Permissions</th>
                  <th>Assigned Users</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { role: "Super Admin", desc: "Full root access across all financial, user, and tenant configurations.", perms: "ALL (*)", count: 2 },
                  { role: "City Ops Manager", desc: "Manages regional dispatch, rider fleet KYC, and restaurant onboarding.", perms: "READ/WRITE (Fleet, Merchants)", count: 5 },
                  { role: "Support Desk Agent", desc: "Resolves customer complaints, process order refunds and chats.", perms: "READ/WRITE (Disputes, Orders)", count: 12 },
                  { role: "Finance Auditor", desc: "Read-only access to transaction ledger, taxes, and bank transfers.", perms: "READ (Ledger, Settlements)", count: 3 },
                ].map((rb) => (
                  <tr key={rb.role}>
                    <td><strong>{rb.role}</strong></td>
                    <td>{rb.desc}</td>
                    <td><code>{rb.perms}</code></td>
                    <td><strong>{rb.count} members</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 12: AUDIT LOGS */}
        {/* ======================================================== */}
        {activeSection === "audit" && (
          <div>
            <div className="admin-view-header">
              <h1>Platform Security & Audit Event Logs</h1>
              <p>Immutable log of administrative interventions and critical state mutations.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Log #</th>
                  <th>Event Action</th>
                  <th>Actor Admin</th>
                  <th>Target Details</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>#{log.id}</td>
                    <td><code>{log.action}</code></td>
                    <td>{log.admin}</td>
                    <td>{log.target}</td>
                    <td><small>{log.time}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* SECTION 13: SUPPORT DESK */}
        {/* ======================================================== */}
        {activeSection === "support" && (
          <div>
            <div className="admin-view-header">
              <h1>Customer Support Desk & Disputes</h1>
              <p>Resolve escalated customer tickets, missing delivery queries, and refunds.</p>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>{t.subject}</td>
                    <td>{t.priority}</td>
                    <td><span className={`badge-ticket ${t.status.toLowerCase()}`}>{t.status}</span></td>
                    <td>
                      {t.status === "OPEN" && (
                        <button
                          className="btn-resolve"
                          onClick={() => handleResolveTicket(t.id)}
                        >
                          ✓ Resolve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: "20px" }}>
                      No open customer disputes. All tickets resolved!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminControlCenter;
