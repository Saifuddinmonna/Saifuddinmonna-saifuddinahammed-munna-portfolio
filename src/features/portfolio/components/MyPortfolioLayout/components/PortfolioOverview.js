import React from "react";

const PortfolioOverview = ({ overview, showMore, setShowMore }) => (
  <div className="mt-4">
    <h4 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Overview</h4>
    {(showMore ? overview : overview.slice(0, 2)).map((item, index) => (
      <p key={index} className="mb-1.5 text-base leading-relaxed text-[var(--text-secondary)]">
        {item}
      </p>
    ))}
    {overview.length > 2 && (
      <button
        type="button"
        onClick={() => setShowMore(!showMore)}
        className="mt-2 rounded text-base font-semibold text-blue-700 no-underline transition-colors duration-200 hover:text-cyan-800 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] dark:text-[var(--primary-light)] dark:hover:text-[var(--secondary-light)]"
      >
        {showMore ? "Show Less" : "Show More"}
      </button>
    )}
  </div>
);

export default PortfolioOverview;
