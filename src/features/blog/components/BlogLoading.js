import React from "react";
import "../styles/BlogRedesign.css";

/** One skeleton card – same shape as the real BlogCard so nothing jumps when data arrives */
export const BlogCardSkeleton = () => (
  <div className="bp-card" aria-hidden="true" style={{ transform: "none" }}>
    <div className="bp-skel" style={{ height: "13rem", borderRadius: 0 }} />
    <div className="bp-card__body">
      <div className="bp-badges">
        <div className="bp-skel" style={{ height: 22, width: 80, borderRadius: 999 }} />
        <div className="bp-skel" style={{ height: 22, width: 60, borderRadius: 999 }} />
      </div>
      <div className="bp-skel" style={{ height: 22, width: "92%", marginBottom: 10 }} />
      <div className="bp-skel" style={{ height: 22, width: "65%", marginBottom: 18 }} />
      <div className="bp-skel" style={{ height: 12, width: "100%", marginBottom: 8 }} />
      <div className="bp-skel" style={{ height: 12, width: "96%", marginBottom: 8 }} />
      <div className="bp-skel" style={{ height: 12, width: "70%", marginBottom: 22 }} />
      <div className="bp-card__footer" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div className="bp-skel" style={{ height: 38, width: 38, borderRadius: 999 }} />
        <div style={{ flex: 1 }}>
          <div className="bp-skel" style={{ height: 12, width: "50%", marginBottom: 6 }} />
          <div className="bp-skel" style={{ height: 10, width: "30%" }} />
        </div>
        <div className="bp-skel" style={{ height: 32, width: 92, borderRadius: 999 }} />
      </div>
    </div>
  </div>
);

const GRID = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
};

/** Shown while posts are loading (instead of "No post found") */
const BlogLoading = ({ count = 6, columns = 3 }) => (
  <div role="status" aria-live="polite" aria-busy="true">
    <div className="bp-loading-note">
      <span className="bp-spinner" />
      <span>Loading… please wait</span>
    </div>
    <div className={`grid ${GRID[columns] || GRID[3]} gap-5 sm:gap-7 lg:gap-8`}>
      {Array.from({ length: count }).map((_, i) => (
        <BlogCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

export default BlogLoading;
