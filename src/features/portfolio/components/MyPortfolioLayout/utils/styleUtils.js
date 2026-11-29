import { STYLE_OPTIONS, VIEW_MODES } from "./constants";

/*
 * Shared look for the My Work page, the project details page and the home cards.
 * Colors work in light and dark mode:
 *  - light: --primary-main is blue-500, white text on it is only 3.7:1, so filled buttons use blue-700 (6.7:1)
 *  - dark : --primary-main is blue-300, white text on it is ~1.8:1, so filled buttons switch to dark text (9:1)
 *
 * No underline anywhere on buttons: they are links styled as buttons, and the color/lift on hover
 * already shows they are clickable (underline is only for links inside running text).
 */
export const UI = {
  // ----- filled buttons -----
  filled:
    "no-underline hover:no-underline bg-blue-700 text-white hover:bg-blue-800 dark:bg-[var(--primary-main)] dark:text-slate-900 dark:hover:bg-[var(--primary-light)]",
  filledGradient:
    "no-underline hover:no-underline bg-gradient-to-r from-blue-700 to-cyan-700 text-white hover:from-blue-800 hover:to-cyan-800 dark:from-[var(--primary-main)] dark:to-[var(--secondary-main)] dark:text-slate-900 dark:hover:from-[var(--primary-light)] dark:hover:to-[var(--secondary-light)]",

  // ----- soft buttons / category rows: a light gradient is always there, hover slides it to a deeper tone -----
  soft:
    "no-underline hover:no-underline border border-blue-200 bg-gradient-to-r from-blue-50 via-cyan-50 to-blue-200 bg-[length:200%_100%] bg-left text-blue-950 transition-all duration-300 hover:bg-right hover:border-blue-400 dark:border-blue-400/30 dark:from-blue-500/15 dark:via-cyan-500/15 dark:to-blue-500/40 dark:text-blue-50 dark:hover:border-blue-300/70",

  // ----- cards -----
  // crisp 1px border + faint outer ring (visible in dark mode) + shadow (a soft blue glow in dark mode)
  edge:
    "border border-slate-300 ring-1 ring-black/[0.04] shadow-md dark:border-slate-600 dark:ring-white/10 dark:shadow-[0_8px_28px_-10px_rgba(96,165,250,0.35)]",
  // grid cards: lift + blue border + bigger shadow on hover
  lift:
    "transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-blue-500/70 hover:shadow-xl hover:shadow-blue-500/15 dark:hover:border-blue-400/80 dark:hover:shadow-blue-400/25",
  // big content blocks: no movement, only border + shadow
  edgeHover:
    "transition-[box-shadow,border-color] duration-300 hover:border-blue-500/70 hover:shadow-lg hover:shadow-blue-500/10 dark:hover:border-blue-400/70",
  // faint blue wash that fades in over a card while hovering (use inside a `group relative` card)
  hoverTint:
    "pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-blue-400/10 dark:to-cyan-400/10",

  // ----- misc -----
  outline:
    "no-underline hover:no-underline bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--primary-main)] hover:bg-[var(--background-elevated)]",
  focus:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background-default)]",
  field:
    "bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)] placeholder:text-[var(--text-secondary)]",
};

const SOFT_TAG =
  "border border-blue-200 bg-blue-50 text-blue-950 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-50";

// ===== Style variants for different preview modes =====
export const getStyleClasses = style => {
  switch (style) {
    case STYLE_OPTIONS.MODERN:
      return {
        card: `bg-gradient-to-br from-[var(--background-paper)] to-[var(--background-elevated)] ${UI.edge} ${UI.lift}`,
        title: "text-blue-700 dark:text-[var(--primary-light)]",
        titleHover: "group-hover:text-cyan-800 dark:group-hover:text-[var(--secondary-light)]",
        category: "text-cyan-800 dark:text-[var(--secondary-light)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filledGradient,
        secondary: UI.soft,
        tag: SOFT_TAG,
      };
    case STYLE_OPTIONS.MINIMAL:
      return {
        card: `bg-[var(--background-paper)] border border-slate-300 shadow-sm dark:border-slate-600 ${UI.lift}`,
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-[var(--text-secondary)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filled,
        secondary: UI.soft,
        tag: SOFT_TAG,
      };
    case STYLE_OPTIONS.GRADIENT:
      return {
        card: `bg-gradient-to-r from-blue-500/10 to-cyan-500/10 ${UI.edge} ${UI.lift}`,
        title: "text-blue-700 dark:text-[var(--primary-light)]",
        titleHover: "group-hover:text-cyan-800 dark:group-hover:text-[var(--secondary-light)]",
        category: "text-cyan-800 dark:text-[var(--secondary-light)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filledGradient,
        secondary: UI.soft,
        tag: SOFT_TAG,
      };
    case STYLE_OPTIONS.NEUMORPHIC:
      return {
        card: `bg-[var(--background-paper)] border border-slate-300 shadow-[5px_5px_10px_rgba(0,0,0,0.12),-5px_-5px_10px_rgba(255,255,255,0.08)] dark:border-slate-600 ${UI.lift}`,
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-[var(--text-secondary)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filled,
        secondary: UI.soft,
        tag: SOFT_TAG,
      };
    default:
      return {
        card: `bg-[var(--background-paper)] ${UI.edge} ${UI.lift}`,
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-blue-700 dark:text-[var(--secondary-main)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filled,
        secondary: UI.soft,
        tag: SOFT_TAG,
      };
  }
};

// Grid columns for each view mode (shared by the real list and the loading skeleton)
export const getGridClass = viewMode => {
  switch (viewMode) {
    case VIEW_MODES.GRID_1:
    case VIEW_MODES.LIST:
      return "grid-cols-1";
    case VIEW_MODES.GRID_2:
      return "grid-cols-1 md:grid-cols-2";
    default:
      return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
  }
};
