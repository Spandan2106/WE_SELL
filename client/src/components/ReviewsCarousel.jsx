import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronRightIcon, StarIcon } from "./ui/Icons";
import "./ReviewsCarousel.css";

function getVisibleCount() {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth <= 680) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

export default function ReviewsCarousel({ reviews = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(getVisibleCount);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef(null);

  const count = reviews.length;

  // Responsive visible cards count
  useEffect(() => {
    const onResize = () => setVisibleCount(getVisibleCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const maxStart = Math.max(0, count - visibleCount);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Smooth auto-sliding one by one
  useEffect(() => {
    if (count <= 1 || isPaused || reducedMotion) return;
    const timer = setInterval(goNext, 3800);
    return () => clearInterval(timer);
  }, [count, isPaused, reducedMotion, goNext]);

  // Translate offset so the active review slides cleanly into view
  const translateIndex = Math.min(activeIndex, maxStart);
  const slideWidthPct = 100 / visibleCount;

  const handleCardSelect = (index) => {
    setActiveIndex(index);
    if (selectedReview === index) {
      // Touching the already-focused review resumes smooth sliding
      setSelectedReview(null);
      setIsPaused(false);
    } else {
      // Touching a review focuses it and pauses so user can view clearly
      setSelectedReview(index);
      setIsPaused(true);
    }
  };

  const handleResume = () => {
    setSelectedReview(null);
    setIsPaused(false);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      setSelectedReview(null);
      if (delta > 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      setSelectedReview(null);
      goNext();
    } else if (e.key === "ArrowLeft") {
      setSelectedReview(null);
      goPrev();
    }
  };

  if (!count) return null;

  const focused = selectedReview !== null ? reviews[selectedReview] : null;

  return (
    <div
      className="reviews-carousel-wrap"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Customer reviews"
    >
      <div className="reviews-controls-bar">
        <div className="reviews-heading-group">
          <h2>What Our Customers Say</h2>
          <p>Feedback from shoppers across WE_SELL — tap any review to focus or swipe to browse.</p>
        </div>

        <div className="reviews-nav-actions">
          <span className="reviews-counter">
            {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="reviews-playback-btn"
            onClick={() => {
              if (isPaused) handleResume();
              else setIsPaused(true);
            }}
            aria-label={isPaused ? "Resume auto-sliding reviews" : "Pause auto-sliding reviews"}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="reviews-icon-btn"
            onClick={() => {
              setSelectedReview(null);
              goPrev();
            }}
            aria-label="Previous review"
          >
            <span style={{ display: "inline-flex", transform: "rotate(180deg)" }}>
              <ChevronRightIcon size={17} />
            </span>
          </button>
          <button
            type="button"
            className="reviews-icon-btn"
            onClick={() => {
              setSelectedReview(null);
              goNext();
            }}
            aria-label="Next review"
          >
            <ChevronRightIcon size={17} />
          </button>
        </div>
      </div>

      <div
        className="reviews-viewport"
        onMouseEnter={() => {
          if (selectedReview === null) setIsPaused(true);
        }}
        onMouseLeave={() => {
          if (selectedReview === null) setIsPaused(false);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="reviews-track"
          style={{ transform: `translate3d(-${translateIndex * slideWidthPct}%, 0, 0)` }}
        >
          {reviews.map((review, index) => {
            const isActive = index === activeIndex;
            const initials = (review.name || "C")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={`${review.name}-${index}`}
                className="reviews-slide"
                style={{ "--slide-basis": `${slideWidthPct}%` }}
              >
                <button
                  type="button"
                  className={`reviews-card ${isActive ? "is-active" : ""}`}
                  onClick={() => handleCardSelect(index)}
                  aria-pressed={selectedReview === index}
                >
                  <div className="reviews-card-top">
                    <div className="reviews-stars" aria-label="5 out of 5 stars">
                      {[...Array(5)].map((_, s) => (
                        <StarIcon key={s} size={14} filled />
                      ))}
                    </div>
                    {selectedReview === index && (
                      <span className="reviews-state-text">Viewing</span>
                    )}
                  </div>

                  <p className="reviews-quote">&ldquo;{review.text}&rdquo;</p>

                  <div className="reviews-author-row">
                    <span className="reviews-avatar" aria-hidden="true">
                      {initials}
                    </span>
                    <div className="reviews-author-meta">
                      <strong>{review.name}</strong>
                      <span>{review.role}</span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {focused && (
        <div className="reviews-spotlight" role="region" aria-label="Selected review">
          <div className="reviews-spotlight-body">
            <div className="reviews-spotlight-meta">
              <strong style={{ color: "var(--text-main)" }}>{focused.name}</strong>
              <span aria-hidden="true">·</span>
              <span>{focused.role}</span>
              <span aria-hidden="true">·</span>
              <span className="reviews-stars" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, s) => (
                  <StarIcon key={s} size={13} filled />
                ))}
              </span>
            </div>
            <p className="reviews-spotlight-quote">&ldquo;{focused.text}&rdquo;</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = (selectedReview + 1) % count;
                setActiveIndex(next);
                setSelectedReview(next);
              }}
            >
              Next Review
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleResume}>
              Resume Sliding
            </button>
          </div>
        </div>
      )}

      <div className="reviews-dots" role="tablist" aria-label="Choose review">
        {reviews.map((review, index) => (
          <button
            key={`dot-${review.name}-${index}`}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show review by ${review.name}`}
            className={`reviews-dot ${index === activeIndex ? "active" : ""}`}
            onClick={() => {
              setActiveIndex(index);
              setSelectedReview(index);
              setIsPaused(true);
            }}
          />
        ))}
      </div>
      <p className="reviews-hint">
        {isPaused ? "Auto-slide paused — tap Resume to continue." : "Auto-sliding one review at a time."}
      </p>
    </div>
  );
}
