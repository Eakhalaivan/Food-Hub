import React, { useEffect, useState } from "react";
import {
  HiMagnifyingGlass,
  HiTrash,
} from "react-icons/hi2";

import "./AdminPages.css";
import AdminBackButton from "./AdminBackButton";
import { getUsers, deleteUser } from "./api";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading users:", err);
      setError("Could not load users from backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}"?`)) {
      return;
    }

    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      alert("Error deleting user.");
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    const matchesSearch =
      (user.name && user.name.toLowerCase().includes(query)) ||
      (user.email && user.email.toLowerCase().includes(query)) ||
      (user.phone && user.phone.includes(query));

    const matchesRole =
      roleFilter === "All" ||
      user.role?.toLowerCase() === roleFilter.toLowerCase();

    return matchesSearch && matchesRole;
  });

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role?.toLowerCase() === "admin").length;
  const customerCount = users.filter((u) => u.role?.toLowerCase() === "user").length;

  return (
    <div className="admin-page">
      {/* =========================
          BACK TO DASHBOARD
      ========================= */}
      <AdminBackButton />

      {/* =========================
          HEADER
      ========================= */}
      <div className="admin-page-header">
        <div>
          <span>USER MANAGEMENT</span>
          <h1>Users & Administrators</h1>
          <p>View registered customers and manage administrator accounts.</p>
        </div>
      </div>

      {/* =========================
          STATS
      ========================= */}
      <div className="page-stats">
        <div>
          <small>Total Accounts</small>
          <strong>{totalUsers}</strong>
        </div>

        <div>
          <small>Administrators</small>
          <strong>{adminCount}</strong>
        </div>

        <div>
          <small>Customers</small>
          <strong>{customerCount}</strong>
        </div>
      </div>

      {/* =========================
          USER TABLE
      ========================= */}
      <div className="admin-table-card">
        {/* TOOLBAR */}
        <div className="table-toolbar">
          <div className="table-search">
            <HiMagnifyingGlass />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="table-scroll">
          {loading ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              Loading users from database...
            </div>
          ) : error ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#ef4444" }}>
              {error}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={{ padding: "30px", textAlign: "center", color: "#64748b" }}>
              No users found matching your search.
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>

                    <td>
                      <div className="user-name">
                        <div className="user-avatar">
                          {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email}</td>
                    <td>{user.phone || "—"}</td>

                    <td>
                      <span
                        className={
                          user.role?.toLowerCase() === "admin"
                            ? "role admin-role"
                            : "role user-role"
                        }
                      >
                        {user.role?.toLowerCase() === "admin" ? "🛡️ Admin" : "👤 User"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="delete-btn"
                          title="Delete User"
                          onClick={() => handleDeleteUser(user.id, user.name)}
                        >
                          <HiTrash />
                        </button>
                      </div>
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

export default AdminUsers;