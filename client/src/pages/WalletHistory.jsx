import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import AccountLayout from "../components/AccountLayout";
import { API_URL, formatINR } from "../config/api";
import { DownloadIcon, WalletIcon } from "../components/ui/Icons";

export default function WalletHistory() {
  const [view, setView] = useState("orders");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Wallet");
  const [totalSpent, setTotalSpent] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, fetchUser } = useAuth();
  const { items, address, total } = location.state || {};

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        let url = `${API_URL}/api/orders/my-orders?page=${page}`;
        if (paymentMethod !== "ALL") {
          url += `&paymentMethod=${encodeURIComponent(paymentMethod)}`;
        }
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;
        const { data } = await axios.get(url, config);

        setTransactions(data.orders || []);
        setPage(data.page || 1);
        setPages(data.pages || 1);
        setTotalSpent(data.totalSpent || 0);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load wallet history");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [page, startDate, endDate, paymentMethod]);

  const handleDownloadReceipt = (order) => {
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt - ${order._id}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 28px; color: #0f172a; max-width: 600px; margin: 0 auto; }
    .header { border-bottom: 1px solid #e5e7eb; padding-bottom: 14px; margin-bottom: 20px; }
    .item { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; }
    .total { font-weight: bold; font-size: 18px; text-align: right; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="header">
    <h2>WE_SELL Payment Receipt</h2>
    <p>Transaction ID: ${order.paymentResult?.id || "N/A"}</p>
    <p>Date: ${new Date(order.createdAt).toLocaleString("en-IN")}</p>
  </div>
  <p><strong>Order ID:</strong> ${order._id}</p>
  <p><strong>Payment Method:</strong> ${order.paymentMethod || "Wallet"}</p>
  <h3>Items</h3>
  ${(order.orderItems || [])
    .map(
      (item) =>
        `<div class="item"><span>${item.name} (×${item.qty || 1})</span><span>${formatINR((item.price || 0) * (item.qty || 1))}</span></div>`
    )
    .join("")}
  <div class="total">Total: ${formatINR(order.totalPrice || 0)}</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `receipt_${order._id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded");
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error("No transactions to export");
      return;
    }

    const headers = ["Transaction ID", "Date", "Order ID", "Payment Method", "Items", "Total Amount"];
    const rows = transactions.map((order) => [
      order.paymentResult?.id || "N/A",
      new Date(order.createdAt).toLocaleDateString("en-IN"),
      order._id,
      order.paymentMethod || "",
      `"${(order.orderItems || []).map((i) => `${(i.name || "").replace(/"/g, '""')} (x${i.qty || 1})`).join("; ")}"`,
      order.totalPrice || 0,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "wallet_transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const ledger = [...(user?.walletHistory || [])].reverse();

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>Wallet History</h1>
          <p>Review wallet order payments and your full credit/debit ledger.</p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {view === "orders" && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
              <DownloadIcon size={14} /> Export CSV
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (items) navigate("/wallet-pay", { state: { items, address, total } });
              else navigate("/wallet");
            }}
          >
            Back to Wallet
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <button
          type="button"
          className={`btn btn-sm ${view === "orders" ? "btn-dark" : "btn-secondary"}`}
          onClick={() => setView("orders")}
        >
          Order Payments
        </button>
        <button
          type="button"
          className={`btn btn-sm ${view === "ledger" ? "btn-dark" : "btn-secondary"}`}
          onClick={() => setView("ledger")}
        >
          Wallet Ledger ({ledger.length})
        </button>
      </div>

      {view === "ledger" ? (
        <div className="surface-card surface-card-padded">
          {ledger.length === 0 ? (
            <p style={{ color: "var(--text-muted)", margin: 0 }}>No ledger entries yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {ledger.map((tx, idx) => (
                <div
                  key={tx._id || `${tx.date}-${idx}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.85rem 0",
                    borderBottom: idx === ledger.length - 1 ? "none" : "1px solid var(--border)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500 }}>{tx.description}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {tx.date ? new Date(tx.date).toLocaleDateString("en-IN") : ""}
                    </div>
                  </div>
                  <div
                    className="tabular"
                    style={{
                      fontWeight: 700,
                      color: tx.type === "credit" ? "var(--success)" : "var(--danger)",
                    }}
                  >
                    {tx.type === "credit" ? "+" : "−"}
                    {formatINR(tx.amount || 0)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div
            className="surface-card surface-card-padded"
            style={{
              display: "flex",
              gap: "0.85rem",
              alignItems: "flex-end",
              flexWrap: "wrap",
              marginBottom: "1.25rem",
            }}
          >
            <div style={{ minWidth: "180px" }}>
              <label htmlFor="wh-method">Payment Method</label>
              <select
                id="wh-method"
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setPage(1);
                }}
              >
                <option value="Wallet">Wallet</option>
                <option value="We Sell Pay Balance">We Sell Pay Balance (Legacy)</option>
                <option value="ALL">All Methods</option>
              </select>
            </div>
            <div>
              <label htmlFor="wh-start">From</label>
              <input
                id="wh-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <label htmlFor="wh-end">To</label>
              <input
                id="wh-end"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setPage(1);
                }}
              >
                Clear Dates
              </button>
            )}
          </div>

          <div
            className="surface-card"
            style={{
              padding: "1rem 1.25rem",
              marginBottom: "1.25rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "var(--primary-soft)",
              borderColor: "var(--primary-border)",
            }}
          >
            <span style={{ fontWeight: 500, color: "var(--primary)" }}>Total Spent</span>
            <strong className="tabular" style={{ fontSize: "1.2rem", color: "var(--primary)" }}>
              {formatINR(totalSpent)}
            </strong>
          </div>

          {loading ? (
            <p style={{ color: "var(--text-muted)" }}>Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <div className="state-card" style={{ marginTop: "1rem" }}>
              <div className="state-icon"><WalletIcon size={24} /></div>
              <h2>No matching orders found</h2>
              <p>Try switching the payment method filter or viewing the full Wallet Ledger tab.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "0.9rem" }}>
              {transactions.map((order) => (
                <article key={order._id} className="surface-card surface-card-padded">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                      marginBottom: "0.65rem",
                    }}
                  >
                    <strong style={{ fontSize: "0.92rem" }}>
                      Order #{order._id?.substring(0, 10)}
                    </strong>
                    <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                      <div>Method: {order.paymentMethod || "Wallet"}</div>
                      <div style={{ color: "var(--text-muted)", marginTop: "0.2rem" }}>
                        {(order.orderItems || []).map((i) => i.name).join(", ")}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <strong className="tabular" style={{ color: "var(--danger)" }}>
                        −{formatINR(order.totalPrice || 0)}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDownloadReceipt(order)}
                      >
                        <DownloadIcon size={13} /> Receipt
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {pages > 1 && (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", marginTop: "0.75rem" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: "0.88rem" }}>Page {page} of {pages}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPage((p) => Math.min(pages, p + 1))}
                    disabled={page === pages}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </AccountLayout>
  );
}