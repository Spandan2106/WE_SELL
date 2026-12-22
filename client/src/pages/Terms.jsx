import React from "react";
import PolicyLayout from "../components/PolicyLayout";

export default function Terms() {
  return (
    <PolicyLayout
      eyebrow="Legal"
      title="Terms of Service"
      description={`Last updated: ${new Date().toLocaleDateString("en-IN")}`}
    >
      <article className="policy-card">
        <section className="policy-section">
          <h2>
            <span className="clause-num">1.</span> Introduction
          </h2>
          <p>
            Welcome to WE_SELL. By accessing our website and using our services, you agree to be
            bound by these Terms of Service.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">2.</span> Use of Service
          </h2>
          <p>
            You must be at least 18 years old to use our services. You agree not to use our platform
            for any illegal or unauthorized purpose.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">3.</span> User Accounts
          </h2>
          <p>
            You are responsible for maintaining the confidentiality of your account and password. You
            agree to accept responsibility for all activities that occur under your account.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">4.</span> Products and Pricing
          </h2>
          <p>
            We reserve the right to modify or discontinue any product or service without notice.
            Prices are subject to change without notice.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">5.</span> Limitation of Liability
          </h2>
          <p>
            WE_SELL shall not be liable for any indirect, incidental, special, consequential, or
            punitive damages resulting from your use of our services.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">6.</span> Governing Law
          </h2>
          <p>
            These Terms shall be governed and construed in accordance with the laws of India, without
            regard to its conflict of law provisions.
          </p>
        </section>

        <section className="policy-section">
          <h2>
            <span className="clause-num">7.</span> Contact Information
          </h2>
          <p>
            Questions about the Terms of Service should be sent to us at{" "}
            <a href="mailto:support@wesell.com">support@wesell.com</a>.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
}