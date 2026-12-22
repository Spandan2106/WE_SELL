import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRightIcon,
  BuildingIcon,
  CopyIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SendIcon,
} from "../components/ui/Icons";
import "./InfoPages.css";
import "./Contact.css";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard`);
    } catch {
      toast.error("Could not copy. Please select and copy manually.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 900));
      toast.success("Message sent! We will get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-container animate-fade-in">
      <nav className="info-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Contact</span>
      </nav>

      <header className="contact-header">
        <span className="contact-eyebrow">Support &amp; Inquiries</span>
        <h1>Get in Touch</h1>
        <p>Have questions about an order, product, or partnership? We&apos;d love to hear from you.</p>
        <div className="contact-self-links">
          <Link to="/faq">
            Browse FAQ <ArrowRightIcon size={14} />
          </Link>
          <Link to="/shipping">
            Shipping Info <ArrowRightIcon size={14} />
          </Link>
          <Link to="/returns">
            Returns &amp; Refunds <ArrowRightIcon size={14} />
          </Link>
        </div>
      </header>

      <div className="contact-shell">
        {/* Left Dark Support Directory */}
        <aside className="contact-sidebar" aria-label="Direct contact channels">
          <div>
            <h2>Direct Channels</h2>
            <p className="contact-sidebar-sub">
              Reach our support or head office teams directly using the details below.
            </p>

            <div className="contact-channel-group">
              <div className="contact-channel">
                <div className="contact-channel-label">
                  <MailIcon size={15} /> Email Us
                </div>
                <div className="contact-copy-row">
                  <a href="mailto:support@wesell.com">support@wesell.com</a>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    aria-label="Copy support email"
                    onClick={() => handleCopy("support@wesell.com", "Email")}
                  >
                    <CopyIcon size={14} />
                  </button>
                </div>
                <div className="contact-copy-row">
                  <a href="mailto:headoffice@wesell.com">headoffice@wesell.com</a>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    aria-label="Copy head office email"
                    onClick={() => handleCopy("headoffice@wesell.com", "Email")}
                  >
                    <CopyIcon size={14} />
                  </button>
                </div>
              </div>

              <div className="contact-channel">
                <div className="contact-channel-label">
                  <PhoneIcon size={15} /> Call Us
                </div>
                <div className="contact-copy-row">
                  <a href="tel:+911234567890">+91 123 456 7890</a>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    aria-label="Copy India phone number"
                    onClick={() => handleCopy("+91 123 456 7890", "Phone number")}
                  >
                    <CopyIcon size={14} />
                  </button>
                </div>
                <div className="contact-copy-row">
                  <a href="tel:+19876543210">+1 987 654 3210</a>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    aria-label="Copy USA phone number"
                    onClick={() => handleCopy("+1 987 654 3210", "Phone number")}
                  >
                    <CopyIcon size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-sidebar-footer">
            <span>
              <strong>India:</strong> 123 E-com Street, Tech City
            </span>
            <span>
              <strong>USA:</strong> 123 Market St, San Francisco, CA
            </span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="contact-form-panel">
          <h2>Send a Message</h2>
          <p className="contact-form-sub">Fill in the form below and our team will reply promptly.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contact-name">Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your Name"
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Order inquiry, return, or general question"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="How can we help you?"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              <SendIcon size={16} />
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>

      {/* Global Office Cards */}
      <div className="offices-grid" aria-label="Our offices">
        <div className="office-card">
          <div className="office-icon-box" aria-hidden="true">
            <BuildingIcon size={20} />
          </div>
          <div>
            <div className="office-country">India</div>
            <h3>Tech City Office</h3>
            <p>123 E-com Street, Tech City</p>
          </div>
        </div>
        <div className="office-card">
          <div className="office-icon-box" aria-hidden="true">
            <MapPinIcon size={20} />
          </div>
          <div>
            <div className="office-country">USA</div>
            <h3>San Francisco Headquarters</h3>
            <p>123 Market St, San Francisco, CA</p>
          </div>
        </div>
      </div>

      <section className="map-section" aria-label="Our Location">
        <div className="map-header">
          <h2 className="map-title">Our Location</h2>
          <span className="map-caption">123 Market St, San Francisco, CA</span>
        </div>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.096820779676!2d-122.42172!3d37.78324!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzfCsDQ2JzU5LjciTiAxMjLCsDI1JzE4LjIiVw!5e0!3m2!1sen!2sus!4v1632990000000!5m2!1sen!2sus"
          width="100%"
          height="380"
          style={{ border: 0, display: "block" }}
          allowFullScreen=""
          loading="lazy"
          title="WE_SELL Location Map"
        />
      </section>
    </div>
  );
}