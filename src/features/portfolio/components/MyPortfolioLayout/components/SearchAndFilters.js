import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaSearch, FaThLarge, FaList, FaSort, FaPalette } from "react-icons/fa";
import Tooltip from "./Tooltip";
import { UI } from "../utils";

/**
 * Card-style picker.
 *
 * Why it used to hide under the cards: the menu was `absolute` inside a framer-motion
 * wrapper that gets `transform: scale()` on hover. A transformed element creates its own
 * stacking context, so the menu's z-[999] only counted INSIDE that wrapper and the cards
 * rendered later in the page painted on top of it.
 * Fix: render the menu in a portal on <body> (fixed position, above everything).
 */
const StyleMenu = ({ currentStyle, setCurrentStyle, STYLE_OPTIONS }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  const toggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 8, right: Math.max(8, window.innerWidth - rect.right) });
    }
    setOpen(v => !v);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = e => {
      if (menuRef.current?.contains(e.target) || buttonRef.current?.contains(e.target)) return;
      close();
    };
    const onKeyDown = e => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open, close]);

  return (
    <>
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          className={`inline-flex items-center rounded-lg px-4 py-2.5 text-base font-medium shadow-sm transition-[background-color,border-color,box-shadow] duration-200 ${UI.outline} ${UI.focus}`}
        >
          <FaPalette className="mr-2 h-4 w-4" />
          <span>Style: {currentStyle}</span>
        </button>
      </div>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: pos.top, right: pos.right, zIndex: 9999 }}
            className="w-52 overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] shadow-xl"
          >
            {Object.values(STYLE_OPTIONS).map(style => (
              <button
                key={style}
                type="button"
                role="menuitemradio"
                aria-checked={currentStyle === style}
                onClick={() => {
                  setCurrentStyle(style);
                  close();
                }}
                className={`w-full px-4 py-2.5 text-left text-base font-medium transition-colors duration-150 ${
                  currentStyle === style
                    ? UI.filled
                    : "text-[var(--text-primary)] hover:bg-gradient-to-r hover:from-blue-500/15 hover:to-cyan-500/10"
                }`}
              >
                {style.charAt(0).toUpperCase() + style.slice(1)}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

const ViewButton = ({ active, onClick, label, rounded, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-pressed={active}
    className={`border px-4 py-2.5 transition-colors duration-200 focus:z-10 ${UI.focus} ${rounded} ${
      active
        ? `${UI.filled} border-transparent`
        : "border-[var(--border-color)] bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
    }`}
  >
    {children}
  </button>
);

const SearchAndFilters = ({
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  currentStyle,
  setCurrentStyle,
  viewMode,
  setViewMode,
  SORT_OPTIONS,
  STYLE_OPTIONS,
  VIEW_MODES,
}) => {
  const grid = n => (
    <div className="flex gap-1">
      {Array.from({ length: n }, (_, i) => (
        <FaThLarge key={i} className="rotate-45" />
      ))}
    </div>
  );

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 md:gap-4">
      {/* Search Input */}
      <div className="min-w-[200px] flex-1">
        <Tooltip text="Search projects by name, category, or technology">
          <div className="relative">
            <input
              type="search"
              placeholder="Search projects..."
              aria-label="Search projects"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={`w-full rounded-lg py-2.5 pl-11 pr-4 text-base shadow-sm transition-shadow duration-200 focus:border-[var(--primary-main)] focus:shadow-md ${UI.field} ${UI.focus}`}
            />
            <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          </div>
        </Tooltip>
      </div>

      {/* Sort By Dropdown */}
      <Tooltip text="Sort projects by different criteria">
        <div className="relative">
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            aria-label="Sort projects"
            className={`appearance-none rounded-lg py-2.5 pl-4 pr-10 text-base font-medium shadow-sm hover:border-[var(--primary-main)] ${UI.field} ${UI.focus}`}
          >
            <option value={SORT_OPTIONS.NEWEST}>Newest</option>
            <option value={SORT_OPTIONS.OLDEST}>Oldest</option>
            <option value={SORT_OPTIONS.NAME_ASC}>Name (A-Z)</option>
            <option value={SORT_OPTIONS.NAME_DESC}>Name (Z-A)</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[var(--text-secondary)]">
            <FaSort className="h-4 w-4" />
          </div>
        </div>
      </Tooltip>

      {/* Card style picker (all 5 styles stay available) */}
      <Tooltip text="Change the visual style of project cards">
        <StyleMenu currentStyle={currentStyle} setCurrentStyle={setCurrentStyle} STYLE_OPTIONS={STYLE_OPTIONS} />
      </Tooltip>

      {/* View Mode Buttons */}
      <Tooltip text="Change the number of cards per row">
        <div className="flex rounded-lg shadow-sm" role="group" aria-label="Cards per row">
          <ViewButton active={viewMode === VIEW_MODES.GRID_1} onClick={() => setViewMode(VIEW_MODES.GRID_1)} label="1 card per row" rounded="rounded-l-lg">
            {grid(1)}
          </ViewButton>
          <ViewButton active={viewMode === VIEW_MODES.GRID_2} onClick={() => setViewMode(VIEW_MODES.GRID_2)} label="2 cards per row" rounded="">
            {grid(2)}
          </ViewButton>
          <ViewButton active={viewMode === VIEW_MODES.GRID_3} onClick={() => setViewMode(VIEW_MODES.GRID_3)} label="3 cards per row" rounded="">
            {grid(3)}
          </ViewButton>
          <ViewButton active={viewMode === VIEW_MODES.LIST} onClick={() => setViewMode(VIEW_MODES.LIST)} label="List view" rounded="rounded-r-lg">
            <FaList />
          </ViewButton>
        </div>
      </Tooltip>
    </div>
  );
};

export default SearchAndFilters;
