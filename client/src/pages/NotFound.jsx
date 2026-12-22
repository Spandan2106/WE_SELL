import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container">
      <div className="state-card animate-fade-in">
        <div style={{ fontSize: "4rem", fontWeight: 700, color: "var(--primary)", lineHeight: 1, marginBottom: "0.75rem" }}>
          404
        </div>
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/" className="btn btn-primary">
            Go Home
          </Link>
          <Link to="/shop" className="btn btn-secondary">
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
}