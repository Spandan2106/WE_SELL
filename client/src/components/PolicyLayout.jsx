import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRightIcon } from "./ui/Icons";
import "../pages/InfoPages.css";

const POLICY_LINKS = [
  { to: "/faq", label: "FAQ" },
  { to: "/shipping", label: "Shipping Information" },
  { to: "/returns", label: "Returns & Refunds" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
];

export default function PolicyLayout({ eyebrow = "Help & Policies", title, description, children }) {
  const location = useLocation();

  return (
    <div className="policy-shell animate-fade-in">
      <nav className="info-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="policy-hero">
        <span className="policy-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p className="policy-hero-desc">{description}</p>}
      </header>

      <div className="policy-layout">
        <aside className="policy-sidebar" aria-label="Help and policy navigation">
          <div className="policy-nav-card">
            <p className="policy-nav-heading">Help &amp; Policies</p>
            <nav className="policy-nav-list">
              {POLICY_LINKS.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`policy-nav-link ${isActive ? "active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span>{item.label}</span>
                    {isActive && <ChevronRightIcon size={14} />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="policy-help-card">
            <h3>Need more help?</h3>
            <p>Our customer support team is happy to assist with orders, returns, or account questions.</p>
            <Link to="/contact" className="btn btn-secondary btn-sm btn-block">
              Contact Support
            </Link>
          </div>
        </aside>

        <main className="policy-main">{children}</main>
      </div>
    </div>
  );
}
