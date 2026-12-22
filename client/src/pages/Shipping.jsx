import React from "react";
import PolicyLayout from "../components/PolicyLayout";

export default function Shipping() {
  return (
    <PolicyLayout
      eyebrow="Delivery & Logistics"
      title="Shipping Information"
      description="Delivery options, processing timelines, and coverage details."
    >
      <article className="policy-card">
        <section className="policy-section">
          <h2>Shipping Methods</h2>
          <p>We offer the following shipping options:</p>
          <div className="shipping-table-wrap">
            <table className="shipping-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Estimated Delivery</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Standard Shipping</strong>
                  </td>
                  <td>5–7 business days</td>
                  <td>Free on orders over ₹500</td>
                </tr>
                <tr>
                  <td>
                    <strong>Express Shipping</strong>
                  </td>
                  <td>2–3 business days</td>
                  <td>₹100</td>
                </tr>
                <tr>
                  <td>
                    <strong>Next Day Delivery</strong>
                  </td>
                  <td>Available for select pin codes</td>
                  <td>₹250</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="policy-section">
          <h2>Order Processing</h2>
          <p>
            Orders are processed within 24 hours. You will receive a confirmation email with
            tracking details once your order is dispatched.
          </p>
        </section>

        <section className="policy-section">
          <h2>International Shipping</h2>
          <p>
            Currently, we only ship within India. We are working on expanding to international
            locations soon.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
}