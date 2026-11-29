import React from "react";
import "../styles/BlogRedesign.css";

const BlogError = ({ error, onRetry }) => {
  const message = error?.response?.data?.message || error?.message || "Something went wrong";
  return (
    <div className="bp-scope bp-page">
      <div className="bp-container">
        <div className="bp-empty" role="alert">
          <div style={{ fontSize: "3rem" }} aria-hidden="true">
            ⚠️
          </div>
          <h3>Could not load blog posts</h3>
          <p>{message}</p>
          <div style={{ marginTop: "1.5rem" }}>
            <button type="button" className="bp-btn" onClick={onRetry || (() => window.location.reload())}>
              Try again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogError;
