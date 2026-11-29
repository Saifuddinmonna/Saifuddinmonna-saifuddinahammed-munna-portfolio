import React, { memo } from "react";
import "../styles/BlogRedesign.css";

const TABS = [
  { id: "all", label: "All Posts" },
  { id: "category", label: "Categories" },
  { id: "search", label: "Search" },
];

const BlogTabs = memo(({ activeTab, setActiveTab, setSelectedCategory, setSearchQuery }) => {
  const handleTabClick = tab => {
    setActiveTab(tab);
    if (tab === "all") {
      setSelectedCategory([]);
      setSearchQuery("");
    }
  };

  return (
    <div role="tablist" className="flex flex-wrap justify-center gap-3 mb-6">
      {TABS.map(tab => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => handleTabClick(tab.id)}
          className="bp-tab"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
});

BlogTabs.displayName = "BlogTabs";

export default BlogTabs;
