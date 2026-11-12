import React, { useEffect, useState } from "react";
import {
  HiMagnifyingGlass,
  HiArrowPath,
} from "react-icons/hi2";

import AdminBackButton from "./AdminBackButton";
import "./AdminPages.css";
import { getOrders, updateOrderStatus } from "./api";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getOrders();
      setOrders(Array.isArray(data) ? data : data?.orders || []);
    } catch (err) {
      console.error("Error loading orders:", err);
      setError("Could not load orders from backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error(err);
      alert("Error updating order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const query = search.toLowerCase();
    const fullName = `${order.first_name || ""} ${order.last_name || ""}`.toLowerCase();
    const matchesSearch =
      fullName.includes(query) ||
      (order.email && order.email.toLowerCase().includes(query)) ||
      (order.phone && order.phone.includes(query)) ||
      String(order.id).includes(query);

    const matchesStatus =
      statusFilter === "All Status" ||
      order.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalOrders = orders.length;
  const preparingCount = orders.filter((o) => o.status === "Preparing").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const pendingCount = orders.filter((o) => o.status === "Pending" || !o.status).length;

  return (
    <div className="admin-page">
      {/* Back to Dashboard */}
      <AdminBackButton />

      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <span>ORDER MANAGEMENT</span>
          <h1>Customer Orders</h1>
          <p>Track, manage, and update live customer orders.</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="refresh-btn"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 16px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <HiArrowPath /> Refresh Orders
        </button>
      </div>

      {/* Stats */}
      <div className="page-stats">
        <div>
          <small>Total Orders</small>
          <strong>{totalOrders}</strong>
        </div>

        <div>
          <small>Pending</small>
          <strong>{pendingCount}</strong>
        </div>

        <div>
          <small>Preparing</small>
          <strong>{preparingCount}</strong>
        </div>

        <div>
          <small>Delivered</small>
          <strong>{deliveredCount}</strong>
        </div>
      </div>

      {/* Orders Table */}
      <div className="admin-table-card">
        {/* Toolbar */}
        <div className="table-toolbar">
          <div className="table-search">
            <HiMagnifyingGlass />
            <input
              type="text"
              placeholder="Search by order ID, name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-scroll">
          {loading ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              Loading orders from database...
            </div>
          ) : error ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#ef4444" }}>
              {error}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              No orders found matching your search.
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>#{order.id}</strong>
                    </td>

                    <td>
                      <strong>
                        {order.first_name} {order.last_name}
                      </strong>
                    </td>

                    <td>
                      <div>{order.email}</div>
                      <small style={{ color: "#64748b" }}>{order.phone}</small>
                    </td>

                    <td>
                      <small>
                        {order.address}, {order.city}
                      </small>
                    </td>

                    <td>
                      <strong>₹{Number(order.total_amount || 0).toFixed(2)}</strong>
                    </td>

                    <td>
                      <span style={{ fontSize: "12px", fontWeight: 600 }}>
                        {order.payment_method || "COD"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status ${String(order.status || "pending")
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <select
                        value={order.status || "Pending"}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          fontSize: "12px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;