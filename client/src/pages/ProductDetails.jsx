import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
} from "react-share";
import { useCart } from "../context/CartContext";
import { API_URL, formatINR, getAuthHeaders } from "../config/api";
import ProductImage from "../components/ProductImage";
import ProductCard from "../components/ProductCard";
import Skeleton from "../components/Skeleton";
import {
  HeartIcon,
  PlusIcon,
  MinusIcon,
  StarIcon,
  TruckIcon,
  RefreshIcon,
  ChevronRightIcon,
} from "../components/ui/Icons";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [wishlisting, setWishlisting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const shareUrl = window.location.href;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        setQuantity(1);
        const res = await axios.get(`${API_URL}/api/products/${id}`);
        setProduct(res.data);
        setReviews(Array.isArray(res.data.reviews) ? res.data.reviews : []);

        if (res.data.category) {
          const relatedRes = await axios.get(
            `${API_URL}/api/products?category=${encodeURIComponent(res.data.category)}`
          );
          const related = (Array.isArray(relatedRes.data) ? relatedRes.data : [])
            .filter((p) => p._id !== id)
            .slice(0, 4);
          setRelatedProducts(related);
        }
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError(err.response?.data?.message || err.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length;
  }, [reviews]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`Added ${quantity} x ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    navigate("/checkout", {
      state: { items: [{ ...product, qty: quantity }] },
    });
  };

  const handleAddToWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to update your wishlist");
      navigate("/login");
      return;
    }
    try {
      setWishlisting(true);
      await axios.put(
        `${API_URL}/api/auth/wishlist`,
        { productId: product._id },
        { headers: getAuthHeaders() }
      );
      toast.success("Wishlist updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating wishlist");
    } finally {
      setWishlisting(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to write a review");
      navigate("/login");
      return;
    }
    try {
      setSubmittingReview(true);
      const { data } = await axios.post(
        `${API_URL}/api/products/${id}/reviews`,
        { rating: Number(rating), comment: comment.trim() },
        { headers: getAuthHeaders() }
      );
      setReviews((prev) => [...prev, data]);
      setComment("");
      setRating(5);
      toast.success("Review submitted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error submitting review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="product-details-page">
        <div className="pd-grid">
          <Skeleton height="0" style={{ paddingBottom: "100%", borderRadius: "14px" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <Skeleton width="30%" height="18px" />
            <Skeleton width="80%" height="36px" />
            <Skeleton width="40%" height="32px" />
            <Skeleton width="100%" height="96px" />
            <Skeleton width="100%" height="46px" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container">
        <div className="state-card">
          <h2>{error ? "Could not load product" : "Product not found"}</h2>
          <p>{error || "This item may have been removed from the catalogue."}</p>
          <Link to="/shop" className="btn btn-primary">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const maxQty = product.stock > 0 ? product.stock : 1;

  return (
    <div className="product-details-page animate-fade-in">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRightIcon size={14} />
        <Link to="/shop">Shop</Link>
        {product.category && (
          <>
            <ChevronRightIcon size={14} />
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
          </>
        )}
        <ChevronRightIcon size={14} />
        <span style={{ color: "var(--text-main)" }}>{product.name}</span>
      </nav>

      <div className="pd-grid">
        <div className="pd-gallery">
          <ProductImage product={product} alt={product.name} loading="eager" />
        </div>

        <div className="pd-info">
          <div className="pd-meta-top">
            {product.category && (
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="badge badge-info"
              >
                {product.category}
              </Link>
            )}
            <span className={`badge ${product.stock > 0 ? "badge-success" : "badge-danger"}`}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
            </span>
          </div>

          <h1 className="pd-title">{product.name}</h1>

          {reviews.length > 0 && (
            <div className="pd-rating-summary">
              <div className="pd-stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} size={15} filled={n <= Math.round(averageRating)} />
                ))}
              </div>
              <span>
                {averageRating.toFixed(1)} ({reviews.length} review{reviews.length === 1 ? "" : "s"})
              </span>
            </div>
          )}

          <div className="pd-price">{formatINR(product.price)}</div>

          <p className="pd-description">{product.description}</p>

          <div className="pd-qty-row">
            <span style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text-secondary)" }}>
              Quantity
            </span>
            <div className="qty-stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <MinusIcon size={14} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty || product.stock === 0}
              >
                <PlusIcon size={14} />
              </button>
            </div>
          </div>

          <div className="pd-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              Add to Cart
            </button>
            <button
              type="button"
              className="btn btn-dark btn-lg"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              Buy Now
            </button>
          </div>

          <div className="pd-secondary-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleAddToWishlist}
              disabled={wishlisting}
            >
              <HeartIcon size={16} />
              {wishlisting ? "Updating..." : "Save to Wishlist"}
            </button>

            <div className="pd-share">
              <span>Share:</span>
              <FacebookShareButton url={shareUrl} quote={product.name}>
                <FacebookIcon size={28} round />
              </FacebookShareButton>
              <TwitterShareButton url={shareUrl} title={product.name}>
                <TwitterIcon size={28} round />
              </TwitterShareButton>
              <WhatsappShareButton url={shareUrl} title={product.name} separator=" — ">
                <WhatsappIcon size={28} round />
              </WhatsappShareButton>
            </div>
          </div>

          <div className="pd-perks">
            <div className="pd-perk">
              <TruckIcon size={17} />
              <span>Free standard shipping over ₹500</span>
            </div>
            <div className="pd-perk">
              <RefreshIcon size={17} />
              <span>30-day return policy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="pd-reviews-section">
        <div>
          <h2 style={{ marginBottom: "1.25rem" }}>
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="surface-card surface-card-padded">
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                No reviews yet. Be the first to share your thoughts on this product.
              </p>
            </div>
          ) : (
            reviews.map((review, index) => (
              <div key={review._id || index} className="review-card">
                <div className="review-header">
                  <div>
                    <strong style={{ marginRight: "0.6rem" }}>{review.name}</strong>
                    <span className="pd-stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <StarIcon key={n} size={13} filled={n <= review.rating} />
                      ))}
                    </span>
                  </div>
                  <small style={{ color: "var(--text-muted)" }}>
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString()
                      : ""}
                  </small>
                </div>
                <p>{review.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="surface-card surface-card-padded">
          <h3 style={{ marginBottom: "1rem" }}>Write a Review</h3>
          <form onSubmit={submitReview}>
            <div className="form-group">
              <label htmlFor="review-rating">Rating</label>
              <select
                id="review-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="review-comment">Your Review</label>
              <textarea
                id="review-comment"
                rows={4}
                placeholder="Share what you liked or disliked about this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submittingReview}
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pd-related-section">
          <div className="section-header-row">
            <div>
              <h2>Related Products</h2>
              <p>More items from {product.category}.</p>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="section-link"
            >
              View All
            </Link>
          </div>
          <div className="product-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}