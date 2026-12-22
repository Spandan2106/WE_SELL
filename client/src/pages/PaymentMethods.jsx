import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { API_URL, formatINR } from "../config/api";
import {
  CardIcon,
  CartIcon,
  ChevronRightIcon,
  LockIcon,
  WalletIcon,
} from "../components/ui/Icons";
import "./PaymentMethods.css";

export default function PaymentMethods() {
  const location = useLocation();
  const navigate = useNavigate();
  const { removeFromCart } = useCart();
  const { user, notify } = useAuth();
  const [stripeLoading, setStripeLoading] = useState(false);

  const { items, address, discount } = location.state || {};
  const subtotal = items
    ? items.reduce((sum, item) => sum + Number(item.price || 0) * (item.qty || 1), 0)
    : 0;
  const total = Math.max(0, subtotal - (discount || 0));

  if (!items || items.length === 0) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon">
            <CartIcon size={24} />
          </div>
          <h2>No items to checkout</h2>
          <p>Return to your cart or browse the shop to start a new order.</p>
          <Link to="/cart" className="btn btn-primary">
            Back to Cart
          </Link>
        </div>
      </div>
    );
  }

  const handleStripePayment = async () => {
    const token = localStorage.getItem("token");
    if (!token) return notify("Please login to checkout", "error");

    setStripeLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // 1. Create Order in DB (preserve exact payload structure)
      const orderData = {
        orderItems: items.map((item) => ({
          name: item.name,
          qty: item.qty || 1,
          image: item.imageUrl || item.image || "",
          price: item.price,
          product: item._id,
        })),
        shippingAddress: address,
        paymentMethod: "Stripe",
        totalPrice: Number(total),
      };

      await axios.post(`${API_URL}/api/orders`, orderData, config);

      // 2. Create Stripe Session (fixed route: /api/payments/stripe/create-session)
      const { data } = await axios.post(
        `${API_URL}/api/payments/stripe/create-session`,
        { cartItems: items, userId: user?._id },
        config
      );

      // Remove purchased items from local cart
      items.forEach((item) => {
        if (item.cartItemId) removeFromCart(item.cartItemId);
      });

      // 3. Redirect to Stripe Checkout
      if (data?.url) {
        window.location.href = data.url;
      } else {
        notify("Could not open Stripe Checkout session.", "error");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Connection error. Please try again.";
      notify(errorMessage, "error");
    } finally {
      setStripeLoading(false);
    }
  };

  const handleWalletPayment = () => {
    navigate("/wallet-pay", { state: { items, address, total } });
  };

  const handleOtherPayment = (method) => {
    notify(
      `${method} is currently in simulation mode. Please use "We Sell Pay Balance" for testing.`,
      "info"
    );
  };

  const simulatedMethods = [
    { name: "Paytm", desc: "UPI & wallet simulation" },
    { name: "PhonePe", desc: "Instant UPI simulation" },
    { name: "UPI", desc: "Unified Payments Interface simulation" },
    { name: "Google Pay", desc: "GPay simulation mode" },
  ];

  const recentHistory = user?.walletHistory
    ? [...user.walletHistory].reverse().slice(0, 5)
    : [];

  return (
    <div className="container payment-page">
      <div className="page-header">
        <div>
          <h1>Select Payment Method</h1>
          <p>Choose how you would like to complete your order.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="payment-amount-card">
        <div>
          <div className="payment-amount-label">Amount Due</div>
          <div className="payment-amount-value">{formatINR(total)}</div>
        </div>
        <span className="badge badge-info">
          <LockIcon size={12} /> Encrypted Checkout
        </span>
      </div>

      <div className="payment-methods-list">
        <button
          type="button"
          onClick={handleStripePayment}
          disabled={stripeLoading}
          className="payment-option payment-option-featured"
        >
          <span className="payment-option-left">
            <span className="payment-option-icon">
              <CardIcon size={20} />
            </span>
            <span>
              <div className="payment-option-title">
                {stripeLoading ? "Redirecting to Stripe..." : "Stripe (Credit / Debit Card)"}
              </div>
              <div className="payment-option-sub">Pay securely via Stripe Checkout</div>
            </span>
          </span>
          <span className="payment-option-right">
            <ChevronRightIcon size={18} />
          </span>
        </button>

        <button
          type="button"
          onClick={handleWalletPayment}
          disabled={stripeLoading}
          className="payment-option payment-option-wallet"
        >
          <span className="payment-option-left">
            <span className="payment-option-icon">
              <WalletIcon size={20} />
            </span>
            <span>
              <div className="payment-option-title">We Sell Pay Balance</div>
              <div className="payment-option-sub">Instant PIN-protected wallet checkout</div>
            </span>
          </span>
          <span className="payment-option-right tabular">
            {formatINR(user?.walletBalance || 0)}
            <ChevronRightIcon size={18} />
          </span>
        </button>
      </div>

      <div className="payment-section-label">Other Options (Simulation Mode)</div>
      <div className="payment-methods-list">
        {simulatedMethods.map((method) => (
          <button
            key={method.name}
            type="button"
            onClick={() => handleOtherPayment(method.name)}
            disabled={stripeLoading}
            className="payment-option"
          >
            <span className="payment-option-left">
              <span className="payment-option-icon">
                <CardIcon size={18} />
              </span>
              <span>
                <div className="payment-option-title">{method.name}</div>
                <div className="payment-option-sub">{method.desc}</div>
              </span>
            </span>
            <span className="payment-option-right">
              <span className="badge badge-neutral">Simulated</span>
            </span>
          </button>
        ))}
      </div>

      <section className="payment-history-card">
        <h3>Recent Wallet Transactions</h3>
        {recentHistory.length > 0 ? (
          <div className="payment-tx-list">
            {recentHistory.map((t, i) => (
              <div key={t._id || i} className="payment-tx-row">
                <div>
                  <div className="payment-tx-desc">{t.description}</div>
                  <div className="payment-tx-date">
                    {t.date ? new Date(t.date).toLocaleDateString("en-IN") : ""}
                  </div>
                </div>
                <div className={`payment-tx-amount ${t.type === "credit" ? "credit" : "debit"}`}>
                  {t.type === "credit" ? "+" : "-"}
                  {formatINR(t.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.9rem" }}>
            No recent wallet transactions.
          </p>
        )}
      </section>
    </div>
  );
}