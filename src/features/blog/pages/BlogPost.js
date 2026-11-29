import React, { useState, useRef, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { blogService } from "../services/blogService";
import { useAuth } from "../../auth/context/AuthContext";
import { toast } from "react-hot-toast";
import {
  FaHeart,
  FaRegHeart,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes,
  FaBookOpen,
} from "react-icons/fa";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import TinyMCEViewer from "../../../shared/components/editor/TinyMCEViewer";
import BlogPagination from "../components/PostPagination/BlogPagination";
import { useContinuousPages } from "../hooks/useContinuousPages";
import ReadingProgress from "../components/ReadingProgress";
import "../components/PostPagination/BlogPagination.css";
import "../styles/BlogRedesign.css";
import { BlogCardSkeleton } from "../components/BlogLoading";

// Utility to normalize internal anchor links
function normalizeInternalAnchors(html) {
  return html.replace(
    /<a\s+([^>]*?)href=["'](?:https?:\/\/[^\/]+)?\/blog\/[^"'#]+(#_[^"']+)["']/gi,
    '<a $1href="$2"'
  );
}

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Debug route parameters (can be removed in production)
  // console.log("BlogPost - Route ID:", id);
  // console.log("BlogPost - Current URL:", window.location.href);
  // console.log("BlogPost - Pathname:", window.location.pathname);

  // Reset content loaded state when ID changes
  useEffect(() => {
    setContentLoaded(false);
  }, [id]);

  const [comment, setComment] = useState("");
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");
  // For copy-to-clipboard feedback per badge
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [showPagination, setShowPagination] = useState(true);
  const [contentLoaded, setContentLoaded] = useState(false);
  const contentContainerRef = useRef(null); // ref to the content block (page scrolls normally)

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      setShowScrollTop(scrollY > 200);
      setShowScrollBottom(scrollY + windowHeight < docHeight - 200);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const scrollToBottom = () =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });

  const {
    data: response,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["blog", id],
    queryFn: async () => {
      const response = await blogService.getBlog(id);
      return response;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes cache for large posts
    retry: 2,
    enabled: !!id, // Only run query if id exists
  });

  const post = response?.data || response;

  // Debug post data (can be removed in production)
  // console.log("BlogPost - Post data:", post);
  // console.log("BlogPost - Post content length:", post?.content?.length);
  // console.log("BlogPost - Is loading:", isLoading);
  // console.log("BlogPost - Error:", error);

  // Handle content loading for large posts
  useEffect(() => {

    if (post?.content) {
      // Simulate content processing for large posts
      const timer = setTimeout(() => {
        setContentLoaded(true);
      }, 100); // Small delay to show loading state

      return () => clearTimeout(timer);
    }
  }, [post?.content]);

  // Whole post is rendered once (normalized once per post) and scrolls as one document
  const fullHtml = useMemo(
    () => (post?.content ? normalizeInternalAnchors(post.content) : ""),
    [post?.content]
  );

  // Memoized so scroll-driven page changes never re-render the big HTML
  const contentView = useMemo(
    () => <TinyMCEViewer content={fullHtml} className="blog-content-viewer" debug={false} />,
    [fullHtml]
  );

  // "Pages" follow the scroll position live; clicking a page smooth-scrolls to its start
  const {
    currentPage,
    totalPages,
    goToPage,
    currentPageWordCount,
    currentPageReadTime,
    hasNextPage,
    hasPreviousPage,
  } = useContinuousPages(contentContainerRef, fullHtml, 250, 200);

  const paginationLoading = false;
  const handlePageChange = pageNumber => goToPage(pageNumber);
  const handleNextPage = () => goToPage(Math.min(currentPage + 1, totalPages));
  const handlePreviousPage = () => goToPage(Math.max(currentPage - 1, 1));
  const handleFirstPage = () => goToPage(1);
  const handleLastPage = () => goToPage(totalPages);

  // Keyboard navigation (arrow keys)
  useEffect(() => {
    const handleKeyPress = e => {
      const tag = e.target?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || e.target?.isContentEditable) return;
      if (e.key === "ArrowLeft" && hasPreviousPage) handlePreviousPage();
      else if (e.key === "ArrowRight" && hasNextPage) handleNextPage();
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [hasPreviousPage, hasNextPage, currentPage, totalPages]);

  // Get categories - show only name, fallback to ID, fallback to 'General'
  let categoryBadges = [{ name: "General" }];
  if (post) {
    if (Array.isArray(post.categories) && post.categories.length > 0) {
      categoryBadges = post.categories.map(cat => {
        if (typeof cat === "object") {
          return { name: cat.name || cat._id || "General" };
        }
        if (typeof cat === "string") return { name: cat };
        return { name: "General" };
      });
    } else if (post.category) {
      if (typeof post.category === "object") {
        categoryBadges = [{ name: post.category.name || post.category._id || "General" }];
      } else if (typeof post.category === "string") {
        categoryBadges = [{ name: post.category }];
      }
    }
  }

  const likeMutation = useMutation({
    mutationFn: () =>
      blogService.toggleLike(id, {
        email: user?.email,
        role: user?.role === "admin" ? "admin" : "user",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["blogs", id]);
      const hasLiked = post.likes?.some(like => like.email === user?.email);
      toast.success(hasLiked ? "Post unliked successfully" : "Post liked successfully");
    },
    onError: error => {
      toast.error(error.message || "Failed to update like");
    },
  });

  const commentMutation = useMutation({
    mutationFn: commentData =>
      blogService.addComment(id, {
        ...commentData,
        author: {
          name: user?.displayName || user?.email?.split("@")[0] || "Anonymous",
          email: user?.email || "",
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["blog", id]);
      setComment("");
      toast.success("Comment added successfully");
    },
    onError: error => {
      toast.error(error.message || "Failed to add comment");
    },
  });

  const updateCommentMutation = useMutation({
    mutationFn: ({ commentId, content }) =>
      blogService.updateComment(
        id,
        commentId,
        { content },
        {
          email: user?.email,
          role: user?.role === "admin" ? "admin" : "user",
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(["blog", id]);
      setEditingComment(null);
      setEditCommentText("");
      toast.success("Comment updated successfully");
    },
    onError: error => {
      toast.error(error.message || "Failed to update comment");
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: commentId =>
      blogService.deleteComment(id, commentId, {
        email: user?.email,
        role: user?.role === "admin" ? "admin" : "user",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["blog", id]);
      toast.success("Comment deleted successfully");
    },
    onError: error => {
      toast.error(error.message || "Failed to delete comment");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => blogService.deleteBlog(id),
    onSuccess: () => {
      toast.success("Blog post deleted successfully");
      navigate("/blog");
    },
    onError: error => {
      toast.error(error.message || "Failed to delete blog post");
    },
  });

  const handleLike = () => {
    if (!user) {
      toast.error("Please login to like posts");
      return;
    }
    likeMutation.mutate();
  };

  const handleComment = e => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to comment");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please enter a comment");
      return;
    }
    commentMutation.mutate({ content: comment });
  };

  const handleEditComment = comment => {
    setEditingComment(comment._id);
    setEditCommentText(comment.text);
  };

  const handleUpdateComment = e => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to edit comments");
      return;
    }
    if (!editCommentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    updateCommentMutation.mutate({
      commentId: editingComment,
      content: editCommentText,
    });
  };

  const handleDeleteComment = commentId => {
    if (!user) {
      toast.error("Please login to delete comments");
      return;
    }
    if (window.confirm("Are you sure you want to delete this comment?")) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="bp-scope bp-page" role="status" aria-busy="true">
        <div className="bp-container" style={{ maxWidth: 960 }}>
          <div className="bp-loading-note">
            <span className="bp-spinner" />
            <span>Loading… please wait</span>
          </div>
          <div className="bp-card" style={{ transform: "none" }}>
            <div className="bp-skel" style={{ height: "18rem", borderRadius: 0 }} />
            <div className="bp-card__body">
              <div className="bp-skel" style={{ height: 34, width: "80%", marginBottom: 14 }} />
              <div className="bp-skel" style={{ height: 14, width: "40%", marginBottom: 28 }} />
              {[100, 96, 92, 98, 70].map((w, i) => (
                <div key={i} className="bp-skel" style={{ height: 14, width: w + "%", marginBottom: 12 }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Check if ID is missing
  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Invalid Blog Post URL</div>
          <div className="text-[var(--text-secondary)] mb-4">
            No blog post ID provided in the URL
          </div>
          <button
            onClick={() => navigate("/blog")}
            className="px-4 py-2 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
          >
            Go Back to Blog
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error Loading Blog Post</div>
          <div className="text-[var(--text-secondary)] mb-4">Error: {error.message}</div>
          <div className="text-sm text-[var(--text-secondary)] mb-4">
            Trying to load post with ID: {id}
          </div>
          <button
            onClick={() => navigate("/blog")}
            className="px-4 py-2 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
          >
            Go Back to Blog
          </button>
        </div>
      </div>
    );
  }

  if (!post && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-[var(--text-primary)] text-xl mb-4">Blog Post Not Found</div>
          <div className="text-[var(--text-secondary)] mb-4">No blog post found with ID: {id}</div>
          <button
            onClick={() => navigate("/blog")}
            className="px-4 py-2 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
          >
            Go Back to Blog
          </button>
        </div>
      </div>
    );
  }

  const isAuthor = user && post.author?.email === user.email;
  const hasLiked = post.likes?.some(like => like.email === user?.email);

  return (
    <div
      className={`bp-scope min-h-screen pt-28 sm:pt-28 px-3 sm:px-6 lg:px-8 ${
        totalPages > 1 && showPagination ? "pb-40 md:pb-28" : "pb-12"
      }`}
    >
      {/* Live reading progress: top bar + desktop side indicator (own scroll listener) */}
      <ReadingProgress
        contentRef={contentContainerRef}
        currentPage={currentPage}
        totalPages={totalPages}
        currentPageReadTime={currentPageReadTime}
        currentPageWordCount={currentPageWordCount}
      />

      {/* Scroll to Top/Bottom Floating Buttons (stacked, never over the page bar) */}
      <div
        className={`blog-scroll-group ${
          totalPages > 1 && showPagination ? "with-pagination" : ""
        }`}
      >
        {showScrollTop && (
          <button
            className="blog-scroll-arrow"
            onClick={scrollToTop}
            aria-label="Scroll to top"
          >
            <FaArrowLeft style={{ transform: "rotate(-90deg)" }} size={18} />
          </button>
        )}
        {showScrollBottom && (
          <button
            className="blog-scroll-arrow"
            onClick={scrollToBottom}
            aria-label="Scroll to bottom"
          >
            <FaArrowLeft style={{ transform: "rotate(90deg)" }} size={18} />
          </button>
        )}
      </div>
      <div className="blog-main-window max-w-7xl mx-auto">
        {/* Back Button */}
        <button type="button" onClick={() => navigate("/blog")} className="bp-back">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Blog
        </button>
        <article className="bp-card" style={{ transform: "none", borderRadius: "1.75rem" }}>
          {post.image && (
            <div className="bp-card__media" style={{ height: "auto" }}>
              <img
                src={
                  typeof post.image === "object" && post.image.url && post.image.url !== null
                    ? post.image.url
                    : typeof post.image === "string"
                    ? post.image
                    : ""
                }
                alt={post.title}
                className="w-full h-56 sm:h-80 md:h-[26rem] object-cover"
                fetchpriority="high"
                decoding="async"
              />
            </div>
          )}
          <div className="bp-post-head">
            <div className="bp-badges">
              {categoryBadges.map((cat, idx) => (
                <span key={cat.name + idx} className="bp-badge">
                  {cat.name}
                </span>
              ))}
            </div>
            <div className="flex justify-between items-start gap-3">
              <h1
                className={`bp-post-title ${/[\u0980-\u09FF]/.test(post.title || "") ? "bp-bn" : ""}`}
                style={{ minWidth: 0 }}
              >
                {post.title}
              </h1>
              {isAuthor && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/blog/edit/${post._id}`)}
                    className="bp-icon-btn"
                    aria-label="Edit post"
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="bp-icon-btn"
                    style={{ color: "var(--bp-heart)" }}
                    aria-label="Delete post"
                  >
                    <FaTrash size={18} />
                  </button>
                </div>
              )}
            </div>

            <div className="bp-post-meta">
              <span className="bp-avatar" style={{ width: "2.2rem", height: "2.2rem" }}>
                {(post.author?.name || "A")[0].toUpperCase()}
              </span>
              <span>
                By <strong>{post.author?.name || "Anonymous"}</strong>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                {new Date(post.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              {post.readTime && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{post.readTime}</span>
                </>
              )}
              {post.tags && post.tags.length > 0 && (
                <>
                  <span aria-hidden="true">•</span>
                  <span style={{ color: "var(--bp-accent-soft-text)", fontWeight: 600 }}>#{post.tags[0]}</span>
                </>
              )}
            </div>
          </div>
          <div style={{ padding: "clamp(1.25rem, 4vw, 3rem)" }}>

            {/* Blog Content - full post, one continuous scroll */}
            <div
              ref={contentContainerRef}
              className="prose prose-base sm:prose-lg max-w-none text-[var(--text-primary)] mb-8 blog-content-with-scroll min-h-[50vh]"
            >
              {contentView}
            </div>

            {/* Fixed Pagination Controls - Bottom */}
            {totalPages > 1 && showPagination && (
              <div className="fixed-pagination-container">
                <div className="pagination-content">
                  <BlogPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    onNextPage={handleNextPage}
                    onPreviousPage={handlePreviousPage}
                    onFirstPage={handleFirstPage}
                    onLastPage={handleLastPage}
                    hasNextPage={hasNextPage}
                    hasPreviousPage={hasPreviousPage}
                    isLoading={paginationLoading}
                    currentPageWordCount={currentPageWordCount}
                    currentPageReadTime={currentPageReadTime}
                    className="fixed-pagination"
                  />
                </div>
                <button
                  onClick={() => setShowPagination(false)}
                  className="pagination-close-btn"
                  title="Hide pagination"
                >
                  <FaTimes size={16} />
                </button>
              </div>
            )}

            {/* Toggle Button for Pagination */}
            {totalPages > 1 && !showPagination && (
              <div className="fixed bottom-4 left-4 z-50">
                <button
                  onClick={() => setShowPagination(true)}
                  className="p-3 bg-[var(--primary-main)] text-white rounded-lg shadow-lg hover:bg-[var(--primary-dark)] transition-colors"
                  title="Show pagination"
                >
                  <FaBookOpen size={18} />
                </button>
              </div>
            )}

            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 ${
                  hasLiked
                    ? "text-red-500 hover:text-red-600"
                    : "text-[var(--text-secondary)] hover:text-[var(--primary-main)]"
                } transition-colors duration-300`}
                title={hasLiked ? "Unlike this post" : "Like this post"}
              >
                {hasLiked ? <FaHeart /> : <FaRegHeart />}
                <span>{post.likes?.length || 0} likes</span>
              </button>
            </div>

            {/* Comments Section */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Comments</h2>
              <form onSubmit={handleComment} className="mb-8">
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="w-full px-4 py-2 bg-[var(--background-default)] text-[var(--text-primary)] border border-[var(--border-main)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)]"
                  rows="4"
                />
                <button
                  type="submit"
                  className="mt-4 px-6 py-2 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors duration-300"
                >
                  Post Comment
                </button>
              </form>

              <div className="space-y-6">
                {post.comments?.map(comment => (
                  <div key={comment._id} className="bg-[var(--background-default)] rounded-lg p-4">
                    {editingComment === comment._id ? (
                      <form onSubmit={handleUpdateComment} className="space-y-4">
                        <textarea
                          value={editCommentText}
                          onChange={e => setEditCommentText(e.target.value)}
                          className="w-full px-4 py-2 bg-[var(--background-paper)] text-[var(--text-primary)] border border-[var(--border-main)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)]"
                          rows="3"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors duration-300"
                          >
                            <FaCheck />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingComment(null);
                              setEditCommentText("");
                            }}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex flex-col gap-1 w-full">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[var(--text-primary)]">
                                {comment.author?.name || "Anonymous"}
                              </span>
                              <span className="text-sm text-[var(--text-secondary)]">
                                {new Date(comment.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="text-sm text-[var(--text-secondary)] bg-[var(--background-paper)] p-2 rounded">
                              <p>{comment.text || "No content"}</p>
                            </div>
                          </div>
                          {user &&
                            (comment.author?.email === user.email || user.role === "admin") && (
                              <div className="flex gap-2 ml-2">
                                <button
                                  onClick={() => handleEditComment(comment)}
                                  className="text-[var(--primary-main)] hover:text-[var(--primary-dark)]"
                                  title="Edit comment"
                                >
                                  <FaEdit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteComment(comment._id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="Delete comment"
                                >
                                  <FaTrash size={16} />
                                </button>
                              </div>
                            )}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogPost;
