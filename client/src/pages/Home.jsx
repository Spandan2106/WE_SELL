import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config/api";
import { STORE_CATEGORIES } from "../utils/productImages";
import ProductCard from "../components/ProductCard";
import { ProductCardSkeleton } from "../components/Skeleton";
import ReviewsCarousel from "../components/ReviewsCarousel";
import {
  ArrowRightIcon,
  TruckIcon,
  ShieldIcon,
  RefreshIcon,
} from "../components/ui/Icons";
import "./Home.css";

const FEATURED_CATEGORIES = STORE_CATEGORIES.slice(0, 8);

const TESTIMONIALS = [
  { name: "John Doe", text: "Amazing service! The products are top notch and delivery was super fast.", role: "Verified Buyer" },
  { name: "Jane Smith", text: "I love the variety of items available. Will definitely shop here again.", role: "Fashion Enthusiast" },
  { name: "Mike Johnson", text: "Customer support was very helpful when I had a question about my order.", role: "Tech Enthusiast" },
  { name: "Emily Davis", text: "Great prices and quality products. Highly recommend WE_SELL.com!", role: "Home Decor Lover" },
  { name: "Sophia Brown", text: "I was impressed by the user-friendly website and the secure payment options.", role: "Frequent Shopper" },
  { name: "Liam Miller", text: "The recently viewed products feature helped me find what I was looking for quickly.", role: "Bargain Hunter" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentIds, setRecentIds] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
      if (Array.isArray(saved)) setRecentIds(saved);
    } catch {
      setRecentIds([]);
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${API_URL}/api/products`);
        setProducts(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Unable to load products right now. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Deterministic selection: showcase distinct categories first
  const featuredProducts = useMemo(() => {
    const picked = [];
    const seenCategories = new Set();
    for (const p of products) {
      if (picked.length >= 8) break;
      if (p.category && !seenCategories.has(p.category)) {
        seenCategories.add(p.category);
        picked.push(p);
      }
    }
    if (picked.length < 8) {
      const pickedIds = new Set(picked.map((p) => p._id));
      for (const p of products) {
        if (picked.length >= 8) break;
        if (!pickedIds.has(p._id)) picked.push(p);
      }
    }
    return picked;
  }, [products]);

  const newArrivals = useMemo(() => products.slice(0, 4), [products]);

  const recentlyViewedProducts = useMemo(() => {
    if (!recentIds.length || !products.length) return [];
    const byId = new Map(products.map((p) => [p._id, p]));
    return recentIds.map((id) => byId.get(id)).filter(Boolean).slice(0, 4);
  }, [recentIds, products]);

  return (
    <div className="home-page animate-fade-in">
      {/* Hero */}
      <section className="home-hero">
        <img
          src="/images/hero_marketplace.jpg"
          alt="Curated everyday electronics and lifestyle essentials"
          className="home-hero-bg"
        />
        <div className="home-hero-scrim" aria-hidden="true" />
        <div className="home-hero-inner">
          <div className="home-hero-content animate-slide-up">
            <span className="home-hero-eyebrow">WE_SELL Marketplace</span>
            <h1>Thoughtfully curated goods for everyday life.</h1>
            <p className="home-hero-desc">
              Your one-stop destination for mobiles, laptops, fashion, footwear,
              home essentials, books, and more — backed by seamless checkout and
              WE_SELL Wallet.
            </p>
            <div className="home-hero-actions">
              <Link to="/shop" className="btn btn-dark btn-lg">
                Shop Collection <ArrowRightIcon size={17} />
              </Link>
              <Link to="/shop?category=Mobiles" className="btn btn-secondary btn-lg">
                Explore Mobiles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Shopping Info Strip (aligned with existing Shipping/Returns/Privacy pages) */}
      <section className="trust-strip" aria-label="Shopping information">
        <div className="trust-strip-inner">
          <div className="trust-item">
            <div className="trust-icon"><TruckIcon size={19} /></div>
            <div>
              <strong>Standard &amp; Express Shipping</strong>
              <span>Free standard shipping on orders over ₹500</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><RefreshIcon size={19} /></div>
            <div>
              <strong>30-Day Returns</strong>
              <span>Hassle-free returns on unused items</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><ShieldIcon size={19} /></div>
            <div>
              <strong>Protected Checkout</strong>
              <span>Card checkout via Stripe &amp; WE_SELL Wallet</span>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="home-section">
        <div className="section-header-row">
          <div>
            <h2>Shop by Category</h2>
            <p>Browse directly into our most popular departments.</p>
          </div>
          <Link to="/shop" className="section-link">
            All Categories <ArrowRightIcon size={15} />
          </Link>
        </div>
        <div className="home-category-grid">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="home-category-card"
            >
              <img src={cat.image} alt={cat.label} className="home-category-img" loading="lazy" />
              <div className="home-category-meta">
                <h3>{cat.label}</h3>
                <span>Explore</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="home-section">
        <div className="section-header-row">
          <div>
            <h2>Featured Products</h2>
            <p>A curated mix across electronics, fashion, home, and lifestyle.</p>
          </div>
          <Link to="/shop" className="section-link">
            View Full Catalogue <ArrowRightIcon size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="product-grid">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="state-card">
            <h3>Could not load featured products</h3>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="state-card">
            <h3>No products available</h3>
            <p>Check back soon or browse the catalogue.</p>
          </div>
        )}
      </section>

      {/* Recently Viewed (uses existing RecentlyViewedTracker localStorage key) */}
      {recentlyViewedProducts.length > 0 && (
        <section className="home-section">
          <div className="section-header-row">
            <div>
              <h2>Recently Viewed</h2>
              <p>Pick up right where you left off.</p>
            </div>
            <Link to="/shop" className="section-link">
              Continue Shopping <ArrowRightIcon size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {recentlyViewedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {!loading && newArrivals.length > 0 && (
        <section className="home-section">
          <div className="section-header-row">
            <div>
              <h2>Latest Additions</h2>
              <p>Most recently added products in the catalogue.</p>
            </div>
            <Link to="/shop" className="section-link">
              Browse All <ArrowRightIcon size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {newArrivals.map((p) => (
              <ProductCard key={`new-${p._id}`} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Sliding Testimonials Carousel */}
      <section className="home-section">
        <ReviewsCarousel reviews={TESTIMONIALS} />
      </section>

      {/* Info Links Grid */}
      <section className="home-section">
        <div className="home-info-grid">
          <div className="home-info-card">
            <h3>About Us</h3>
            <p>Learn more about our story, mission, and the team behind WE_SELL.</p>
            <Link to="/about" className="btn btn-secondary btn-sm">
              Go to About
            </Link>
          </div>
          <div className="home-info-card">
            <h3>Contact Support</h3>
            <p>Have a question about an order, shipping, or return? Reach out to our team.</p>
            <Link to="/contact" className="btn btn-secondary btn-sm">
              Contact Us
            </Link>
          </div>
          <div className="home-info-card">
            <h3>Your Account</h3>
            <p>Sign in or create an account to manage orders, wishlist, and WE_SELL Wallet.</p>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-secondary btn-sm">Register</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
