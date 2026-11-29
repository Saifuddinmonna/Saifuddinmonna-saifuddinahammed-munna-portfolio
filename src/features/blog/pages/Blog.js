import React, { useState, useMemo, useEffect, useCallback, useTransition, useRef } from "react";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { blogService } from "../services/blogService";
import { useAuth } from "../../auth/context/AuthContext";
import { useDataFetching } from "../../../shared/hooks/useDataFetching";
import BlogHeader from "../components/BlogHeader";
import BlogGrid from "../components/BlogGrid";
import BlogLoading from "../components/BlogLoading";
import BlogError from "../components/BlogError";
import BlogPagination from "../components/BlogPagination";
import BlogSearch from "../components/BlogSearch";
import BlogCategories from "../components/BlogCategories";
import BlogTabs from "../components/BlogTabs";
import BlogViewControls from "../components/BlogViewControls";
import BlogListView from "../components/BlogListView";
import BlogTableView from "../components/BlogTableView";
import BlogDetailsView from "../components/BlogDetailsView";
import "../styles/Blog.css";
import "../styles/BlogRedesign.css";

const STALE_TIME = 5 * 60 * 1000;

// Strip HTML once, here, so every card/list/table view gets light, plain-text data.
const stripHtml = html => (html ? html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "");

// Defined outside the component so React Query does not re-run it on every render.
const selectBlogs = apiResponse => {
  const list = Array.isArray(apiResponse?.data) ? apiResponse.data : [];
  return {
    blogs: list.map(blog => ({ ...blog, content: stripHtml(blog.content).slice(0, 700) })),
    pagination: apiResponse?.pagination || {},
  };
};

const Blog = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const topRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState([]); // multi-select

  // View controls
  const [showHeader, setShowHeader] = useState(true);
  const [cardColumns, setCardColumns] = useState(3);
  const [viewMode, setViewMode] = useState("grid");
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // "Load N" / "Load All"
  const [isShowingCustom, setIsShowingCustom] = useState(false);
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [customBlogs, setCustomBlogs] = useState([]);
  const [allBlogs, setAllBlogs] = useState([]);
  const [customLoadCount, setCustomLoadCount] = useState(10);

  const [, startTransition] = useTransition();

  const categoryParam = useMemo(
    () =>
      Array.isArray(selectedCategory) && selectedCategory.length > 0
        ? selectedCategory.join(",")
        : "",
    [selectedCategory]
  );

  const fetchPage = useCallback(
    (page, limit = itemsPerPage) =>
      blogService.getAllBlogs({
        page,
        limit,
        search: debouncedSearchQuery,
        category: categoryParam,
      }),
    [itemsPerPage, debouncedSearchQuery, categoryParam]
  );

  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useDataFetching(
    ["blogs", currentPage, itemsPerPage, debouncedSearchQuery, categoryParam],
    () => fetchPage(currentPage),
    {
      staleTime: STALE_TIME,
      retry: 2,
      placeholderData: keepPreviousData, // keep old cards on screen while the next page loads
      select: selectBlogs,
    }
  );

  const blogs = data?.blogs || [];
  const pagination = data?.pagination || {};
  const totalBlogs = pagination.total || 0;
  const totalPages = pagination.pages || Math.ceil(totalBlogs / itemsPerPage) || 1;

  // Prefetch the next page in the background so "Next" feels instant
  useEffect(() => {
    if (isLoading || currentPage >= totalPages) return;
    queryClient.prefetchQuery({
      queryKey: ["blogs", currentPage + 1, itemsPerPage, debouncedSearchQuery, categoryParam],
      queryFn: () => fetchPage(currentPage + 1),
      staleTime: STALE_TIME,
    });
  }, [
    currentPage,
    totalPages,
    isLoading,
    itemsPerPage,
    debouncedSearchQuery,
    categoryParam,
    fetchPage,
    queryClient,
  ]);

  // Debounce typing in the search box
  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(() => {
        setDebouncedSearchQuery(searchQuery);
        setCurrentPage(1);
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Leaving "custom/all" mode whenever the filters change
  useEffect(() => {
    setIsShowingCustom(false);
    setCustomBlogs([]);
    setIsShowingAll(false);
    setAllBlogs([]);
  }, [debouncedSearchQuery, categoryParam]);

  const handleSearch = useCallback(
    e => {
      e.preventDefault();
      setCurrentPage(1);
      setDebouncedSearchQuery(searchQuery); // search immediately on Enter
    },
    [searchQuery]
  );

  const handleSearchQueryChange = useCallback(e => setSearchQuery(e.target.value), []);

  const handleCategoryChange = useCallback(categories => {
    setSelectedCategory(categories);
    setCurrentPage(1);
    setActiveTab("category");
  }, []);

  const handlePageChange = useCallback(page => {
    setCurrentPage(page);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleToggleHeader = useCallback(() => setShowHeader(v => !v), []);
  const handleCardColumnsChange = useCallback(c => setCardColumns(c), []);
  const handleViewModeChange = useCallback(m => setViewMode(m), []);
  const handleItemsPerPageChange = useCallback(n => {
    setItemsPerPage(n);
    setCurrentPage(1);
  }, []);

  const loadMany = useCallback(
    async (limit, setList, setShowing, errorText) => {
      setIsLoadingAll(true);
      try {
        const response = await fetchPage(1, limit);
        const list = (response.data || []).map(b => ({ ...b, content: stripHtml(b.content).slice(0, 700) }));
        setList(list);
        setShowing(true);
      } catch (err) {
        console.error(errorText, err);
        toast.error(errorText);
      } finally {
        setIsLoadingAll(false);
      }
    },
    [fetchPage]
  );

  const handleLoadCustom = useCallback(() => {
    if (isShowingCustom) {
      setIsShowingCustom(false);
      setCustomBlogs([]);
      return;
    }
    loadMany(customLoadCount, setCustomBlogs, setIsShowingCustom, "Failed to load posts");
  }, [isShowingCustom, customLoadCount, loadMany]);

  const handleLoadAll = useCallback(() => {
    if (isShowingAll) {
      setIsShowingAll(false);
      setAllBlogs([]);
      return;
    }
    loadMany(200, setAllBlogs, setIsShowingAll, "Failed to load all posts");
  }, [isShowingAll, loadMany]);

  const handleLike = useCallback(
    async postId => {
      try {
        await blogService.toggleLike(postId, {
          name: user?.displayName || user?.email?.split("@")[0] || "Anonymous",
          email: user?.email || "",
        });
        refetch();
        toast.success("Like updated successfully");
      } catch (err) {
        toast.error("Failed to update like");
      }
    },
    [user, refetch]
  );

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setDebouncedSearchQuery("");
    setSelectedCategory([]);
    setActiveTab("all");
    setCurrentPage(1);
  }, []);

  if (error && !data) {
    return <BlogError error={error} onRetry={refetch} />;
  }

  const visibleBlogs = isShowingCustom ? customBlogs : isShowingAll ? allBlogs : blogs;
  const hasBlogs = visibleBlogs.length > 0;
  const hasFilters = Boolean(debouncedSearchQuery || categoryParam);
  const isRefreshing = isFetching && isPlaceholderData; // changing page/search with old data on screen
  const featuredFirst = currentPage === 1 && !hasFilters && !isShowingCustom && !isShowingAll;

  const renderPosts = list => {
    const common = { blogs: list, handleLike, user };
    switch (viewMode) {
      case "list":
        return <BlogListView {...common} />;
      case "table":
        return <BlogTableView {...common} />;
      case "details":
        return <BlogDetailsView {...common} />;
      default:
        return <BlogGrid {...common} columns={cardColumns} featuredFirst={featuredFirst} />;
    }
  };

  return (
    <div className="bp-scope bp-page">
      {isRefreshing && <div className="bp-progress" role="progressbar" aria-label="Loading" />}

      <div className="bp-container" ref={topRef} style={{ scrollMarginTop: "6rem" }}>
        {showHeader && <BlogHeader totalPosts={totalBlogs} user={user} />}

        <div className="bp-section" style={{ marginBottom: "2rem" }}>
          <BlogViewControls
            showHeader={showHeader}
            onToggleHeader={handleToggleHeader}
            cardColumns={cardColumns}
            onCardColumnsChange={handleCardColumnsChange}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            totalItems={totalBlogs}
          />
        </div>

        {showHeader && (
          <div className="bp-toolbar bp-section" style={{ marginBottom: "2rem" }}>
            <BlogTabs
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              setSelectedCategory={setSelectedCategory}
              setSearchQuery={setSearchQuery}
            />
            <BlogSearch
              searchQuery={searchQuery}
              handleSearchQueryChange={handleSearchQueryChange}
              handleSearch={handleSearch}
            />
            <BlogCategories
              selectedCategory={selectedCategory}
              handleCategoryChange={handleCategoryChange}
              activeTab={activeTab}
            />
          </div>
        )}

        {/* ---------- Posts area: loading → posts → empty ---------- */}
        {isLoading ? (
          <BlogLoading count={Math.min(itemsPerPage, 6)} columns={cardColumns} />
        ) : hasBlogs ? (
          <>
            <div className="bp-resultbar">
              <span>
                Showing <strong style={{ color: "var(--bp-text)" }}>{visibleBlogs.length}</strong> of{" "}
                <strong style={{ color: "var(--bp-text)" }}>{totalBlogs}</strong> posts
                {debouncedSearchQuery && <> for “{debouncedSearchQuery}”</>}
              </span>
              {hasFilters && (
                <button type="button" className="bp-clear" onClick={clearFilters}>
                  Clear filters ✕
                </button>
              )}
            </div>
            <div className={isRefreshing ? "bp-fading" : ""} aria-busy={isRefreshing}>
              {renderPosts(visibleBlogs)}
            </div>
          </>
        ) : (
          // Only reached after loading has finished
          <div className="bp-empty">
            <div style={{ fontSize: "3rem" }} aria-hidden="true">
              🔎
            </div>
            <h3>No post found</h3>
            <p>Try adjusting your search or category filters.</p>
            {hasFilters && (
              <div style={{ marginTop: "1.25rem" }}>
                <button type="button" className="bp-btn" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}

        <BlogPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          blogs={visibleBlogs}
          totalPosts={totalBlogs}
          onLoadCustom={handleLoadCustom}
          onLoadAll={handleLoadAll}
          isLoadingAll={isLoadingAll}
          isShowingCustom={isShowingCustom}
          isShowingAll={isShowingAll}
          customLoadCount={customLoadCount}
          setCustomLoadCount={setCustomLoadCount}
          customBlogs={customBlogs}
        />

        {/* Newsletter */}
        <section className="bp-news" style={{ marginTop: "var(--bp-section-gap)" }}>
          <h2>Subscribe to Our Newsletter</h2>
          <p>Get the latest articles and insights delivered straight to your inbox</p>
          <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
            <input type="email" placeholder="Enter your email" aria-label="Email address" />
            <button type="button">Subscribe</button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Blog;
