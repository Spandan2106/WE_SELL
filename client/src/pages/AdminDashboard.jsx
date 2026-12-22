import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage";
import ConfirmModal from "../components/ConfirmModal";
import { API_URL, formatINR } from "../config/api";
import { STORE_CATEGORIES } from "../utils/productImages";
import { PackageIcon, PlusIcon, TrashIcon } from "../components/ui/Icons";
import "./AdminDashboard.css";

const EMPTY_PRODUCT = {
  name: "",
  price: "",
  category: "",
  description: "",
  imageUrl: "",
  stock: "",
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const getConfig = useCallback(() => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        axios.get(`${API_URL}/api/products`),
        axios.get(`${API_URL}/api/admin/orders`, getConfig()).catch(() => ({ data: [] })),
      ]);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setOrders(Array.isArray(ordRes.data) ? ordRes.data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [getConfig]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/api/admin/products`, newProduct, getConfig());
      toast.success("Product added successfully");
      setNewProduct(EMPTY_PRODUCT);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding product");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/api/admin/products/${deleteTarget._id}`, getConfig());
      toast.success("Product deleted");
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error deleting product");
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`${API_URL}/api/admin/orders/${id}`, { status }, getConfig());
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
      toast.success(`Order status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating status");
    }
  };

  const totalOrderValue = orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

  return (
    <div className="container admin-page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage store catalog products and customer order fulfillment.</p>
        </div>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-label">Products</div>
          <div className="admin-stat-value">{products.length}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Orders</div>
          <div className="admin-stat-value">{orders.length}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Order Volume</div>
          <div className="admin-stat-value">{formatINR(totalOrderValue)}</div>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "products"}
          className={`admin-tab ${activeTab === "products" ? "active" : ""}`}
          onClick={() => setActiveTab("products")}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "orders"}
          className={`admin-tab ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Orders ({orders.length})
        </button>
      </div>

      {activeTab === "products" ? (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <section className="surface-card surface-card-padded">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Add New Product</h2>
            <form onSubmit={handleAddProduct} className="admin-form-grid">
              <div>
                <label htmlFor="admin-name">Product Name</label>
                <input
                  id="admin-name"
                  type="text"
                  placeholder="Product name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-price">Price (₹)</label>
                <input
                  id="admin-price"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-cat">Category</label>
                <select
                  id="admin-cat"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  required
                >
                  <option value="">Select category</option>
                  {STORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admin-stock">Stock Quantity</label>
                <input
                  id="admin-stock"
                  type="number"
                  min="0"
                  placeholder="10"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-full">
                <label htmlFor="admin-img">Image URL (optional)</label>
                <input
                  id="admin-img"
                  type="text"
                  placeholder="https://..."
                  value={newProduct.imageUrl}
                  onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                />
              </div>

              <div className="admin-form-full">
                <label htmlFor="admin-desc">Description</label>
                <textarea
                  id="admin-desc"
                  rows={3}
                  placeholder="Product highlights and specifications..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              <div className="admin-form-full">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <PlusIcon size={16} />
                  {submitting ? "Adding Product..." : "Add Product"}
                </button>
              </div>
            </form>
          </section>

          {loading ? (
            <p style={{ color: "var(--text-muted)" }}>Loading products...</p>
          ) : products.length === 0 ? (
            <div className="state-card">
              <div className="state-icon"><PackageIcon size={24} /></div>
              <h3>No products found</h3>
              <p>Add your first product using the form above.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th style={{ textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div className="admin-product-cell">
                          <div className="admin-product-thumb">
                            <ProductImage product={p} alt={p.name} />
                          </div>
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td className="tabular">{formatINR(p.price)}</td>
                      <td>
                        <span
                          className={`badge ${
                            p.stock === 0
                              ? "badge-danger"
                              : p.stock < 5
                                ? "badge-warning"
                                : "badge-success"
                          }`}
                        >
                          {p.stock ?? "—"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(p)}
                        >
                          <TrashIcon size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : loading ? (
        <p style={{ color: "var(--text-muted)" }}>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="state-card">
          <div className="state-icon"><PackageIcon size={24} /></div>
          <h3>No orders found</h3>
          <p>Customer orders will appear here once placed.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>#{order._id?.substring(0, 8)}</strong>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : ""}
                    </div>
                  </td>
                  <td>
                    <div>{order.user?.name || "Customer"}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {order.user?.email || ""}
                    </div>
                  </td>
                  <td style={{ maxWidth: "260px", fontSize: "0.84rem" }}>
                    {(order.orderItems || [])
                      .map((item) => `${item.name} ×${item.qty || 1}`)
                      .join(", ")}
                  </td>
                  <td className="tabular" style={{ fontWeight: 600 }}>
                    {formatINR(order.totalPrice || 0)}
                  </td>
                  <td>
                    <select
                      value={order.status || "Processing"}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      style={{ minWidth: "140px" }}
                      aria-label={`Status for order ${order._id}`}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Product?"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name || ""}" from the catalog?`}
        confirmText="Delete Product"
        danger
        loading={deleting}
        onConfirm={confirmDeleteProduct}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}