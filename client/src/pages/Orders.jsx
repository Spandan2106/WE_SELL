import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AccountLayout from "../components/AccountLayout";
import { API_URL, formatINR } from "../config/api";
import { PackageIcon } from "../components/ui/Icons";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get(`${API_URL}/api/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.orders || [];
        setOrders(list);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load orders");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>My Orders</h1>
          <p>Quick overview of your recent purchases.</p>
        </div>
        <Link to="/history" className="btn btn-secondary btn-sm">
          Full Order History
        </Link>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)" }}>Loading orders...</p>
      ) : error ? (
        <div className="auth-alert error">{error}</div>
      ) : orders.length === 0 ? (
        <div className="state-card">
          <div className="state-icon"><PackageIcon size={24} /></div>
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <Link to="/shop" className="btn btn-primary">Browse Shop</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "0.9rem" }}>
          {orders.map((order) => (
            <div
              key={order._id}
              className="surface-card surface-card-padded"
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>Order #{order._id?.slice(0, 10)}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : ""}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span className="tabular" style={{ fontWeight: 700 }}>
                  {formatINR(order.totalPrice ?? order.totalAmount ?? 0)}
                </span>
                <span className="badge badge-neutral">{order.status || "Processing"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
