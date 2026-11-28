import React, { useMemo, useState } from "react";
import { PhotoSlider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { FaSearch, FaList, FaTh, FaThLarge, FaSquare, FaExternalLinkAlt, FaGithub } from "react-icons/fa";

import ProjectGalleryCard from "../components/ProjectGalleryCard";
import { usePortfolioProjects } from "features/portfolio/hooks/usePortfolioProjects";
import { SORT, getProjectImages, matchesSearch, sortProjects } from "features/portfolio/utils/portfolioUtils";

// NOTE: Navbar, progress bar and Footer come from MainLayout (this page is one of its
// children). The page used to render its own copies too, so they showed up twice.

const VIEW = { GRID_1: "grid-1", GRID_2: "grid-2", GRID_3: "grid-3", LIST: "list" };

const GRID_CLASSES = {
  [VIEW.GRID_1]: "grid-cols-1",
  [VIEW.GRID_2]: "grid-cols-1 sm:grid-cols-2",
  [VIEW.GRID_3]: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  [VIEW.LIST]: "grid-cols-1",
};

const VIEW_BUTTONS = [
  { mode: VIEW.GRID_1, label: "1 column", Icon: FaSquare },
  { mode: VIEW.GRID_2, label: "2 columns", Icon: FaThLarge },
  { mode: VIEW.GRID_3, label: "3 columns", Icon: FaTh },
  { mode: VIEW.LIST, label: "List view", Icon: FaList },
];

const SkeletonGrid = () => (
  <div className="grid animate-pulse grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {[...Array(6)].map((_, i) => (
      <div
        key={i}
        className="overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)]"
      >
        <div className="aspect-[4/3] bg-[var(--background-elevated)]" />
        <div className="space-y-3 p-5">
          <div className="h-3 w-1/4 rounded bg-[var(--background-elevated)]" />
          <div className="h-5 w-3/4 rounded bg-[var(--background-elevated)]" />
          <div className="h-3 w-full rounded bg-[var(--background-elevated)]" />
        </div>
      </div>
    ))}
  </div>
);

const GalleryPage = () => {
  const { data: projects = [], isLoading, isError, refetch } = usePortfolioProjects();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState(SORT.NEWEST);
  const [viewMode, setViewMode] = useState(VIEW.GRID_3);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [lightbox, setLightbox] = useState(null); // { project, images, index }

  // One entry per project (projects without photos are not shown in a photo gallery)
  const entries = useMemo(
    () =>
      projects
        .map(project => ({ project, images: getProjectImages(project) }))
        .filter(entry => entry.images.length > 0),
    [projects]
  );

  const categories = useMemo(() => {
    const counts = new Map();
    entries.forEach(({ project }) => {
      if (project.category) counts.set(project.category, (counts.get(project.category) || 0) + 1);
    });
    return Array.from(counts, ([name, count]) => ({ name, count }));
  }, [entries]);

  const visibleEntries = useMemo(() => {
    const filtered = entries.filter(
      ({ project }) =>
        (!selectedCategory || project.category === selectedCategory) &&
        matchesSearch(project, searchQuery)
    );
    const order = new Map(sortProjects(filtered.map(e => e.project), sortBy).map((p, i) => [p, i]));
    return filtered.sort((a, b) => order.get(a.project) - order.get(b.project));
  }, [entries, selectedCategory, searchQuery, sortBy]);

  const totalPhotos = useMemo(
    () => visibleEntries.reduce((sum, e) => sum + e.images.length, 0),
    [visibleEntries]
  );

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
  };

  const chipClass = active =>
    `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] ${
      active
        ? "border-[var(--primary-main)] bg-[var(--primary-main)] text-white"
        : "border-[var(--border-color)] bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
    }`;

  return (
    <div className="bg-[var(--background-default)] text-[var(--text-primary)]">
      <div className="container mx-auto px-4 pb-16 pt-6 sm:pt-10">
        {/* Header */}
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--primary-main)]">
            Portfolio
          </p>
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Project{" "}
            <span className="bg-gradient-to-r from-[var(--primary-main)] to-[var(--secondary-main)] bg-clip-text text-transparent">
              Gallery
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-[var(--text-secondary)]">
            Screenshots of the web projects I have built. Tap a project to browse its photos, or
            open the live site and source code.
          </p>
        </header>

        {/* Controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <FaSearch
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, category or technology..."
                aria-label="Search projects"
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] py-2.5 pl-10 pr-4 text-[var(--text-primary)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)]"
              />
            </div>

            {/* Always visible (the old one only appeared on hover, so it never showed on phones) */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              aria-label="Sort projects"
              className="rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] px-3 py-2.5 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-main)]"
            >
              <option value={SORT.NEWEST}>Newest first</option>
              <option value={SORT.OLDEST}>Oldest first</option>
              <option value={SORT.NAME_ASC}>Name A–Z</option>
              <option value={SORT.NAME_DESC}>Name Z–A</option>
            </select>

            <div
              className="hidden overflow-hidden rounded-lg border border-[var(--border-color)] sm:flex"
              role="group"
              aria-label="Layout"
            >
              {VIEW_BUTTONS.map(({ mode, label, Icon }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  aria-label={label}
                  aria-pressed={viewMode === mode}
                  title={label}
                  className={`px-3 py-2.5 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary-main)] ${
                    viewMode === mode
                      ? "bg-[var(--primary-main)] text-white"
                      : "bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
                  }`}
                >
                  <Icon aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          {/* Category chips: one scrollable row instead of a sidebar */}
          {categories.length > 0 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-pressed={selectedCategory === null}
                className={chipClass(selectedCategory === null)}
              >
                All ({entries.length})
              </button>
              {categories.map(({ name, count }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedCategory(name)}
                  aria-pressed={selectedCategory === name}
                  className={chipClass(selectedCategory === name)}
                >
                  {name} ({count})
                </button>
              ))}
            </div>
          )}

          {!isLoading && !isError && (
            <p className="text-sm text-[var(--text-secondary)]" aria-live="polite">
              Showing {visibleEntries.length} of {entries.length} projects · {totalPhotos} photos
            </p>
          )}
        </div>

        {/* Content */}
        {isLoading ? (
          <SkeletonGrid />
        ) : isError ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-10 text-center">
            <p className="mb-4 text-[var(--text-secondary)]">Could not load the projects.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-[var(--primary-main)] px-4 py-2 text-white hover:bg-[var(--primary-dark)]"
            >
              Try again
            </button>
          </div>
        ) : visibleEntries.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-10 text-center">
            <p className="mb-4 text-[var(--text-secondary)]">No projects match your search.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className={`grid gap-6 ${GRID_CLASSES[viewMode]}`}>
            {visibleEntries.map(({ project, images }) => (
              <ProjectGalleryCard
                key={project._id || project.name}
                project={project}
                images={images}
                isList={viewMode === VIEW.LIST}
                onOpen={index => setLightbox({ project, images, index })}
              />
            ))}
          </div>
        )}
      </div>

      {/* One lightbox for the whole page: browses ALL photos of the chosen project */}
      <PhotoSlider
        images={lightbox ? lightbox.images.map(img => ({ src: img.src, key: img.key })) : []}
        visible={!!lightbox}
        index={lightbox ? lightbox.index : 0}
        onIndexChange={index => setLightbox(prev => (prev ? { ...prev, index } : prev))}
        onClose={() => setLightbox(null)}
        maskOpacity={0.88}
        bannerVisible={false}
        overlayRender={({ index }) =>
          lightbox ? (
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-10 text-center text-white">
              <div className="text-sm font-semibold sm:text-base">{lightbox.project.name}</div>
              <div className="text-xs text-gray-300">
                {index + 1} / {lightbox.images.length}
              </div>
              <div className="flex flex-wrap justify-center gap-2" onClick={e => e.stopPropagation()}>
                {lightbox.project.liveWebsite && (
                  <a
                    href={lightbox.project.liveWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-black hover:bg-white"
                  >
                    <FaExternalLinkAlt size={10} aria-hidden="true" /> Live
                  </a>
                )}
                {lightbox.project.liveWebsiteRepo && (
                  <a
                    href={lightbox.project.liveWebsiteRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/60 px-3 py-1 text-xs font-medium hover:bg-white/10"
                  >
                    <FaGithub size={12} aria-hidden="true" /> GitHub
                  </a>
                )}
              </div>
            </div>
          ) : null
        }
      />
    </div>
  );
};

export default GalleryPage;
