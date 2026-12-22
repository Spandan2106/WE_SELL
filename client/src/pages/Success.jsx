import React from "react";
import { Link } from "react-router-dom";
import { CheckIcon } from "../components/ui/Icons";

export default function Success() {
  return (
    <div className="container">
      <div className="state-card animate-fade-in">
        <div
          className="state-icon"
          style={{ background: "var(--success-bg)", color: "var(--success)", border: "1px solid var(--success-border)" }}
        >
          <CheckIcon size={26} />
        </div>
        <h1>Payment Successful</h1>
        <p>Thank you for your order. Your transaction has been completed and saved to your order history.</p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/history" className="btn btn-primary">
            View Order History
          </Link>
          <Link to="/shop" className="btn btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}