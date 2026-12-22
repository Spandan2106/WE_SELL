import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { API_URL, formatINR } from "../config/api";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import { ProductCardSkeleton } from "../components/Skeleton";
import { SearchIcon, FilterIcon, CloseIcon } from "../components/ui/Icons";
import "./Shop.css";

const PRODUCTS_PER_PAGE = 12;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const { addToCart } = useCart();

  // Keep local filter state synced with URL query params (category/search links from Navbar & Footer)
  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "All");
    setSearchQuery(searchParams.get("search") || "");
    setCurrentPage(1);
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`${API_URL}/api/products`);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please check your connection and try again.");
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Close Quick View on Escape
  useEffect(() => {
    if (!quickViewProduct) return;
    const onKey = (e) => {
      if (e.key === "Escape") setQuickViewProduct(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [quickViewProduct]);

  const categoryCounts = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.category) {
        map.set(p.category, (map.get(p.category) || 0) + 1);
      }
    }
    return map;
  }, [products]);

  const categories = useMemo(
    () => ["All", ...Array.from(categoryCounts.keys()).sort()],
    [categoryCounts]
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    const minVal = minPrice === "" ? 0 : Number(minPrice);
    const maxVal = maxPrice === "" ? Infinity : Number(maxPrice);
    list = list.filter((p) => p.price >= minVal && p.price <= maxVal);

    if (sortBy === "lowToHigh") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "highToLow") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "nameAsc") {
      list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    return list;
  }, [products, selectedCategory, searchQuery, minPrice, maxPrice, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, minPrice, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));

  const currentProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === "All") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    const next = new URLSearchParams(searchParams);
    if (!val.trim()) next.delete("search");
    else next.set("search", val);
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory !== "All" ||
    searchQuery.trim() !== "" ||
    minPrice !== "" ||
    maxPrice !== "";

  const handleQuickAdd = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart`);
    setQuickViewProduct(null);
  };

  const visiblePageNumbers = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="shop-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1>{selectedCategory === "All" ? "Shop All Products" : selectedCategory}</h1>
          <p>
            {loading
              ? "Loading catalogue..."
              : `Showing ${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowFilters((v) => !v)}
        >
          <FilterIcon size={16} />
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      <div className={`shop-layout ${showFilters ? "" : "no-sidebar"}`}>
        {showFilters && (
          <aside className="shop-sidebar" aria-label="Product filters">
            <div className="filter-section">
              <h2 className="filter-title">Categories</h2>
              <ul className="category-list">
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      className={`category-item-btn ${selectedCategory === cat ? "active" : ""}`}
                      onClick={() => handleCategoryChange(cat)}
                    >
                      <span>{cat}</span>
                      <span className="category-count">
                        {cat === "All" ? products.length : categoryCounts.get(cat) || 0}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="filter-section">
              <h2 className="filter-title">Price Range (₹)</h2>
              <div className="price-inputs">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  aria-label="Minimum price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span style={{ color: "var(--text-muted)" }}>–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  aria-label="Maximum price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm btn-block"
                onClick={clearAllFilters}
              >
                Reset All Filters
              </button>
            )}
          </aside>
        )}

        <section>
          <div className="shop-toolbar">
            <div className="shop-toolbar-left">
              <div className="shop-search-wrap">
                <SearchIcon size={16} />
                <input
                  type="search"
                  placeholder="Search by product name or category..."
                  aria-label="Search catalogue"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
            </div>

            <select
              className="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="newest">Sort: Newest</option>
              <option value="lowToHigh">Price: Low to High</option>
              <option value="highToLow">Price: High to Low</option>
              <option value="nameAsc">Name: A to Z</option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="active-filters-bar">
              {selectedCategory !== "All" && (
                <span className="filter-chip">
                  Category: {selectedCategory}
                  <button
                    type="button"
                    aria-label="Remove category filter"
                    onClick={() => handleCategoryChange("All")}
                  >
                    <CloseIcon size={12} />
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="filter-chip">
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleSearchChange("")}
                  >
                    <CloseIcon size={12} />
                  </button>
                </span>
              )}
              {(minPrice !== "" || maxPrice !== "") && (
                <span className="filter-chip">
                  Price: ₹{minPrice || 0} – {maxPrice ? `₹${maxPrice}` : "Any"}
                  <button
                    type="button"
                    aria-label="Clear price filter"
                    onClick={() => {
                      setMinPrice("");
                      setMaxPrice("");
                    }}
                  >
                    <CloseIcon size={12} />
                  </button>
                </span>
              )}
            </div>
          )}

          {loading ? (
            <div className="product-grid">
              {[...Array(8)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="state-card">
              <h3>Unable to load catalogue</h3>
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={fetchProducts}>
                Try Again
              </button>
            </div>
          ) : currentProducts.length === 0 ? (
            <div className="state-card">
              <h3>No products match your filters</h3>
              <p>Try adjusting your search query, category, or price range.</p>
              <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {currentProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination-bar" aria-label="Pagination">
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === 1}
                  >
                    Prev
                  </button>
                  {visiblePageNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`page-btn ${currentPage === num ? "active" : ""}`}
                      onClick={() => {
                        setCurrentPage(num);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="modal-overlay"
          onClick={() => setQuickViewProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${quickViewProduct.name}`}
        >
          <div className="quick-view-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close quick-view-close"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
            >
              <CloseIcon size={18} />
            </button>
            <div className="quick-view-image">
              <ProductImage product={quickViewProduct} alt={quickViewProduct.name} />
            </div>
            <div className="quick-view-info">
              <span className="product-card-cat">{quickViewProduct.category}</span>
              <h2 style={{ margin: 0 }}>{quickViewProduct.name}</h2>
              <div className="price" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
                {formatINR(quickViewProduct.price)}
              </div>
              <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", flex: 1 }}>
                {quickViewProduct.description}
              </p>
              <span className={`badge ${quickViewProduct.stock > 0 ? "badge-success" : "badge-danger"}`} style={{ alignSelf: "flex-start" }}>
                {quickViewProduct.stock > 0 ? `In Stock (${quickViewProduct.stock})` : "Out of Stock"}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                disabled={quickViewProduct.stock === 0}
                onClick={() => handleQuickAdd(quickViewProduct)}
              >
                Add to Cart
              </button>
              <Link
                to={`/product/${quickViewProduct._id}`}
                className="btn btn-secondary btn-block"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}