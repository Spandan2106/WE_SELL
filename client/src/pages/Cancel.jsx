import React from "react";
import { Link } from "react-router-dom";
import { CloseIcon } from "../components/ui/Icons";

export default function Cancel() {
  return (
    <div className="container">
      <div className="state-card animate-fade-in">
        <div
          className="state-icon"
          style={{ background: "var(--danger-bg)", color: "var(--danger)", border: "1px solid var(--danger-border)" }}
        >
          <CloseIcon size={26} />
        </div>
        <h1>Payment Cancelled</h1>
        <p>You cancelled the payment process. Your items are still safe in your cart whenever you&apos;re ready.</p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/cart" className="btn btn-primary">
            Return to Cart
          </Link>
          <Link to="/shop" className="btn btn-secondary">
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
}