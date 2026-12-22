import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  CloseIcon,
  PhoneIcon,
  ShieldIcon,
  TruckIcon,
} from "../components/ui/Icons";
import "./InfoPages.css";
import "./About.css";

const StatCounter = ({ label, value, animate = true }) => {
  const match = useMemo(() => value.match(/^(\D*)(\d+)(\D*)$/), [value]);
  const targetNum = match ? parseInt(match[2], 10) : 0;
  // Initialize to the real final number so data is ALWAYS readable even before scroll
  const [count, setCount] = useState(targetNum);
  const hasAnimatedRef = useRef(false);
  const nodeRef = useRef(null);

  useEffect(() => {
    if (!match || !animate || hasAnimatedRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setCount(targetNum);
      hasAnimatedRef.current = true;
      return;
    }

    let rafId = null;

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const duration = 1100;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(targetNum * eased);
        setCount(nextVal);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setCount(targetNum);
        }
      };

      setCount(0);
      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (nodeRef.current) {
      observer.observe(nodeRef.current);
    }

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [match, targetNum, animate]);

  if (!match || !animate) {
    return (
      <div className="stat-item">
        <span className="stat-number">{value}</span>
        <span className="stat-label">{label}</span>
      </div>
    );
  }

  return (
    <div className="stat-item" ref={nodeRef}>
      <span className="stat-number">
        {match[1]}
        {count}
        {match[3]}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
};

const PortraitImage = ({ name, image, className = "team-portrait-img" }) => {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (failed || !image) {
    return (
      <span className="team-initials-lg" aria-hidden="true">
        {initials}
      </span>
    );
  }

  return (
    <img
      src={image}
      alt={name}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};

const SocialIcon = ({ platform }) => {
  if (platform === "linkedin") {
    return (
      <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    );
  }
  if (platform === "twitter") {
    return (
      <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
      </svg>
    );
  }
  if (platform === "github") {
    return (
      <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.113.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.375 0 0 5.375 0 12s5.375 12 12 12 12-5.375 12-12S18.625 0 12 0zm7.884 5.542a10.22 10.22 0 0 1 2.345 6.322c-.344-.07-3.79-.768-7.266-.33a27.14 27.14 0 0 0-1.084-2.313c3.903-1.594 5.68-3.88 6.005-3.679zM12 1.771c2.592 0 4.961.972 6.762 2.571-.278.198-1.914 2.26-5.654 3.692-1.884-3.452-3.972-6.284-4.294-6.709A10.17 10.17 0 0 1 12 1.771zm-5.134 1.38c.313.418 2.371 3.251 4.262 6.633-5.383 1.43-10.13 1.404-10.635 1.398a10.26 10.26 0 0 1 6.373-8.031zM1.75 12.012v-.317c.502.01 6.13.081 11.883-1.644.324.633.63 1.273.913 1.916l-.41.124c-5.986 1.936-9.17 7.213-9.476 7.752a10.18 10.18 0 0 1-2.91-7.831zM12 22.25a10.17 10.17 0 0 1-6.112-2.036c.246-.51 3.065-5.605 9.216-7.756l.058-.018c1.617 4.19 2.275 7.705 2.45 8.716A10.17 10.17 0 0 1 12 22.25zm7.269-3.175c-.12-.706-.716-3.94-2.228-7.934 3.168-.5 5.94.318 6.287.432a10.23 10.23 0 0 1-4.059 7.502z" />
    </svg>
  );
};

export default function About() {
  const [openFaq, setOpenFaq] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [missionImgError, setMissionImgError] = useState(false);

  useEffect(() => {
    if (!showApplicationModal) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowApplicationModal(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showApplicationModal]);

  const handleApplicationSubmit = (e) => {
    e.preventDefault();
    toast.success("Application submitted successfully! We will contact you soon.");
    setShowApplicationModal(false);
  };

  const flagshipStats = [
    { label: "Users", value: "100M+" },
    { label: "Products Sold", value: "6M+" },
    { label: "Transacted", value: "$500M+" },
    { label: "Net Worth", value: "$2B" },
  ];

  const stats = [
    { label: "Countries", value: "23" },
    { label: "Employees", value: "20k+" },
    { label: "Engineers", value: "120+" },
    { label: "Founded", value: "2020", animate: false },
    { label: "Offices", value: "15" },
    { label: "Warehouses", value: "75" },
    { label: "Daily Visitors", value: "20K+" },
    { label: "Customer Satisfaction", value: "98%" },
    { label: "Return Rate", value: "5%" },
    { label: "Mobile App Downloads", value: "1M+" },
    { label: "Average Delivery Time", value: "3 Days" },
    { label: "Support Tickets Resolved", value: "1M+" },
  ];

  const timelineEvents = [
    { year: "2020", title: "Founded", description: "WE_SELL.com was founded by Spandan Das in a his home first as a website in San Francisco." },
    { year: "2021", title: "First Funding", description: "Secured 250000$ in seed funding from top venture capitalists." },
    { year: "2021", title: "10 Million Users", description: "Reached our first major milestone of 1 million active users." },
    { year: "2022", title: "Global Expansion", description: "Launched operations in Europe and Asia." },
    { year: "2022", title: "0.7 Million Products", description: "Surpassed 0.5 million products listed on our platform." },
    { year: "2023", title: "Mobile App", description: "Released our top-rated mobile application for iOS and Android." },
    { year: "2024", title: "$500M+ Transactions", description: "Facilitated over $500 Million in GMV." },
    { year: "2024", title: "20 Million Users", description: "Doubled our user base to 20 million active users." },
    { year: "2025", title: "Sustainability Goal", description: "Achieved 100% carbon neutral shipping." },
    { year: "2025", title: "6 Million Products", description: "Reached 6 million products listed on our platform." },
    { year: "2025", title: "Global Leader", description: "Recognized as a top 20 global e-commerce platform." },
    { year: "2026", title: "30 Million Users", description: "Projected to reach 30 million active users." },
  ];

  const teamMembers = [
    {
      name: "Spandan Das",
      role: "Founder & CEO",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", twitter: "#", github: "#" },
    },
    {
      name: "Sarah Johnson",
      role: "CTO",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", twitter: "#" },
    },
    {
      name: "Michael Chen",
      role: "Head of Design",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", dribbble: "#" },
    },
    {
      name: "Emily Davis",
      role: "Marketing Director",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", twitter: "#" },
    },
    {
      name: "David Kim",
      role: "Lead Engineer",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", github: "#" },
    },
    {
      name: "Elena Rodriguez",
      role: "Head of Energy",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#", twitter: "#" },
    },
    {
      name: "Marcus Johnson",
      role: "IT Director",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=80",
      socials: { linkedin: "#" },
    },
  ];

  const [founder, ...leadershipTeam] = teamMembers;

  const faqs = [
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards, Stripe, and our own We Sell Pay Balance for a seamless checkout experience.",
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy on most items. Please visit our returns page for more details and to initiate a return.",
    },
    {
      question: "How can I track my order?",
      answer: "Once your order is shipped, you will receive an email with a tracking number. You can also track your order from your Order History page.",
    },
    {
      question: "Do you ship internationally?",
      answer: "Currently, we ship to select international destinations. Shipping options and fees will be calculated at checkout.",
    },
    {
      question: "How can I contact customer support?",
      answer: "You can reach our customer support team via the Contact Us page, email us at support@we_sell.com, or call us at 1-800-WE-SELL.",
    },
    {
      question: "Where are you located?",
      answer: "We are headquartered in San Francisco, California, with fulfillment centers across the United States and also in 23 countries to ensure fast delivery.",
    },
    {
      question: "How do I create an account?",
      answer: "Click on the Sign Up button at the top right corner of our homepage and fill in the required details to create your account.",
    },
    {
      question: "What security measures are in place for online transactions?",
      answer: "We use industry-standard encryption and security protocols to protect your personal and payment information during online transactions.",
    },
    {
      question: "Can I change or cancel my order after placing it?",
      answer: "Orders can be modified or cancelled within 1 hour of placement. Please contact our customer support team as soon as possible to make changes.",
    },
    {
      question: "Do you offer gift cards?",
      answer: "Yes, we offer digital gift cards in various denominations. You can purchase them from our Gift Cards page.",
    },
    {
      question: "How do I apply a discount code to my order?",
      answer: "You can enter your discount code during the checkout process in the designated field before finalizing your purchase.",
    },
  ];

  const socialLabels = {
    linkedin: "LinkedIn",
    twitter: "Twitter",
    github: "GitHub",
    dribbble: "Dribbble",
  };

  return (
    <div className="about-page animate-fade-in">
      <div className="about-container">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">About Us</span>
        </nav>

        {/* Flagship Dark Editorial Hero with top 4 KPIs */}
        <header className="about-hero-banner">
          <div className="about-hero-grid-bg" aria-hidden="true" />
          <div className="about-hero-content">
            <span className="about-hero-eyebrow">About WE_SELL</span>
            <h1>About Us</h1>
            <p className="about-hero-text">
              Building the future of e-commerce, one transaction at a time.
              A platform dedicated to providing seamless shopping experiences with innovation and trust.
            </p>
            <div className="about-hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg">
                Start Shopping <ArrowRightIcon size={17} />
              </Link>
              <Link to="/careers" className="btn btn-lg about-hero-secondary">
                View Open Roles
              </Link>
            </div>
          </div>

          <div className="hero-kpi-strip" aria-label="Key milestones">
            {flagshipStats.map((stat) => (
              <StatCounter key={stat.label} label={stat.label} value={stat.value} />
            ))}
          </div>
        </header>

        {/* Story & Mission Split */}
        <section className="about-grid" aria-label="Story and Mission">
          <article className="info-card">
            <span className="about-section-label">Who We Are</span>
            <h2 className="section-title">Our Story</h2>
            <p className="about-prose">
              Established on 12th December, 2020, WE_SELL.com started with a simple idea: to make high-quality products accessible to everyone.
              Founded by Spandan Das and his visionary team, we have grown from a small startup to a trusted name in the digital marketplace.
            </p>
            <p className="about-prose">
              We have expanded our reach to serve customers in over 23 countries. Our platform now hosts over 50 million users and has facilitated over $90 Billion in transactions.
              With a dedicated workforce of over 20000 employees, including more than 100 software engineers, and a net worth of $2 Billion, we ensure excellence in every interaction.
            </p>
          </article>

          <article className="info-card">
            <span className="about-section-label">Purpose</span>
            <h2 className="section-title">Our Mission</h2>
            <p className="about-prose">
              Our mission is to make online shopping easy, reliable, and fun. We believe in the power of technology to transform the way we shop,
              bringing innovation and quality to every transaction. We are committed to delivering exceptional customer service.
            </p>
            <p className="about-prose">
              We strive to create a community where customers feel valued and empowered.
              Our goal is to be more than just an e-commerce platform; we want to be a trusted partner in our customers&apos; shopping journeys.
              We are dedicated to sustainability and ethical business practices.
            </p>
            <div className="mission-media">
              <div className="mission-media-frame">
                {!missionImgError ? (
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                    alt="WE_SELL team collaborating"
                    className="mission-image"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setMissionImgError(true)}
                  />
                ) : (
                  <div className="mission-fallback">
                    Dedicated to sustainability, quality, and exceptional customer service.
                  </div>
                )}
              </div>
            </div>
          </article>
        </section>

        {/* Remaining 12 Stats in clean 4x3 Matrix */}
        <section className="about-stats-section" aria-label="WE_SELL by the numbers">
          <div className="about-section-header">
            <span className="about-section-label">Scale &amp; Reach</span>
            <h2>WE_SELL by the Numbers</h2>
          </div>
          <div className="stats-grid">
            {stats.map((stat) => (
              <StatCounter
                key={stat.label}
                label={stat.label}
                value={stat.value}
                animate={stat.animate !== false}
              />
            ))}
          </div>
        </section>

        {/* Alternating Journey Timeline */}
        <section className="timeline-section" aria-label="Our Journey">
          <div className="about-section-header">
            <span className="about-section-label">Milestones</span>
            <h2>Our Journey</h2>
          </div>
          <div className="timeline-container">
            {timelineEvents.map((event, index) => (
              <div key={index} className={`timeline-item ${index % 2 === 0 ? "left" : "right"}`}>
                <div className="timeline-dot" aria-hidden="true" />
                <div className="timeline-content">
                  <span className="timeline-year">{event.year}</span>
                  <h3 className="timeline-title">{event.title}</h3>
                  <p className="timeline-desc">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Redesigned Meet Our Team: Founder Spotlight + 3x2 Portrait Gallery */}
        <section className="team-section" aria-label="Meet Our Team">
          <div className="about-section-header">
            <span className="about-section-label">Leadership</span>
            <h2>Meet Our Team</h2>
          </div>

          <article className="founder-spotlight">
            <div className="founder-portrait-wrap">
              <PortraitImage name={founder.name} image={founder.image} />
            </div>
            <div className="founder-info">
              <span className="founder-eyebrow">Leadership Spotlight</span>
              <h3>{founder.name}</h3>
              <p className="founder-role">{founder.role}</p>
              <p className="founder-bio">
                Founded WE_SELL.com in San Francisco on 12th December, 2020 with a simple vision:
                to make high-quality products accessible to everyone and build a trusted global marketplace.
              </p>
              <div className="team-socials">
                {Object.entries(founder.socials).map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    className="social-link"
                    aria-label={`${founder.name} on ${socialLabels[platform] || platform}`}
                  >
                    <SocialIcon platform={platform} />
                  </a>
                ))}
              </div>
            </div>
          </article>

          <div className="team-portrait-grid">
            {leadershipTeam.map((member) => (
              <article key={member.name} className="team-portrait-card">
                <div className="team-portrait-media">
                  <PortraitImage name={member.name} image={member.image} />
                </div>
                <div className="team-portrait-footer">
                  <div className="team-portrait-meta">
                    <h3>{member.name}</h3>
                    <p>{member.role}</p>
                  </div>
                  <div className="team-socials">
                    {Object.entries(member.socials).map(([platform, url]) => (
                      <a
                        key={platform}
                        href={url}
                        className="social-link"
                        aria-label={`${member.name} on ${socialLabels[platform] || platform}`}
                      >
                        <SocialIcon platform={platform} />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="team-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setShowApplicationModal(true)}
            >
              Join Our Team
            </button>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="features-section" aria-label="Why Choose Us">
          <div className="about-section-header">
            <span className="about-section-label">Our Promise</span>
            <h2>Why Choose Us?</h2>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-box">
                <TruckIcon size={22} />
              </div>
              <h3>Fast Delivery</h3>
              <p>We ensure your products reach you as quickly as possible.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-box">
                <ShieldIcon size={22} />
              </div>
              <h3>Quality Products</h3>
              <p>We source only the best items for our customers.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-box">
                <PhoneIcon size={22} />
              </div>
              <h3>24/7 Support</h3>
              <p>Our team is always here to help you with any queries.</p>
            </div>
          </div>
        </section>

        {/* 11 Accessible FAQs */}
        <section className="faq-section" aria-label="Frequently Asked Questions">
          <div className="about-section-header">
            <span className="about-section-label">Common Questions</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className="faq-item">
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span className="faq-question-text">{faq.question}</span>
                    <span className={`faq-toggle ${isOpen ? "open" : ""}`} aria-hidden="true">
                      <ChevronDownIcon size={18} />
                    </span>
                  </button>
                  {isOpen && <div className="faq-answer">{faq.answer}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="about-cta-band">
          <h2>Ready to explore our catalog?</h2>
          <p>Browse curated products backed by fast delivery, secure checkout, and easy returns.</p>
          <Link to="/shop" className="btn btn-primary btn-lg">
            Start Shopping <ArrowRightIcon size={17} />
          </Link>
        </section>
      </div>

      {/* Job Application Modal */}
      {showApplicationModal && (
        <div className="modal-overlay" onClick={() => setShowApplicationModal(false)}>
          <div
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-apply-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title" id="about-apply-title">
                Join Our Team
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close modal"
                onClick={() => setShowApplicationModal(false)}
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleApplicationSubmit}>
              <div className="form-group">
                <label htmlFor="about-app-name">Full Name</label>
                <input id="about-app-name" type="text" required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label htmlFor="about-app-email">Email</label>
                <input id="about-app-email" type="email" required placeholder="john@example.com" />
              </div>
              <div className="form-group">
                <label htmlFor="about-app-role">Position</label>
                <select id="about-app-role">
                  <option>Software Engineer</option>
                  <option>Product Manager</option>
                  <option>Designer</option>
                  <option>Marketing</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="about-app-resume">Resume/CV</label>
                <input id="about-app-resume" type="file" required />
              </div>
              <div className="form-group">
                <label htmlFor="about-app-cover">Cover Letter</label>
                <textarea
                  id="about-app-cover"
                  rows={4}
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowApplicationModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}