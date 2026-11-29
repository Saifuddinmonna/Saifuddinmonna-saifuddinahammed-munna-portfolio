import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { PhotoProvider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import "./Portfolio.css";

import { CategorySidebar, SearchAndFilters, LoadingSkeleton, PortfolioCard } from "./components";
import {
  usePortfolioProjects,
  usePortfolioCategories,
} from "features/portfolio/hooks/usePortfolioProjects";
import { matchesSearch, sortProjects } from "features/portfolio/utils/portfolioUtils";
import {
  SORT_OPTIONS,
  STYLE_OPTIONS,
  VIEW_MODES,
  getStyleClasses,
  getGridClass,
  UI,
} from "./utils";

const PROJECTS_PER_PAGE = 9;
const norm = s => String(s || "").trim().toLowerCase();

// 1 2 3 … 8 9 style page list
const getPageItems = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("gap-start");
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < total - 1) items.push("gap-end");
  items.push(total);
  return items;
};

const pageBtn =
  "min-w-[2.75rem] rounded-lg border px-3 py-2 text-base font-semibold transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

const PortfolioLayout = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState(VIEW_MODES.GRID_3);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS.NEWEST);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentStyle, setCurrentStyle] = useState(STYLE_OPTIONS.DEFAULT);
  const [currentPage, setCurrentPage] = useState(1);
  const gridTopRef = useRef(null);

  // One request for ALL projects (cached 5 min, prefetched by the navbar).
  // Category / search / sort are applied in memory, so switching category is instant.
  const { data: allProjects, isLoading, isError, refetch } = usePortfolioProjects(null);
  const { data: apiCategories, isLoading: categoriesLoading } = usePortfolioCategories();

  const projects = useMemo(() => allProjects || [], [allProjects]);

  // Category names: from the API, or (if it returned nothing) from the projects themselves
  const categories = useMemo(() => {
    if (Array.isArray(apiCategories) && apiCategories.length > 0) return apiCategories;
    return [...new Set(projects.map(p => p.category).filter(Boolean))];
  }, [apiCategories, projects]);

  const counts = useMemo(() => {
    const map = {};
    projects.forEach(p => {
      const key = norm(p.category);
      if (key) map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [projects]);

  // Typing stays smooth: the list re-filters with a slightly deferred copy of the query
  const deferredQuery = useDeferredValue(searchQuery);

  const visibleProjects = useMemo(() => {
    const byCategory = selectedCategory
      ? projects.filter(p => norm(p.category) === norm(selectedCategory))
      : projects;
    return sortProjects(
      byCategory.filter(p => matchesSearch(p, deferredQuery)),
      sortBy
    );
  }, [projects, selectedCategory, deferredQuery, sortBy]);

  // Back to page 1 whenever the visible list changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, deferredQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(visibleProjects.length / PROJECTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageProjects = useMemo(
    () => visibleProjects.slice((safePage - 1) * PROJECTS_PER_PAGE, safePage * PROJECTS_PER_PAGE),
    [visibleProjects, safePage]
  );
  const styleClasses = useMemo(() => getStyleClasses(currentStyle), [currentStyle]);

  const goToPage = useCallback(page => {
    setCurrentPage(page);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="work-page min-h-screen bg-[var(--background-default)] text-[var(--text-primary)]">
      {/* ---------- Page header ---------- */}
      <header className="border-b border-[var(--border-color)] bg-gradient-to-b from-blue-500/10 via-cyan-500/5 to-transparent">
        <div className="container mx-auto px-4 py-10 text-center md:py-14">
          <h1 className="bg-gradient-to-r from-blue-700 to-cyan-700 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent dark:from-[var(--primary-light)] dark:to-[var(--secondary-light)] md:text-5xl lg:text-6xl">
            My Work
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)] md:text-xl">
            Real projects I designed and built, with live demos and source code.
          </p>
          {!isLoading && !isError && (
            <p className="mt-5 inline-block rounded-full border border-[var(--border-color)] bg-[var(--background-paper)] px-4 py-1.5 text-sm font-semibold text-[var(--text-primary)] shadow-sm md:text-base">
              {visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}
              {selectedCategory ? ` in ${selectedCategory}` : ""}
            </p>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6 md:flex-row md:gap-8">
          <CategorySidebar
            allCategories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            counts={counts}
            total={projects.length}
            isLoading={categoriesLoading && isLoading}
          />

          <div className="min-w-0 flex-1">
            <SearchAndFilters
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              sortBy={sortBy}
              setSortBy={setSortBy}
              currentStyle={currentStyle}
              setCurrentStyle={setCurrentStyle}
              viewMode={viewMode}
              setViewMode={setViewMode}
              SORT_OPTIONS={SORT_OPTIONS}
              STYLE_OPTIONS={STYLE_OPTIONS}
              VIEW_MODES={VIEW_MODES}
            />

            <div ref={gridTopRef} className="scroll-mt-24" />

            {isLoading ? (
              <LoadingSkeleton viewMode={viewMode} />
            ) : isError ? (
              <div className="mt-8 rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-8 text-center">
                <p className="mb-4 text-lg text-[var(--text-primary)]">Could not load the projects.</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className={`rounded-lg px-6 py-3 text-base font-semibold ${UI.filledGradient} ${UI.focus}`}
                >
                  Try again
                </button>
              </div>
            ) : pageProjects.length > 0 ? (
              <>
                <PhotoProvider
                  maskOpacity={0.85}
                  maskClosable
                  photoClosable
                  bannerVisible={false}
                  overlayRender={({ images, index }) => (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-sm text-white">
                      {index + 1} / {images.length}
                    </div>
                  )}
                >
                  <div className={`grid gap-6 md:gap-8 ${getGridClass(viewMode)}`}>
                    {pageProjects.map((project, cardIndex) => (
                      <PortfolioCard
                        key={project._id || project.name}
                        project={project}
                        cardIndex={cardIndex}
                        cardCount={pageProjects.length}
                        viewMode={viewMode}
                        styleClasses={styleClasses}
                        VIEW_MODES={VIEW_MODES}
                      />
                    ))}
                  </div>
                </PhotoProvider>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
                    <button
                      type="button"
                      onClick={() => goToPage(Math.max(1, safePage - 1))}
                      disabled={safePage === 1}
                      className={`${pageBtn} ${UI.outline} ${UI.focus}`}
                    >
                      Prev
                    </button>
                    {getPageItems(safePage, totalPages).map(item =>
                      typeof item === "string" ? (
                        <span key={item} className="px-1 text-[var(--text-secondary)]" aria-hidden="true">
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => goToPage(item)}
                          aria-current={item === safePage ? "page" : undefined}
                          className={`${pageBtn} ${UI.focus} ${
                            item === safePage ? `${UI.filledGradient} border-transparent shadow-md` : UI.outline
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                      disabled={safePage === totalPages}
                      className={`${pageBtn} ${UI.outline} ${UI.focus}`}
                    >
                      Next
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <p className="mt-8 rounded-xl border border-dashed border-[var(--border-color)] p-10 text-center text-xl text-[var(--text-secondary)]">
                No projects found matching your criteria.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PortfolioLayout;
