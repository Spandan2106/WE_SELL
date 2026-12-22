import React from "react";
import PolicyLayout from "../components/PolicyLayout";

export default function Returns() {
  return (
    <PolicyLayout
      eyebrow="Orders & Protection"
      title="Returns & Refunds"
      description="Simple 30-day returns and transparent refund timelines."
    >
      <article className="policy-card">
        <p className="policy-lead">
          We want you to be completely satisfied with your purchase. If you are not, we offer a
          hassle-free return policy.
        </p>

        <section className="policy-section">
          <h2>Return Policy</h2>
          <ul className="policy-list">
            <li>Items must be returned within 30 days of delivery.</li>
            <li>Items must be unused and in original packaging.</li>
            <li>Return shipping is free for defective items.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>How to Initiate a Return</h2>
          <p>
            Please contact our support team at{" "}
            <a href="mailto:support@wesell.com">support@wesell.com</a> with your Order ID to start
            the return process.
          </p>
        </section>

        <section className="policy-section">
          <h2>Refunds</h2>
          <p>
            Once we receive your return, we will inspect it and process your refund to your original
            payment method or Wallet within 5–7 business days.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
}