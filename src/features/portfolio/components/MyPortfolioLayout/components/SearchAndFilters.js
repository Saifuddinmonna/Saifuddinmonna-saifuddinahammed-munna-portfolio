import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { FaSearch, FaThLarge, FaList, FaSort, FaPalette } from "react-icons/fa";
import Tooltip from "./Tooltip";

/**
 * Card-style picker.
 *
 * Why it used to hide under the cards: the menu was `absolute` inside a framer-motion
 * wrapper that gets `transform: scale()` on hover. A transformed element creates its own
 * stacking context, so the menu's z-[999] only counted INSIDE that wrapper and the cards
 * rendered later in the page painted on top of it.
 * Fix: render the menu in a portal on <body> (fixed position, above everything).
 */
const StyleMenu = ({ currentStyle, setCurrentStyle, STYLE_OPTIONS, buttonVariants, commonButtonStyles }) => {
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
      <motion.div
        className="relative"
        variants={buttonVariants}
        initial="initial"
        whileHover="hover"
        whileTap="tap"
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          className={`px-4 py-2 rounded-md bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--background-elevated)] ${commonButtonStyles}`}
        >
          <FaPalette className="h-4 w-4 inline-block mr-2" />
          <span>Style: {currentStyle}</span>
        </button>
      </motion.div>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: pos.top, right: pos.right, zIndex: 9999 }}
            className="w-48 overflow-hidden bg-[var(--background-paper)] rounded-md shadow-lg border border-[var(--border-color)]"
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
                className={`w-full text-left px-4 py-2 transition-colors duration-150 ${
                  currentStyle === style
                    ? "bg-[var(--primary-main)] text-white"
                    : "text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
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
  buttonVariants,
  commonButtonStyles,
}) => {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-4">
      {/* Search Input */}
      <div className="flex-1 min-w-[200px]">
        <Tooltip text="Search projects by name, category, or technology">
          <div className="relative">
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-md border border-[var(--border-color)] bg-[var(--background-paper)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent shadow-md hover:shadow-lg transition-all duration-300"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--text-secondary)]" />
          </div>
        </Tooltip>
      </div>

      {/* Sort By Dropdown */}
      <Tooltip text="Sort projects by different criteria">
        <motion.div
          className="relative"
          variants={buttonVariants}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
        >
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className={`appearance-none bg-[var(--background-paper)] border border-[var(--border-color)] text-[var(--text-primary)] py-2 px-4 pr-8 rounded-md leading-tight focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent ${commonButtonStyles}`}
          >
            <option value={SORT_OPTIONS.NEWEST}>Newest</option>
            <option value={SORT_OPTIONS.OLDEST}>Oldest</option>
            <option value={SORT_OPTIONS.NAME_ASC}>Name (A-Z)</option>
            <option value={SORT_OPTIONS.NAME_DESC}>Name (Z-A)</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[var(--text-secondary)]">
            <FaSort className="fill-current h-4 w-4" />
          </div>
        </motion.div>
      </Tooltip>

      {/* Card style picker (all 5 styles stay available) */}
      <Tooltip text="Change the visual style of project cards">
        <StyleMenu
          currentStyle={currentStyle}
          setCurrentStyle={setCurrentStyle}
          STYLE_OPTIONS={STYLE_OPTIONS}
          buttonVariants={buttonVariants}
          commonButtonStyles={commonButtonStyles}
        />
      </Tooltip>

      {/* View Mode Buttons */}
      <Tooltip text="Change the number of cards per row">
        <motion.div
          className="flex rounded-md shadow-sm"
          variants={buttonVariants}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
        >
          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.GRID_1)}
            className={`px-4 py-2 rounded-l-md border border-[var(--border-color)] ${
              viewMode === VIEW_MODES.GRID_1
                ? "bg-[var(--primary-main)] text-white border-[var(--primary-main)]"
                : "bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
            } focus:z-10 focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent transition-colors duration-200 ${commonButtonStyles}`}
            aria-label="1 card per row"
          >
            <FaThLarge className="transform rotate-45" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.GRID_2)}
            className={`px-4 py-2 border-t border-b border-[var(--border-color)] ${
              viewMode === VIEW_MODES.GRID_2
                ? "bg-[var(--primary-main)] text-white border-[var(--primary-main)]"
                : "bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
            } focus:z-10 focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent transition-colors duration-200 ${commonButtonStyles}`}
            aria-label="2 cards per row"
          >
            <div className="flex gap-1">
              <FaThLarge className="transform rotate-45" />
              <FaThLarge className="transform rotate-45" />
            </div>
          </button>
          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.GRID_3)}
            className={`px-4 py-2 border-t border-b border-[var(--border-color)] ${
              viewMode === VIEW_MODES.GRID_3
                ? "bg-[var(--primary-main)] text-white border-[var(--primary-main)]"
                : "bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
            } focus:z-10 focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent transition-colors duration-200 ${commonButtonStyles}`}
            aria-label="3 cards per row"
          >
            <div className="flex gap-1">
              <FaThLarge className="transform rotate-45" />
              <FaThLarge className="transform rotate-45" />
              <FaThLarge className="transform rotate-45" />
            </div>
          </button>
          <button
            type="button"
            onClick={() => setViewMode(VIEW_MODES.LIST)}
            className={`px-4 py-2 rounded-r-md border border-[var(--border-color)] ${
              viewMode === VIEW_MODES.LIST
                ? "bg-[var(--primary-main)] text-white border-[var(--primary-main)]"
                : "bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
            } focus:z-10 focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)] focus:border-transparent transition-colors duration-200 ${commonButtonStyles}`}
            aria-label="List view"
          >
            <FaList />
          </button>
        </motion.div>
      </Tooltip>
    </div>
  );
};

export default SearchAndFilters;
