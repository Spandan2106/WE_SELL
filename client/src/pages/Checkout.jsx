import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useLocation, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage";
import { formatINR } from "../config/api";
import { ArrowRightIcon, CartIcon, CheckIcon, ChevronRightIcon } from "../components/ui/Icons";
import "./Checkout.css";

export default function Checkout() {
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [address, setAddress] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  const checkoutItems = location.state?.items || cart;
  const total = checkoutItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.qty || 1),
    0
  );
  const finalTotal = Math.max(0, total - discount);

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a coupon code");
      return;
    }
    if (code === "SAVE10") {
      setDiscount(total * 0.1);
      setAppliedCoupon(code);
      toast.success("Coupon SAVE10 applied — 10% off");
    } else {
      setDiscount(0);
      setAppliedCoupon("");
      toast.error("Invalid coupon code");
    }
  };

  const handleProceed = (e) => {
    e.preventDefault();
    // Note: Keep passing exact state shape expected by PaymentMethods.
    // Coupon discount should also be validated server-side if backend adds support.
    navigate("/payment-methods", {
      state: { items: checkoutItems, address, discount },
    });
  };

  if (!checkoutItems || checkoutItems.length === 0) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon">
            <CartIcon size={24} />
          </div>
          <h2>Nothing to check out</h2>
          <p>Add items to your cart before proceeding to checkout.</p>
          <Link to="/shop" className="btn btn-primary">
            Explore Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <div className="page-header">
        <div>
          <h1>Checkout</h1>
          <p>Enter your shipping details and review your order before payment.</p>
        </div>
      </div>

      <div className="checkout-steps" aria-label="Checkout progress">
        <span className="checkout-step">
          <span className="checkout-step-num"><CheckIcon size={12} /></span>
          <Link to="/cart">Cart</Link>
        </span>
        <ChevronRightIcon size={14} />
        <span className="checkout-step active">
          <span className="checkout-step-num">2</span>
          Shipping
        </span>
        <ChevronRightIcon size={14} />
        <span className="checkout-step">
          <span className="checkout-step-num">3</span>
          Payment
        </span>
      </div>

      <div className="checkout-grid">
        <section className="checkout-card">
          <h2 className="checkout-card-title">Shipping Address</h2>
          <form onSubmit={handleProceed}>
            <div className="form-group">
              <label htmlFor="checkout-address">Street Address</label>
              <input
                id="checkout-address"
                type="text"
                placeholder="House number, street, apartment"
                value={address.address}
                onChange={(e) => setAddress({ ...address, address: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="checkout-city">City</label>
                <input
                  id="checkout-city"
                  type="text"
                  placeholder="City"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="checkout-postal">Postal Code</label>
                <input
                  id="checkout-postal"
                  type="text"
                  placeholder="e.g. 110001"
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="checkout-country">Country</label>
              <input
                id="checkout-country"
                type="text"
                placeholder="Country"
                value={address.country}
                onChange={(e) => setAddress({ ...address, country: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: "0.75rem" }}>
              Proceed to Payment <ArrowRightIcon size={16} />
            </button>
          </form>
        </section>

        <aside className="checkout-card">
          <h2 className="checkout-card-title">Order Summary</h2>

          <div className="checkout-summary-items">
            {checkoutItems.map((item, index) => {
              const qty = item.qty || 1;
              return (
                <div key={item.cartItemId || item._id || index} className="checkout-item">
                  <div className="checkout-item-thumb">
                    <ProductImage product={item} alt={item.name} />
                  </div>
                  <div>
                    <div className="checkout-item-name">{item.name}</div>
                    <div className="checkout-item-meta tabular">
                      Qty {qty} × {formatINR(item.price)}
                    </div>
                  </div>
                  <div className="checkout-item-price">{formatINR(item.price * qty)}</div>
                </div>
              );
            })}
          </div>

          <div className="coupon-row">
            <input
              type="text"
              placeholder="Coupon code"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              aria-label="Coupon code"
            />
            <button type="button" onClick={applyCoupon} className="btn btn-secondary">
              Apply
            </button>
          </div>
          <p className="coupon-hint">
            {appliedCoupon
              ? `Applied: ${appliedCoupon} (10% discount)`
              : "Try SAVE10 for 10% off your order total."}
          </p>

          <div className="summary-row">
            <span>Subtotal</span>
            <span className="tabular">{formatINR(total)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row discount">
              <span>Discount ({appliedCoupon})</span>
              <span className="tabular">-{formatINR(discount)}</span>
            </div>
          )}
          <div className="summary-total">
            <span>Total</span>
            <span className="tabular">{formatINR(finalTotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}