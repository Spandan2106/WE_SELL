import React, { useState, useEffect } from "react";
import "./CookieConsent.css";

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (!consent) {
        setIsVisible(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const acceptCookies = () => {
    try {
      localStorage.setItem("cookieConsent", "true");
    } catch {
      // Ignore
    }
    setIsVisible(false);
  };

  const declineCookies = () => {
    try {
      localStorage.setItem("cookieConsent", "declined");
    } catch {
      // Ignore
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-consent-banner" role="dialog" aria-label="Cookie preferences">
      <div className="cookie-content">
        <p>
          We use cookies to enhance your browsing experience and keep your
          shopping session seamless. By clicking &ldquo;Accept All&rdquo;, you
          consent to our use of cookies.
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={declineCookies}>
          Decline
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={acceptCookies}>
          Accept All
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;