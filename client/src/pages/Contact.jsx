import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { MailIcon, MapPinIcon, PhoneIcon, SendIcon } from "../components/ui/Icons";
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
      </header>

      <div className="contact-grid">
        <div className="contact-info-list">
          <div className="contact-info-item">
            <div className="contact-icon-box" aria-hidden="true">
              <MailIcon size={20} />
            </div>
            <div className="info-content">
              <h3>Email Us</h3>
              <p>
                <a href="mailto:support@wesell.com">support@wesell.com</a>
              </p>
              <p>
                <a href="mailto:headoffice@wesell.com">headoffice@wesell.com</a>
              </p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-icon-box" aria-hidden="true">
              <PhoneIcon size={20} />
            </div>
            <div className="info-content">
              <h3>Call Us</h3>
              <p>+91 123 456 7890</p>
              <p>+1 987 654 3210</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-icon-box" aria-hidden="true">
              <MapPinIcon size={20} />
            </div>
            <div className="info-content">
              <h3>Visit Us</h3>
              <p>
                <strong>India:</strong> 123 E-com Street, Tech City
              </p>
              <p>
                <strong>USA:</strong> 123 Market St, San Francisco, CA
              </p>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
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
                rows={4}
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