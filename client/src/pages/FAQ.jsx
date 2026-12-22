import React, { useState } from "react";
import { Link } from "react-router-dom";
import PolicyLayout from "../components/PolicyLayout";
import { ChevronDownIcon } from "../components/ui/Icons";

const FAQ_ITEMS = [
  {
    q: "How do I track my order?",
    a: 'Once your order is shipped, you will receive a tracking number via email. You can also view your order status in your Profile under "Order History".',
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept major credit and debit cards via Stripe as well as our exclusive We Sell Pay Wallet balance for faster checkout.",
  },
  {
    q: "How does the Wallet work?",
    a: "You can top up your wallet using a card inside My Wallet. Funds in your wallet can be used to purchase items instantly with your 4-digit PIN.",
  },
  {
    q: "Can I return an item?",
    a: "Yes, we accept returns within 30 days of delivery on eligible items. Please visit our Returns page for full details.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <PolicyLayout
      eyebrow="Help Center"
      title="Frequently Asked Questions"
      description="Answers to common questions about ordering, payments, and returns."
    >
      <div className="policy-accordion">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="policy-acc-item">
              <button
                type="button"
                className="policy-acc-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
              >
                <span className="policy-acc-question">{item.q}</span>
                <span className={`policy-acc-chevron ${isOpen ? "open" : ""}`} aria-hidden="true">
                  <ChevronDownIcon size={18} />
                </span>
              </button>
              {isOpen && <div className="policy-acc-body">{item.a}</div>}
            </div>
          );
        })}
      </div>

      <p className="policy-footer-note">
        Still have a question? <Link to="/contact">Contact our support team</Link>.
      </p>
    </PolicyLayout>
  );
}