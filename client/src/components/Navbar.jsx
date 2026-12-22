import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { STORE_CATEGORIES } from "../utils/productImages";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import {
  SearchIcon,
  CartIcon,
  HeartIcon,
  UserIcon,
  ChevronDownIcon,
  MenuIcon,
  CloseIcon,
  WalletIcon,
  PackageIcon,
  GridIcon,
  LogoutIcon,
  SettingsIcon,
} from "./ui/Icons";
import "./Navbar.css";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const catRef = useRef(null);
  const accountRef = useRef(null);

  const totalCartCount = (cart || []).reduce(
    (sum, item) => sum + (item.qty || 1),
    0
  );

  // Track scroll position so header transitions cleanly into translucent glass
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  // Close dropdowns on outside click / Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCategoriesOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setCategoriesOpen(false);
        setAccountOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchValue.trim();
    if (query) {
      navigate(`/shop?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/shop");
    }
    setMobileOpen(false);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    setAccountOpen(false);
    logout();
  };

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : "at-top"}`}>
        <div className="navbar-inner">
          <Link to="/" className="brand-link" aria-label="WE_SELL Home">
            <img src="/logo.JPG" alt="WE_SELL" className="brand-logo-img" />
            <span className="brand-wordmark">
              WE<span className="brand-accent">_</span>SELL
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            <Link
              to="/"
              className={`nav-link-btn ${isActive("/") ? "active" : ""}`}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className={`nav-link-btn ${isActive("/shop") ? "active" : ""}`}
            >
              Shop
            </Link>

            <div className="nav-dropdown" ref={catRef}>
              <button
                type="button"
                className={`nav-link-btn ${categoriesOpen ? "active" : ""}`}
                onClick={() => setCategoriesOpen((v) => !v)}
                aria-expanded={categoriesOpen}
                aria-haspopup="menu"
              >
                Categories
                <ChevronDownIcon size={14} />
              </button>

              {categoriesOpen && (
                <div className="categories-panel" role="menu">
                  <div className="categories-panel-header">
                    <span>Browse Departments</span>
                    <Link to="/shop">View All Products</Link>
                  </div>
                  <div className="categories-panel-grid">
                    {STORE_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.name}
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        className="category-dropdown-link"
                        role="menuitem"
                      >
                        <img
                          src={cat.image}
                          alt=""
                          className="category-dropdown-thumb"
                        />
                        <span>{cat.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/about"
              className={`nav-link-btn ${isActive("/about") ? "active" : ""}`}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`nav-link-btn ${isActive("/contact") ? "active" : ""}`}
            >
              Contact
            </Link>
          </nav>

          <form
            className="nav-search-form"
            onSubmit={handleSearchSubmit}
            role="search"
          >
            <SearchIcon size={15} className="nav-search-icon" />
            <input
              type="search"
              className="nav-search-input"
              placeholder="Search products..."
              aria-label="Search products"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </form>

          <div className="nav-actions">
            <ThemeToggle />
            <NotificationBell />

            {user && (
              <Link
                to="/wishlist"
                className="nav-icon-btn desktop-wishlist-link"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <HeartIcon size={19} />
              </Link>
            )}

            <Link
              to="/cart"
              className="nav-icon-btn"
              aria-label={`Shopping cart, ${totalCartCount} items`}
              title="Cart"
            >
              <CartIcon size={20} />
              {totalCartCount > 0 && (
                <span className="cart-badge">
                  {totalCartCount > 99 ? "99+" : totalCartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="nav-dropdown account-dropdown-wrap" ref={accountRef}>
                <button
                  type="button"
                  className="account-trigger"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="account-avatar">
                    {(user.name || "U").charAt(0).toUpperCase()}
                  </span>
                  <span className="account-name-truncate">
                    {user.name?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDownIcon size={14} />
                </button>

                {accountOpen && (
                  <div className="account-dropdown-panel" role="menu">
                    <div className="account-dropdown-header">
                      <span className="account-dropdown-name">{user.name}</span>
                      <span className="account-dropdown-email">{user.email}</span>
                    </div>
                    <Link to="/profile" className="account-dropdown-item" role="menuitem">
                      <UserIcon size={16} /> Profile &amp; Overview
                    </Link>
                    <Link to="/history" className="account-dropdown-item" role="menuitem">
                      <PackageIcon size={16} /> Order History
                    </Link>
                    <Link to="/wallet" className="account-dropdown-item" role="menuitem">
                      <WalletIcon size={16} /> My Wallet
                    </Link>
                    <Link to="/wishlist" className="account-dropdown-item" role="menuitem">
                      <HeartIcon size={16} /> Wishlist
                    </Link>
                    <Link to="/update-profile" className="account-dropdown-item" role="menuitem">
                      <SettingsIcon size={16} /> Account Settings
                    </Link>
                    {user.role === "admin" && (
                      <>
                        <div className="account-dropdown-divider" />
                        <Link to="/admin" className="account-dropdown-item" role="menuitem">
                          <GridIcon size={16} /> Admin Dashboard
                        </Link>
                      </>
                    )}
                    <div className="account-dropdown-divider" />
                    <button
                      type="button"
                      className="account-dropdown-item danger"
                      onClick={handleLogout}
                      role="menuitem"
                    >
                      <LogoutIcon size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-nav-buttons">
                <Link to="/login" className="btn btn-ghost btn-sm nav-auth-link">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm nav-auth-cta">
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              className="mobile-menu-trigger"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <Link to="/" className="brand-link">
                <img src="/logo.JPG" alt="WE_SELL" className="brand-logo-img" />
                <span>WE_SELL</span>
              </Link>
              <button
                type="button"
                className="modal-close"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              style={{ position: "relative", marginBottom: "0.75rem" }}
            >
              <SearchIcon size={16} className="nav-search-icon" />
              <input
                type="search"
                className="nav-search-input"
                placeholder="Search products..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </form>

            <div className="mobile-drawer-section">
              <Link to="/" className="mobile-drawer-link">Home</Link>
              <Link to="/shop" className="mobile-drawer-link">Shop All Products</Link>
              <Link to="/cart" className="mobile-drawer-link">
                <CartIcon size={17} /> Cart ({totalCartCount})
              </Link>
              <Link to="/about" className="mobile-drawer-link">About</Link>
              <Link to="/careers" className="mobile-drawer-link">Careers</Link>
              <Link to="/contact" className="mobile-drawer-link">Contact</Link>
            </div>

            <div className="mobile-drawer-section">
              <div className="mobile-drawer-label">Account</div>
              {user ? (
                <>
                  <Link to="/profile" className="mobile-drawer-link">
                    <UserIcon size={17} /> Profile
                  </Link>
                  <Link to="/history" className="mobile-drawer-link">
                    <PackageIcon size={17} /> Order History
                  </Link>
                  <Link to="/wallet" className="mobile-drawer-link">
                    <WalletIcon size={17} /> My Wallet
                  </Link>
                  <Link to="/wishlist" className="mobile-drawer-link">
                    <HeartIcon size={17} /> Wishlist
                  </Link>
                  {user.role === "admin" && (
                    <Link to="/admin" className="mobile-drawer-link">
                      <GridIcon size={17} /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    className="mobile-drawer-link"
                    style={{ color: "var(--danger)" }}
                    onClick={handleLogout}
                  >
                    <LogoutIcon size={17} /> Sign Out
                  </button>
                </>
              ) : (
                <div style={{ display: "flex", gap: "0.5rem", padding: "0.25rem 0.5rem" }}>
                  <Link to="/login" className="btn btn-secondary btn-block">Login</Link>
                  <Link to="/register" className="btn btn-primary btn-block">Register</Link>
                </div>
              )}
            </div>

            <div className="mobile-drawer-section" style={{ borderBottom: "none" }}>
              <div className="mobile-drawer-label">Categories</div>
              <div className="mobile-categories-grid">
                {STORE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.name}
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}