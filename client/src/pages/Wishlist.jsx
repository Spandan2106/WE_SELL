import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import AccountLayout from "../components/AccountLayout";
import ProductCard from "../components/ProductCard";
import { ProductCardSkeleton } from "../components/Skeleton";
import { API_URL } from "../config/api";
import { HeartIcon, LockIcon, TrashIcon } from "../components/ui/Icons";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data } = await axios.get(`${API_URL}/api/auth/wishlist`, config);
        setWishlist(Array.isArray(data) ? data.filter(Boolean) : []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load wishlist.");
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [token]);

  const removeFromWishlist = async (productId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.put(`${API_URL}/api/auth/wishlist`, { productId }, config);
      setWishlist(Array.isArray(data) ? data.filter(Boolean) : []);
      toast.success("Removed from wishlist");
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please sign in again.");
      } else {
        toast.error(err.response?.data?.message || "Error removing from wishlist");
      }
    }
  };

  if (!token) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon"><LockIcon size={24} /></div>
          <h2>Sign in to view your wishlist</h2>
          <p>Save your favorite products to revisit them anytime.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>My Wishlist</h1>
          <p>
            {wishlist.length === 0
              ? "Products you save for later appear here."
              : `${wishlist.length} saved ${wishlist.length === 1 ? "item" : "items"}`}
          </p>
        </div>
        <Link to="/shop" className="btn btn-secondary btn-sm">
          Explore Shop
        </Link>
      </div>

      {loading ? (
        <div className="product-grid">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      ) : error ? (
        <div className="auth-alert error">{error}</div>
      ) : wishlist.length === 0 ? (
        <div className="state-card" style={{ marginTop: "1rem" }}>
          <div className="state-icon"><HeartIcon size={24} /></div>
          <h2>Your wishlist is empty</h2>
          <p>Browse our catalog and tap the wishlist button on any product you like.</p>
          <Link to="/shop" className="btn btn-primary">Go Shopping</Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              extraAction={
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => removeFromWishlist(product._id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  title="Remove from wishlist"
                  style={{ padding: "0.48rem 0.6rem" }}
                >
                  <TrashIcon size={14} />
                </button>
              }
            />
          ))}
        </div>
      )}
    </AccountLayout>
  );
}