import { STYLE_OPTIONS, VIEW_MODES } from "./constants";

/*
 * Contrast notes (the theme variables change between light and dark mode):
 *  - light: --primary-main is blue-500, white text on it is only 3.7:1, so filled buttons use blue-700 (6.7:1)
 *  - dark : --primary-main is blue-300, white text on it is ~1.8:1, so filled buttons switch to dark text (9:1)
 * Every filled control uses UI.filled / UI.filledGradient so it stays readable in both modes.
 */
export const UI = {
  filled:
    "bg-blue-700 text-white hover:bg-blue-800 dark:bg-[var(--primary-main)] dark:text-slate-900 dark:hover:bg-[var(--primary-light)]",
  filledGradient:
    "bg-gradient-to-r from-blue-700 to-cyan-700 text-white hover:from-blue-800 hover:to-cyan-800 dark:from-[var(--primary-main)] dark:to-[var(--secondary-main)] dark:text-slate-900 dark:hover:from-[var(--primary-light)] dark:hover:to-[var(--secondary-light)]",
  outline:
    "bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--primary-main)] hover:bg-[var(--background-elevated)]",
  focus:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background-default)]",
  field:
    "bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)] placeholder:text-[var(--text-secondary)]",
};

// ===== Style variants for different preview modes =====
export const getStyleClasses = style => {
  switch (style) {
    case STYLE_OPTIONS.MODERN:
      return {
        card: "bg-gradient-to-br from-[var(--background-paper)] to-[var(--background-elevated)] border border-[var(--border-color)] shadow-lg hover:border-blue-500/60 hover:shadow-xl",
        title: "text-blue-700 dark:text-[var(--primary-light)]",
        titleHover: "group-hover:text-cyan-800 dark:group-hover:text-[var(--secondary-light)]",
        category: "text-cyan-800 dark:text-[var(--secondary-light)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filledGradient,
        tag: "bg-[var(--background-default)]/70 text-[var(--text-primary)] border border-[var(--border-color)]",
      };
    case STYLE_OPTIONS.MINIMAL:
      return {
        card: "bg-[var(--background-paper)] border border-[var(--border-color)] shadow-sm hover:border-blue-500/50 hover:shadow-md",
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-[var(--text-secondary)]",
        description: "text-[var(--text-secondary)]",
        button: UI.outline,
        tag: "bg-[var(--background-elevated)] text-[var(--text-primary)]",
      };
    case STYLE_OPTIONS.GRADIENT:
      return {
        card: "bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-[var(--border-color)] hover:border-blue-500/60 hover:shadow-lg",
        title: "text-blue-700 dark:text-[var(--primary-light)]",
        titleHover: "group-hover:text-cyan-800 dark:group-hover:text-[var(--secondary-light)]",
        category: "text-cyan-800 dark:text-[var(--secondary-light)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filledGradient,
        tag: "bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-color)]",
      };
    case STYLE_OPTIONS.NEUMORPHIC:
      return {
        card: "bg-[var(--background-paper)] border border-[var(--border-color)] shadow-[5px_5px_10px_rgba(0,0,0,0.12),-5px_-5px_10px_rgba(255,255,255,0.08)]",
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-[var(--text-secondary)]",
        description: "text-[var(--text-secondary)]",
        button: UI.outline,
        tag: "bg-[var(--background-elevated)] text-[var(--text-primary)]",
      };
    default:
      return {
        card: "bg-[var(--background-paper)] border border-[var(--border-color)] shadow-md hover:border-blue-500/60 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-[var(--primary-main)]/60",
        title: "text-[var(--text-primary)]",
        titleHover: "group-hover:text-blue-700 dark:group-hover:text-[var(--primary-light)]",
        category: "text-blue-700 dark:text-[var(--secondary-main)]",
        description: "text-[var(--text-secondary)]",
        button: UI.filled,
        tag: "bg-[var(--background-elevated)] text-[var(--text-primary)]",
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
