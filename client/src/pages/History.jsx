import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { QRCodeCanvas } from "qrcode.react";
import Skeleton from "../components/Skeleton";
import AccountLayout from "../components/AccountLayout";
import ConfirmModal from "../components/ConfirmModal";
import { API_URL, formatINR } from "../config/api";
import { DownloadIcon, LockIcon, PackageIcon, SearchIcon } from "../components/ui/Icons";

export default function History() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [confirmState, setConfirmState] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data: responseData } = await axios.get(
          `${API_URL}/api/orders/my-orders?page=${page}&keyword=${encodeURIComponent(keyword)}&t=${Date.now()}`,
          config
        );
        setOrders(responseData.orders || []);
        setPage(responseData.page || 1);
        setPages(responseData.pages || 1);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    const debounceFetch = setTimeout(fetchOrders, 300);
    return () => clearTimeout(debounceFetch);
  }, [page, keyword]);

  const executeConfirmAction = async () => {
    if (!confirmState) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (confirmState.type === "cancel") {
        await axios.put(`${API_URL}/api/orders/${confirmState.orderId}/cancel`, {}, config);
        setOrders((prev) =>
          prev.map((o) =>
            o._id === confirmState.orderId ? { ...o, status: "Cancelled" } : o
          )
        );
        toast.success("Order cancelled successfully");
      } else if (confirmState.type === "delete") {
        await axios.delete(`${API_URL}/api/orders/${confirmState.orderId}`, config);
        setOrders((prev) => prev.filter((o) => o._id !== confirmState.orderId));
        toast.success("Order deleted successfully");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    } finally {
      setActionLoading(false);
      setConfirmState(null);
    }
  };

  const handleMarkPaid = async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`${API_URL}/api/orders/${orderId}/pay`, {}, config);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, isPaid: true, paidAt: new Date().toISOString() } : o
        )
      );
      toast.success("Order marked as paid");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mark as paid");
    }
  };

  const generateInvoiceDoc = (order) => {
    if (!user) throw new Error("User information missing");
    const doc = new jsPDF();

    // Safely include logo if available
    try {
      doc.addImage("/logo.JPG", "JPEG", 14, 10, 24, 24);
    } catch {
      // Skip logo if image cannot be decoded in browser environment
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("WE_SELL Inc.", 195, 15, { align: "right" });
    doc.text("123 Ecom Street, Webville", 195, 21, { align: "right" });
    doc.text("contact@we_sell.com", 195, 27, { align: "right" });

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 14, 48);

    doc.setFontSize(10);
    doc.text(`Invoice #: ${order._id}`, 14, 58);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`, 14, 64);
    doc.text(`Status: ${order.isPaid ? "Paid" : "Unpaid"}`, 14, 70);

    doc.setFont("helvetica", "bold");
    doc.text("Bill To:", 14, 80);
    doc.setFont("helvetica", "normal");
    doc.text(user?.name || "Customer", 14, 86);
    doc.text(order.shippingAddress?.address || "", 14, 92);
    doc.text(
      `${order.shippingAddress?.city || ""}, ${order.shippingAddress?.postalCode || ""}`,
      14,
      98
    );

    autoTable(doc, {
      startY: 108,
      head: [["Item", "Qty", "Price", "Total"]],
      body: (order.orderItems || []).map((item) => [
        item.name,
        item.qty || 1,
        `INR ${Number(item.price || 0).toFixed(2)}`,
        `INR ${(Number(item.price || 0) * (item.qty || 1)).toFixed(2)}`,
      ]),
      theme: "striped",
      headStyles: { fillColor: [15, 23, 42] },
    });

    const finalY = doc.lastAutoTable.finalY || 130;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Total: INR ${Number(order.totalPrice || 0).toFixed(2)}`, 195, finalY + 15, {
      align: "right",
    });

    const qrCanvas = document.getElementById(`qr-${order._id}`);
    if (qrCanvas) {
      try {
        const qrImage = qrCanvas.toDataURL("image/png");
        doc.addImage(qrImage, "PNG", 170, finalY + 25, 28, 28);
        doc.setFontSize(8);
        doc.text("Scan to view order", 171, finalY + 57);
      } catch {
        // Ignore QR export error if canvas unavailable
      }
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Thank you for shopping with WE_SELL!", 14, doc.internal.pageSize.height - 10);

    return doc;
  };

  const downloadInvoice = (order) => {
    try {
      const doc = generateInvoiceDoc(order);
      doc.save(`invoice_${order._id}.pdf`);
      toast.success("Invoice downloaded");
    } catch (error) {
      toast.error(`Failed to generate invoice: ${error.message}`);
    }
  };

  const handleDownloadAll = async () => {
    if (orders.length === 0) return toast.error("No orders to download");
    const zip = new JSZip();
    const toastId = toast.loading("Generating invoices...");
    try {
      orders.forEach((order) => {
        const doc = generateInvoiceDoc(order);
        zip.file(`invoice_${order._id}.pdf`, doc.output("blob"));
      });
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "invoices.zip");
      toast.success("All invoices downloaded", { id: toastId });
    } catch (error) {
      toast.error(`Failed to download invoices: ${error.message}`, { id: toastId });
    }
  };

  const getStatusBadge = (status) => {
    if (status === "Delivered") return "badge-success";
    if (status === "Cancelled") return "badge-danger";
    if (status === "Shipped") return "badge-info";
    return "badge-warning";
  };

  if (!user) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon"><LockIcon size={24} /></div>
          <h2>Sign in to view orders</h2>
          <p>Log in to track shipments, download invoices, and manage past orders.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>Order History</h1>
          <p>Track orders, download PDF invoices, or cancel processing orders.</p>
        </div>
        {orders.length > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadAll}>
            <DownloadIcon size={15} /> Download All Invoices
          </button>
        )}
      </div>

      <div style={{ position: "relative", marginBottom: "1.25rem", maxWidth: "420px" }}>
        <span
          style={{
            position: "absolute",
            left: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            display: "inline-flex",
            color: "var(--text-muted)",
            pointerEvents: "none",
          }}
        >
          <SearchIcon size={16} />
        </span>
        <input
          type="search"
          placeholder="Search orders by product name..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          style={{ paddingLeft: "2.3rem" }}
        />
      </div>

      {loading ? (
        <div style={{ display: "grid", gap: "0.9rem" }}>
          <Skeleton height="136px" />
          <Skeleton height="136px" />
          <Skeleton height="136px" />
        </div>
      ) : orders.length === 0 ? (
        <div className="state-card" style={{ marginTop: "1rem" }}>
          <div className="state-icon"><PackageIcon size={24} /></div>
          <h2>No orders found</h2>
          <p>
            {keyword
              ? "Try a different search term to locate an order."
              : "Once you place an order, it will appear here."}
          </p>
          {!keyword && (
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          )}
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {orders.map((order) => (
            <article key={order._id} className="surface-card surface-card-padded">
              <div style={{ display: "none" }}>
                <QRCodeCanvas
                  id={`qr-${order._id}`}
                  value={`${window.location.origin}/order/${order._id}`}
                  size={128}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                  paddingBottom: "0.85rem",
                  borderBottom: "1px solid var(--border)",
                  marginBottom: "0.85rem",
                }}
              >
                <div>
                  <strong style={{ color: "var(--text-main)", fontSize: "0.95rem" }}>
                    Order #{order._id.substring(0, 10)}
                  </strong>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginLeft: "0.75rem" }}>
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`badge ${order.isPaid ? "badge-success" : "badge-danger"}`}>
                    {order.isPaid ? "Paid" : "Unpaid"}
                  </span>
                  <span className={`badge ${getStatusBadge(order.status)}`}>
                    {order.status || "Processing"}
                  </span>
                </div>
              </div>

              <div style={{ display: "grid", gap: "0.35rem", marginBottom: "1rem" }}>
                {(order.orderItems || []).map((item, idx) => (
                  <div
                    key={item._id || `${order._id}-item-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span>
                      {item.name} × {item.qty || 1}
                    </span>
                    <span className="tabular">{formatINR((item.price || 0) * (item.qty || 1))}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                  paddingTop: "0.85rem",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "1.05rem" }} className="tabular">
                  Total: {formatINR(order.totalPrice || 0)}
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => downloadInvoice(order)}
                  >
                    <DownloadIcon size={14} /> Invoice
                  </button>
                  {order.status === "Processing" && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() =>
                        setConfirmState({
                          type: "cancel",
                          orderId: order._id,
                          title: "Cancel Order?",
                          message: "Are you sure you want to cancel this order?",
                          confirmText: "Cancel Order",
                        })
                      }
                    >
                      Cancel
                    </button>
                  )}
                  {!order.isPaid && (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleMarkPaid(order._id)}
                      >
                        Mark Paid
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          setConfirmState({
                            type: "delete",
                            orderId: order._id,
                            title: "Delete Order?",
                            message: "This will permanently remove this unpaid order from your history.",
                            confirmText: "Delete",
                          })
                        }
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}

          {pages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", marginTop: "1rem" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                Page {page} of {pages}
              </span>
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

      <ConfirmModal
        open={!!confirmState}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmText={confirmState?.confirmText}
        danger
        loading={actionLoading}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </AccountLayout>
  );
}