import React from "react";
import { getGridClass } from "../utils";

// Same-size placeholder cards, so the page does not jump when real data arrives
const LoadingSkeleton = ({ viewMode, count = 6 }) => (
  <div className={`grid gap-6 md:gap-8 ${getGridClass(viewMode)}`} aria-busy="true" aria-label="Loading projects">
    {Array.from({ length: count }, (_, i) => (
      <div
        key={i}
        className="animate-pulse overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--background-paper)] shadow-md"
      >
        <div className="aspect-video bg-[var(--background-elevated)]" />
        <div className="space-y-3 p-5 md:p-6">
          <div className="h-6 w-3/4 rounded bg-[var(--background-elevated)]" />
          <div className="h-4 w-1/3 rounded bg-[var(--background-elevated)]" />
          <div className="h-4 w-full rounded bg-[var(--background-elevated)]" />
          <div className="h-4 w-5/6 rounded bg-[var(--background-elevated)]" />
          <div className="flex gap-2 pt-2">
            <div className="h-10 w-28 rounded-lg bg-[var(--background-elevated)]" />
            <div className="h-10 w-20 rounded-lg bg-[var(--background-elevated)]" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default LoadingSkeleton;
