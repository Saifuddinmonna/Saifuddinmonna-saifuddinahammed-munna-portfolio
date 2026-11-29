import React, { useState, useMemo, memo, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaHeart, FaRegHeart, FaEdit, FaRegComment, FaLink } from "react-icons/fa";
import "../styles/BlogRedesign.css";

const hasBangla = text => /[\u0980-\u09FF]/.test(text || "");

const formatDate = value => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const BlogCard = memo(({ blog, handleLike, user, featured = false, priority = false }) => {
  const [showFullContent, setShowFullContent] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const postId = blog._id || blog.id;

  // image can be a string or { url }
  const imageUrl = useMemo(() => {
    if (!blog.image) return null;
    if (typeof blog.image === "string") return blog.image;
    if (typeof blog.image === "object" && blog.image.url) return blog.image.url;
    return null;
  }, [blog.image]);

  const categoryBadges = useMemo(() => {
    if (Array.isArray(blog.categories) && blog.categories.length > 0) {
      return blog.categories.map(cat =>
        typeof cat === "object" && cat.name ? cat.name : typeof cat === "string" ? cat : "General"
      );
    }
    if (blog.category) {
      if (typeof blog.category === "object" && blog.category.name) return [blog.category.name];
      if (typeof blog.category === "string") return [blog.category];
    }
    return ["General"];
  }, [blog.categories, blog.category]);

  const { plainText, truncatedText, hasMoreContent } = useMemo(() => {
    const source = blog.excerpt || blog.content || "";
    if (!source) return { plainText: "", truncatedText: "No content available", hasMoreContent: false };
    const text = source.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    const words = text.split(" ");
    return {
      plainText: text,
      truncatedText: words.slice(0, 80).join(" "),
      hasMoreContent: words.length > 80,
    };
  }, [blog.excerpt, blog.content]);

  const hasLiked = useMemo(() => {
    if (!user) return false;
    return (blog.likes || []).some(like => like.email === user.email);
  }, [user, blog.likes]);

  const isAdmin = user?.role === "admin";
  const isAuthor = user?.email && blog.author?.email && user.email === blog.author.email;
  const canEdit = isAdmin || isAuthor;

  const titleIsBn = hasBangla(blog.title);
  const textIsBn = hasBangla(plainText);
  const authorName = blog.author?.name || "Anonymous";
  const commentCount = Array.isArray(blog.comments) ? blog.comments.length : 0;
  const tags = Array.isArray(blog.tags) ? blog.tags.slice(0, 3) : [];

  const copyLink = useCallback(
    e => {
      e.preventDefault();
      const url = `${window.location.origin}/blog/${postId}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).then(
          () => toast.success("Link copied"),
          () => toast.error("Could not copy link")
        );
      } else {
        toast.error("Copy is not supported in this browser");
      }
    },
    [postId]
  );

  const showImage = imageUrl && !imageFailed;

  return (
    <article className={`bp-card ${featured ? "bp-card--featured" : ""}`}>
      {/* Media */}
      <div className="bp-card__media">
        {featured && <span className="bp-featured-flag">Latest</span>}
        {showImage ? (
          <img
            src={imageUrl}
            alt={blog.title || "Blog post image"}
            className="bp-card__img"
            style={{ opacity: imageLoaded ? 1 : 0 }}
            loading={priority ? "eager" : "lazy"}
            fetchpriority={priority ? "high" : undefined}
            decoding="async"
            ref={el => {
              if (el && el.complete && el.naturalWidth > 0 && !imageLoaded) setImageLoaded(true);
            }}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="bp-card__initial" aria-hidden="true">
            {(blog.title || "B").trim().charAt(0).toUpperCase()}
          </div>
        )}
        {blog.readTime && <span className="bp-card__time">{blog.readTime}</span>}
      </div>

      {/* Body */}
      <div className="bp-card__body">
        <div className="bp-badges">
          {categoryBadges.map((cat, idx) => (
            <span key={cat + idx} className="bp-badge">
              {cat}
            </span>
          ))}
        </div>

        <h2 className={`bp-card__title ${titleIsBn ? "bp-bn" : ""}`} lang={titleIsBn ? "bn" : undefined}>
          <Link to={`/blog/${postId}`}>{blog.title || "Untitled Post"}</Link>
        </h2>

        <p
          className={`bp-card__excerpt ${showFullContent ? "bp-card__excerpt--open" : ""} ${
            textIsBn ? "bp-bn" : ""
          }`}
          lang={textIsBn ? "bn" : undefined}
        >
          {showFullContent ? plainText : truncatedText}
          {!showFullContent && hasMoreContent && "…"}
        </p>

        {tags.length > 0 && (
          <div className="bp-tags">
            {tags.map(tag => (
              <span key={tag} className="bp-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="bp-card__footer">
          <div className="bp-author" style={{ marginTop: 0 }}>
            <div className="bp-avatar">{authorName[0]?.toUpperCase() || "A"}</div>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold" style={{ color: "var(--bp-text)" }}>
                {authorName}
              </span>
              {blog.createdAt && (
                <span className="block text-xs" style={{ color: "var(--bp-muted)" }}>
                  {formatDate(blog.createdAt)}
                </span>
              )}
            </div>
          </div>

          <div className="bp-actions">
            {hasMoreContent && (
              <button
                type="button"
                onClick={() => setShowFullContent(v => !v)}
                className="bp-link-btn"
                aria-expanded={showFullContent}
              >
                {showFullContent ? "Show Less" : "Read More"}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleLike && handleLike(postId)}
              className="bp-icon-btn"
              data-liked={hasLiked}
              title={hasLiked ? "Unlike this post" : "Like this post"}
              aria-pressed={hasLiked}
            >
              {hasLiked ? <FaHeart /> : <FaRegHeart />}
              <span>{(blog.likes || []).length}</span>
            </button>

            {commentCount > 0 && (
              <span className="bp-icon-btn" style={{ pointerEvents: "none" }} title="Comments">
                <FaRegComment />
                <span>{commentCount}</span>
              </span>
            )}

            <button type="button" onClick={copyLink} className="bp-icon-btn" title="Copy link" aria-label="Copy link">
              <FaLink />
            </button>

            {canEdit && (
              <Link to={`/blog/edit/${postId}`} className="bp-icon-btn" title="Edit this post" aria-label="Edit this post">
                <FaEdit />
              </Link>
            )}

            <Link to={`/blog/${postId}`} className="bp-cta">
              Full Post
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
});

BlogCard.displayName = "BlogCard";

export default BlogCard;
