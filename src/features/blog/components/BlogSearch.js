import React, { memo } from "react";
import { FaSearch } from "react-icons/fa";
import "../styles/BlogRedesign.css";

const BlogSearch = memo(({ searchQuery, handleSearchQueryChange, handleSearch }) => (
  <form className="mx-auto w-full max-w-xl" onSubmit={handleSearch} role="search">
    <div className="relative">
      <input
        type="search"
        value={searchQuery}
        onChange={handleSearchQueryChange}
        placeholder="Search by title, content, or tags…  খুঁজুন"
        aria-label="Search blog posts"
        className="bp-search"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
        style={{ color: "var(--bp-muted)" }}
      >
        <FaSearch className="w-4 h-4" />
      </button>
    </div>
  </form>
));

BlogSearch.displayName = "BlogSearch";

export default BlogSearch;
