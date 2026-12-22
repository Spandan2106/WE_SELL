import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { API_URL, formatINR } from "../config/api";
import { CloseIcon, LockIcon, WalletIcon } from "../components/ui/Icons";
import "./WalletPay.css";

export default function WalletPay() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, updateUser, notify, fetchUser } = useAuth();
  const { clearCart } = useCart();

  const { items, address, total } = location.state || {};
  const [processing, setProcessing] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [paymentError, setPaymentError] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!showPinModal) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowPinModal(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showPinModal]);

  if (!items || !total) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon"><WalletIcon size={24} /></div>
          <h2>Invalid checkout session</h2>
          <p>Start from your cart to complete a We Sell Pay checkout.</p>
          <Link to="/cart" className="btn btn-primary">Go to Cart</Link>
        </div>
      </div>
    );
  }

  const payAmount = Number(total);
  const currentBalance = Number(user?.walletBalance || 0);
  const sufficient = currentBalance >= payAmount;

  const handlePinClick = (num) => {
    if (pin.length < 4) setPin((prev) => prev + num);
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handlePinSubmit = () => {
    if (pin.length !== 4) return notify("Please enter 4 digits", "error");
    setShowPinModal(false);
    processPayment();
  };

  const processPayment = async () => {
    setProcessing(true);
    setPaymentError(false);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const { data: freshUser } = await axios.get(`${API_URL}/api/users/profile`, config);

      if ((Number(freshUser.walletBalance) || 0) < payAmount) {
        notify("Insufficient wallet balance", "error");
        setProcessing(false);
        return;
      }

      const orderData = {
        orderItems: items.map((item) => ({
          name: item.name,
          qty: item.qty || 1,
          image: item.imageUrl || item.image || "",
          price: item.price,
          product: item._id,
        })),
        shippingAddress: address,
        paymentMethod: "Wallet",
        totalPrice: payAmount,
      };

      const { data: createdOrder } = await axios.post(
        `${API_URL}/api/orders`,
        orderData,
        config
      );
      const orderId = createdOrder._id;

      const { data: updatedUser } = await axios.post(
        `${API_URL}/api/users/wallet/pay`,
        {
          amount: payAmount,
          description: `Payment for Order #${orderId.substring(0, 8)}`,
          pin,
          orderId,
        },
        config
      );

      if (updatedUser) updateUser(updatedUser);
      clearCart();
      notify("Payment successful!");
      navigate("/success");
    } catch (error) {
      setPaymentError(true);
      notify(
        error.response?.data?.message || "Payment failed. Please try again.",
        "error"
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="wallet-pay-page">
      <div className="wallet-pay-card">
        <div className="wallet-pay-header">
          <div className="state-icon" style={{ marginBottom: "0.75rem" }}>
            <WalletIcon size={24} />
          </div>
          <h1>Confirm Wallet Payment</h1>
          <p>Verify your balance and enter your 4-digit PIN to complete this order.</p>
        </div>

        <div className="wallet-pay-summary">
          <div className="wallet-pay-row">
            <span>Current Balance</span>
            <strong className="tabular">{formatINR(currentBalance)}</strong>
          </div>
          <div className="wallet-pay-row total">
            <span>Total Due</span>
            <strong className="tabular">{formatINR(payAmount)}</strong>
          </div>
          <div className="wallet-pay-status">
            <span className={`badge ${sufficient ? "badge-success" : "badge-danger"}`}>
              {sufficient ? "Sufficient Balance" : "Insufficient Balance"}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={`btn btn-lg btn-block ${paymentError ? "btn-danger" : "btn-primary"}`}
          onClick={() => {
            setPin("");
            setShowPinModal(true);
          }}
          disabled={processing || !sufficient}
        >
          <LockIcon size={16} />
          {processing ? "Processing..." : paymentError ? "Retry Payment" : "Pay with PIN"}
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem", fontSize: "0.86rem" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
            Back
          </button>
          <Link to="/wallet" className="btn btn-ghost btn-sm">
            Top Up Wallet
          </Link>
        </div>
      </div>

      {showPinModal && (
        <div className="modal-overlay" onClick={() => setShowPinModal(false)}>
          <div
            className="modal-content"
            style={{ maxWidth: "340px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">Enter Wallet PIN</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowPinModal(false)}
                aria-label="Close"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="pin-display" aria-label={`${pin.length} of 4 digits entered`}>
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className={`pin-dot ${idx < pin.length ? "filled" : ""}`} />
              ))}
            </div>

            <div className="keypad-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  className="keypad-btn"
                  onClick={() => handlePinClick(String(num))}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className="keypad-btn action"
                onClick={() => setShowPinModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="keypad-btn"
                onClick={() => handlePinClick("0")}
              >
                0
              </button>
              <button
                type="button"
                className="keypad-btn action"
                onClick={handleBackspace}
                aria-label="Backspace"
              >
                ⌫
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              onClick={handlePinSubmit}
              disabled={pin.length !== 4}
            >
              Confirm Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}