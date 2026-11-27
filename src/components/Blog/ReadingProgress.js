import React, { useEffect, useState } from "react";
import { FaBookOpen, FaTimes } from "react-icons/fa";

const NAVBAR_HEIGHT = 64; // fixed navbar is h-16

/**
 * Tracks how far the user has scrolled through the content element (0..1).
 * Works with the normal window scroll, updates on every animation frame while
 * scrolling and on resize, and only sets state when the value really changes.
 */
const useScrollFraction = (contentRef, resetKey) => {
  const [fraction, setFraction] = useState(0);

  useEffect(() => {
    let rafId = null;

    const compute = () => {
      rafId = null;
      const el = contentRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewport = window.innerHeight;
      const readable = viewport - NAVBAR_HEIGHT; // visible reading area
      const scrollable = rect.height - readable;
      let next;
      if (scrollable <= 0) {
        // content shorter than the screen: done once its end is visible
        next = rect.bottom <= viewport ? 1 : 0;
      } else {
        next = (NAVBAR_HEIGHT - rect.top) / scrollable;
      }
      next = Math.max(0, Math.min(1, next));
      // round to 0.5% steps: smooth enough, avoids needless renders
      next = Math.round(next * 200) / 200;
      setFraction(prev => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [contentRef, resetKey]);

  return fraction;
};

/**
 * Live reading progress.
 * overall % = (finished pages + scrolled part of current page) / total pages
 */
const ReadingProgress = ({
  contentRef,
  currentPage,
  totalPages,
  currentPageReadTime,
  currentPageWordCount,
}) => {
  const [showBar, setShowBar] = useState(true);
  const fraction = useScrollFraction(contentRef, currentPage);

  if (totalPages <= 1) return null;

  const overall = Math.max(
    0,
    Math.min(100, (((currentPage - 1) + fraction) / totalPages) * 100)
  );
  const overallText = Math.round(overall);
  const pageText = Math.round(fraction * 100);

  return (
    <>
      {/* Desktop: floating indicator on the right (hidden on phones) */}
      <div
        className="hidden md:block fixed top-1/2 right-4 -translate-y-1/2 z-40 floating-page-indicator rounded-lg p-3 shadow-lg"
        aria-live="off"
      >
        <div className="text-center">
          <div className="text-[10px] text-[var(--text-secondary)] mb-1 font-medium tracking-wide">
            PAGE
          </div>
          <div className="text-xl font-bold text-[var(--primary-main)] leading-none">
            {currentPage}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mb-2">of {totalPages}</div>
          <div className="w-16 bg-[var(--background-default)] rounded-full h-1.5 mx-auto overflow-hidden">
            <div
              className="h-1.5 rounded-full"
              style={{
                width: `${overall}%`,
                background: "linear-gradient(90deg, var(--primary-main), var(--primary-dark))",
              }}
            />
          </div>
          <div className="text-xs font-semibold text-[var(--primary-main)] mt-1">
            {overallText}%
          </div>
          <div className="text-[10px] text-[var(--text-secondary)]">this page {pageText}%</div>
        </div>
      </div>

      {/* Top progress bar (all screens) - sits right under the fixed navbar */}
      {showBar ? (
        <div className="reading-progress-bar">
          <div className="reading-progress-inner">
            <FaBookOpen size={11} className="text-[var(--primary-main)] flex-shrink-0" />
            <div className="reading-progress-track">
              <div className="reading-progress-fill" style={{ width: `${overall}%` }} />
            </div>
            <span className="text-xs font-bold text-[var(--primary-main)] flex-shrink-0 tabular-nums">
              {overallText}%
            </span>
            <span className="text-xs text-[var(--text-secondary)] flex-shrink-0 tabular-nums">
              P{currentPage}/{totalPages}
            </span>
            <span className="text-xs text-[var(--text-secondary)] flex-shrink-0 hidden md:inline">
              ~{currentPageReadTime}min · {currentPageWordCount}w
            </span>
            <button
              onClick={() => setShowBar(false)}
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex-shrink-0"
              title="Hide"
              aria-label="Hide progress bar"
            >
              <FaTimes size={11} />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowBar(true)}
          className="reading-progress-show-btn"
          title="Show progress bar"
          aria-label="Show progress bar"
        >
          <FaBookOpen size={14} />
          <span className="text-xs font-bold tabular-nums">{overallText}%</span>
        </button>
      )}
    </>
  );
};

export default React.memo(ReadingProgress);
