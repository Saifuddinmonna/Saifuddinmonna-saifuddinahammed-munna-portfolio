import React from "react";
import { Link } from "react-router-dom";
import { FaPenNib, FaNewspaper } from "react-icons/fa";
import "../styles/BlogRedesign.css";

const BlogHeader = ({ totalPosts = 0, user }) => (
  <section className="bp-hero bp-section">
    <span className="bp-eyebrow">
      <FaNewspaper aria-hidden="true" /> Blog &amp; Insights
    </span>
    <h1 className="bp-hero__title">
      Web Development
      <span className="bp-gradient-text block">Blog &amp; Insights</span>
    </h1>
    <p className="bp-hero__sub">
      Stay updated with the latest trends, tips, and insights in web development — tutorials,
      notes and lessons in English &amp; বাংলা.
    </p>
    <div className="bp-hero__chips">
      <span className="bp-chip">📚 {totalPosts} articles</span>
      <span className="bp-chip">🌐 English &amp; বাংলা</span>
      <span className="bp-chip">⚡ MERN · SQL · AI</span>
    </div>
    {user && (
      <div style={{ marginTop: "2rem" }}>
        <Link to="/blog/new" className="bp-btn">
          <FaPenNib aria-hidden="true" /> Write New Post
        </Link>
      </div>
    )}
  </section>
);

export default BlogHeader;
