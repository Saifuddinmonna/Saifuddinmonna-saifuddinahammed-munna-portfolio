import React from "react";
import { UI } from "../utils";

const countBadge = active =>
  `shrink-0 min-w-[1.75rem] text-center text-sm font-semibold px-2 py-0.5 rounded-full transition-colors duration-200 ${
    active
      ? "bg-white/25 text-white dark:bg-slate-900/15 dark:text-slate-900"
      : "bg-[var(--background-elevated)] text-[var(--text-secondary)] group-hover:bg-white/60 dark:group-hover:bg-white/10"
  }`;

// Desktop row: gradient when selected, soft gradient + accent bar + slide on hover
const CategoryRow = ({ label, count, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-lg px-4 py-3 text-left text-base font-semibold transition-[transform,background-color,box-shadow,border-color] duration-200 ${UI.focus} ${
      active
        ? `${UI.filledGradient} shadow-md`
        : "border border-transparent text-[var(--text-primary)] hover:translate-x-1 hover:border-[var(--border-color)] hover:bg-gradient-to-r hover:from-blue-500/15 hover:to-cyan-500/10 hover:shadow-sm"
    }`}
  >
    {/* accent bar that grows on hover */}
    {!active && (
      <span className="absolute left-0 top-1/2 h-0 w-1 -translate-y-1/2 rounded-r bg-gradient-to-b from-blue-600 to-cyan-500 transition-[height] duration-200 group-hover:h-3/5" />
    )}
    <span className="truncate">{label}</span>
    {typeof count === "number" && <span className={countBadge(active)}>{count}</span>}
  </button>
);

// Mobile chip
const CategoryChip = ({ label, count, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`group shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-[transform,background-color,box-shadow] duration-200 active:scale-95 ${UI.focus} ${
      active
        ? `${UI.filledGradient} shadow-md`
        : `${UI.outline}`
    }`}
  >
    {label}
    {typeof count === "number" && <span className="ml-2 opacity-80">{count}</span>}
  </button>
);

const RowSkeleton = () => (
  <div className="space-y-2" aria-hidden="true">
    {[70, 55, 80, 60, 65].map((w, i) => (
      <div key={i} className="h-11 animate-pulse rounded-lg bg-[var(--background-elevated)]" style={{ width: `${w + 20}%` }} />
    ))}
  </div>
);

const CategorySidebar = ({
  allCategories,
  selectedCategory,
  setSelectedCategory,
  counts = {},
  total,
  isLoading = false,
}) => {
  const categories = Array.isArray(allCategories) ? allCategories : [];
  const norm = s => String(s || "").trim().toLowerCase();
  const loading = isLoading && categories.length === 0;

  return (
    <aside className="w-full shrink-0 md:w-64 lg:w-72" aria-label="Project categories">
      {/* Mobile: horizontal chips */}
      <div className="md:hidden">
        <div className="work-chips -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2">
          <CategoryChip
            label="All Projects"
            count={total}
            active={selectedCategory === null}
            onClick={() => setSelectedCategory(null)}
          />
          {categories.map(category => (
            <CategoryChip
              key={category}
              label={category}
              count={counts[norm(category)]}
              active={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            />
          ))}
        </div>
      </div>

      {/* Desktop: sticky card */}
      <div className="sticky top-24 hidden overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] shadow-md md:block">
        <div className="bg-gradient-to-r from-blue-700 to-cyan-700 px-5 py-4 dark:from-blue-500 dark:to-cyan-500">
          <h3 className="text-lg font-bold tracking-wide text-white dark:text-slate-900">Categories</h3>
        </div>
        <div className="space-y-1.5 p-3">
          {loading ? (
            <RowSkeleton />
          ) : (
            <>
              <CategoryRow
                label="All Projects"
                count={total}
                active={selectedCategory === null}
                onClick={() => setSelectedCategory(null)}
              />
              {categories.map(category => (
                <CategoryRow
                  key={category}
                  label={category}
                  count={counts[norm(category)]}
                  active={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </aside>
  );
};

export default CategorySidebar;
