import React from "react";
import PolicyLayout from "../components/PolicyLayout";

export default function Privacy() {
  return (
    <PolicyLayout
      eyebrow="Legal"
      title="Privacy Policy"
      description="How we collect, use, and safeguard your personal information."
    >
      <article className="policy-card">
        <p className="policy-lead">
          Your privacy is important to us. This policy explains how we collect, use, and protect
          your personal information.
        </p>

        <section className="policy-section">
          <h2>Information We Collect</h2>
          <p>
            We collect information you provide directly to us, such as when you create an account,
            make a purchase, or contact support. This includes your name, email, address, and payment
            information.
          </p>
        </section>

        <section className="policy-section">
          <h2>How We Use Your Information</h2>
          <p>
            We use your information to process orders, provide customer support, and improve our
            services. We do not sell your personal data to third parties.
          </p>
        </section>

        <section className="policy-section">
          <h2>Security</h2>
          <p>
            We implement industry-standard security measures to protect your data. Your payment
            information is encrypted and processed securely.
          </p>
        </section>

        <section className="policy-section">
          <h2>Contact Us</h2>
          <p>
            If you have questions about this policy, please contact us at{" "}
            <a href="mailto:privacy@wesell.com">privacy@wesell.com</a>.
          </p>
        </section>
      </article>
    </PolicyLayout>
  );
}