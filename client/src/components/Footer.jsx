import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRightIcon } from "./ui/Icons";
import "./Footer.css";

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Thank you for subscribing!");
    setEmail("");
  };

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        {/* Top Newsletter Band */}
        <div className="footer-cta-band">
          <div className="footer-cta-copy">
            <h3>Stay updated with WE_SELL</h3>
            <p>
              Subscribe to our newsletter for the latest products, new arrivals,
              and updates straight to your inbox.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="footer-newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-label="Newsletter email address"
            />
            <button type="submit" className="btn btn-primary">
              Subscribe <ArrowRightIcon size={15} />
            </button>
          </form>
        </div>

        {/* Main Footer Links */}
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-brand-title">
              <img src="/logo.JPG" alt="WE_SELL" className="footer-brand-logo" />
              <span>
                WE<span className="footer-brand-accent">_</span>SELL
              </span>
            </Link>
            <p>
              Your trusted partner in global commerce. Building the future of
              e-commerce, one transaction at a time.
            </p>
            <div className="footer-contact-meta">
              <a href="mailto:support@wesell.com">support@wesell.com</a>
              <span aria-hidden="true">·</span>
              <span>India &amp; USA</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/shipping">Shipping</Link></li>
              <li><Link to="/returns">Returns</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/shop?category=Mobiles">Mobiles</Link></li>
              <li><Link to="/shop?category=Laptops">Laptops</Link></li>
              <li><Link to="/shop?category=Men's%20Fashion">Men&apos;s Fashion</Link></li>
              <li><Link to="/shop?category=Women's%20Fashion">Women&apos;s Fashion</Link></li>
              <li><Link to="/shop?category=Kids'%20Fashion">Kids&apos; Fashion</Link></li>
              <li><Link to="/shop?category=Home">Home</Link></li>
              <li><Link to="/shop?category=Furniture">Furniture</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>More</h4>
            <ul>
              <li><Link to="/shop?category=Books">Books</Link></li>
              <li><Link to="/shop?category=Toys">Toys</Link></li>
              <li><Link to="/shop?category=Sports">Sports</Link></li>
              <li><Link to="/shop?category=Footwear">Footwear</Link></li>
              <li><Link to="/shop?category=Bags">Bags</Link></li>
              <li><Link to="/shop?category=Cosmetics">Cosmetics</Link></li>
              <li><Link to="/shop?category=Pet%20Supplies">Pet Supplies</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Social Row */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <p className="footer-copy">
              &copy; {new Date().getFullYear()} WE_SELL. All rights reserved.
            </p>
            <div className="footer-legal-links">
              <Link to="/privacy">Privacy</Link>
              <span aria-hidden="true">·</span>
              <Link to="/terms">Terms</Link>
              <span aria-hidden="true">·</span>
              <Link to="/returns">Returns</Link>
            </div>
          </div>

          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" /></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <svg fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" /></svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01" /></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <svg fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;