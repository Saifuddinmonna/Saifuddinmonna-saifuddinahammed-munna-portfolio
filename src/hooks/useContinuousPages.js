import { useState, useLayoutEffect, useEffect, useRef, useCallback } from "react";

/**
 * Continuous-scroll "pages".
 *
 * The WHOLE post is rendered once and scrolls as a single long document.
 * "Pages" are just markers placed every ~wordsPerPage words at block boundaries
 * (measured from the rendered DOM, so HTML is never cut in the middle of a tag).
 *
 *  - the current page follows the scroll position live
 *  - goToPage(n) smooth-scrolls to the start of page n
 */

// Reading line = a point just under the fixed navbar (64px) + progress bar (~32px)
export const READING_LINE = 120;
const SCROLL_OFFSET = 112; // page start lands just above the reading line

const WRAPPER_TAGS = new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "BODY"]);

const countWords = text => {
  const t = (text || "").trim();
  return t ? t.split(/\s+/).length : 0;
};

// Find the element whose children are the real content blocks (p, h2, table, ...)
const findBlockParent = root => {
  let el = root;
  while (
    el.children.length === 1 &&
    WRAPPER_TAGS.has(el.firstElementChild.tagName) &&
    el.firstElementChild.children.length > 0
  ) {
    el = el.firstElementChild;
  }
  return el;
};

const computePages = (root, wordsPerPage, minWords) => {
  const blocks = Array.from(findBlockParent(root).children);
  const pages = [];
  let cur = { start: null, words: 0 };

  for (const block of blocks) {
    if (!cur.start) cur.start = block;
    cur.words += countWords(block.textContent);
    if (cur.words >= wordsPerPage) {
      pages.push(cur);
      cur = { start: null, words: 0 };
    }
  }

  if (cur.start) {
    // a too-short tail joins the previous page instead of being a tiny last page
    if (pages.length > 0 && cur.words < minWords) {
      pages[pages.length - 1].words += cur.words;
    } else {
      pages.push(cur);
    }
  }
  return pages;
};

export const useContinuousPages = (contentRef, html, wordsPerPage = 250, minWords = 200) => {
  const pagesRef = useRef([]);
  const computeRef = useRef(null);
  const currentRef = useRef(1);
  const lockRef = useRef(false); // true while a click-triggered smooth scroll is running
  const lockTimer = useRef(null);

  const [meta, setMeta] = useState({ totalPages: 0, wordCounts: [] });
  const [currentPage, setCurrentPageState] = useState(1);

  const setCurrentPage = useCallback(n => {
    currentRef.current = n;
    setCurrentPageState(n);
  }, []);

  // 1) Measure page boundaries once the full content is in the DOM
  useLayoutEffect(() => {
    const host = contentRef.current;
    if (!host || !html) {
      pagesRef.current = [];
      setMeta({ totalPages: 0, wordCounts: [] });
      return;
    }
    const root = host.querySelector(".tinymce-viewer") || host;
    const pages = computePages(root, wordsPerPage, minWords);
    pagesRef.current = pages;
    setMeta({ totalPages: pages.length, wordCounts: pages.map(p => p.words) });
    setCurrentPage(1);
  }, [contentRef, html, wordsPerPage, minWords, setCurrentPage]);

  // 2) Follow the scroll position live
  useEffect(() => {
    if (meta.totalPages <= 1) return undefined;
    let raf = null;

    const compute = () => {
      raf = null;
      const pages = pagesRef.current;
      const host = contentRef.current;
      if (!pages.length || !host) return;

      let page = 1;
      const rect = host.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 2) {
        page = pages.length; // end of the text is on screen
      } else {
        for (let i = 0; i < pages.length; i++) {
          if (pages[i].start.getBoundingClientRect().top <= READING_LINE) page = i + 1;
          else break;
        }
      }
      if (page !== currentRef.current) setCurrentPage(page);
    };
    computeRef.current = compute;

    const onScroll = () => {
      if (lockRef.current) {
        // click-triggered scroll: keep the clicked page highlighted until it stops
        clearTimeout(lockTimer.current);
        lockTimer.current = setTimeout(() => {
          lockRef.current = false;
          compute();
        }, 200);
        return;
      }
      if (raf === null) raf = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf !== null) window.cancelAnimationFrame(raf);
      clearTimeout(lockTimer.current);
      computeRef.current = null;
    };
  }, [contentRef, meta.totalPages, setCurrentPage]);

  // 3) Jump to a page start (page number / next / prev buttons, arrow keys)
  const goToPage = useCallback(
    n => {
      const pages = pagesRef.current;
      if (n < 1 || n > pages.length) return;
      const top = pages[n - 1].start.getBoundingClientRect().top + window.pageYOffset - SCROLL_OFFSET;

      lockRef.current = true;
      clearTimeout(lockTimer.current);
      lockTimer.current = setTimeout(() => {
        // if no scroll happened (already there) release the lock
        lockRef.current = false;
        if (computeRef.current) computeRef.current();
      }, 300);

      setCurrentPage(n);
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    },
    [setCurrentPage]
  );

  const { totalPages, wordCounts } = meta;
  const words = wordCounts[currentPage - 1] || 0;

  return {
    currentPage,
    totalPages,
    goToPage,
    currentPageWordCount: words,
    currentPageReadTime: Math.max(1, Math.ceil(words / 200)),
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
};
