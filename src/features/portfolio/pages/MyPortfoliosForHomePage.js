import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import { getAllPortfolioProjects } from "shared/services/apiService";

// How many projects to show on the home page
const HOME_PROJECT_COUNT = 4;

// Inline placeholder (no network request, so it can never fail or loop)
const PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs>' +
    '<rect width="640" height="360" fill="url(#g)"/>' +
    '<text x="320" y="190" font-family="Arial, sans-serif" font-size="28" fill="#ffffff" ' +
    'text-anchor="middle" opacity="0.85">Project preview</text></svg>'
)}`;

/**
 * Pick the best image for a project card.
 * Real data uses project.images[] ({ thumbnailUrl, fullImageUrl, url }),
 * the same fields the /portfolio page uses. Old data used project.image[] (file names).
 */
const getProjectImage = project => {
  const first = Array.isArray(project?.images) ? project.images[0] : null;
  if (first) {
    if (typeof first === "string") return first;
    const url = first.thumbnailUrl || first.fullImageUrl || first.url;
    if (url) return url;
  }
  const legacy = Array.isArray(project?.image) ? project.image[0] : null;
  if (typeof legacy === "string" && legacy) {
    return /^(https?:)?\/\//.test(legacy) ? legacy : `/images/${legacy}`;
  }
  return PLACEHOLDER_IMAGE;
};

// Card image with a fixed-size box (no layout jump), skeleton while loading, one-time error fallback
const ProjectImage = ({ src, alt, priority }) => {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setLoaded(false);
    setCurrentSrc(src);
  }, [src]);

  return (
    <div className="relative aspect-video overflow-hidden bg-[var(--background-elevated)]">
      {!loaded && <div className="absolute inset-0 animate-pulse bg-[var(--background-elevated)]" />}
      <img
        src={currentSrc}
        alt={alt}
        width="640"
        height="360"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          // Only swap once; the placeholder is a data URI so it cannot fail again
          if (currentSrc !== PLACEHOLDER_IMAGE) setCurrentSrc(PLACEHOLDER_IMAGE);
        }}
        className={`absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-105 dark:brightness-90 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};

// Same-size placeholder cards while data loads (keeps the page from jumping)
const CardSkeleton = () => (
  <div className="rounded-xl overflow-hidden border border-[var(--border-color)] bg-[var(--background-paper)] animate-pulse">
    <div className="aspect-video bg-[var(--background-elevated)]" />
    <div className="p-5 md:p-6 space-y-3">
      <div className="h-6 w-3/4 rounded bg-[var(--background-elevated)]" />
      <div className="h-4 w-1/3 rounded bg-[var(--background-elevated)]" />
      <div className="h-4 w-full rounded bg-[var(--background-elevated)]" />
      <div className="h-4 w-5/6 rounded bg-[var(--background-elevated)]" />
    </div>
  </div>
);

const SectionTitle = () => (
  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 md:mb-12 lg:mb-16 text-[var(--text-primary)]">
    Explore My{" "}
    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary-main)] to-[var(--secondary-main)] dark:from-[var(--primary-light)] dark:to-[var(--secondary-light)]">
      Recent Work
    </span>
  </h2>
);

const MyPortfolios = () => {
  const [recentProjects, setRecentProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchPortfolioData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getAllPortfolioProjects();
        if (cancelled) return;
        if (response && Array.isArray(response.data)) {
          setRecentProjects(response.data.slice(0, HOME_PROJECT_COUNT));
        } else {
          setRecentProjects([]);
        }
      } catch (err) {
        if (cancelled) return;
        console.error("Error fetching portfolio data:", err);
        setError("Failed to load projects. Please try again later.");
        setRecentProjects([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchPortfolioData();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    // NOTE: no own navbar / min-h-screen here. The home page already sits inside MainLayout.
    <section className="py-12 md:py-16 lg:py-20 bg-[var(--background-paper)]/50 rounded-2xl shadow-[var(--shadow-lg)] border border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10 mb-12 md:mb-16">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center text-[var(--text-secondary)] mb-12">
            <p className="text-lg mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[var(--primary-main)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10 mb-12 md:mb-16">
            {recentProjects.map((project, index) => {
              const projectLink = `/project/${project._id || encodeURIComponent(project.name)}`;
              return (
                <motion.div
                  key={project._id || project.name || index}
                  className="group relative bg-[var(--background-paper)] rounded-xl shadow-[var(--shadow-lg)] overflow-hidden border border-[var(--border-color)] transition-shadow duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  whileHover={{ y: -6 }}
                >
                  <Link to={projectLink} className="block">
                    <ProjectImage
                      src={getProjectImage(project)}
                      alt={project.name || "Project"}
                      priority={index === 0}
                    />
                  </Link>
                  <div className="p-5 md:p-6 lg:p-7">
                    <Link to={projectLink} className="block mb-3">
                      <h3 className="text-xl md:text-2xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary-main)] dark:group-hover:text-[var(--primary-light)] transition-colors duration-300">
                        {project.name || "Untitled Project"}
                      </h3>
                    </Link>
                    <p className="text-sm md:text-base text-[var(--primary-main)] dark:text-[var(--primary-light)] mb-3 md:mb-4">
                      {project.category || "Uncategorized"}
                    </p>
                    <p className="text-[var(--text-secondary)] text-sm md:text-base line-clamp-2 mb-4 md:mb-5">
                      {Array.isArray(project.overview) && project.overview[0]
                        ? project.overview[0]
                        : project.description || "No description available"}
                    </p>

                    {/* Project Links */}
                    <div className="flex flex-wrap gap-3 mt-4 md:mt-5">
                      {project.liveWebsite && (
                        <a
                          href={project.liveWebsite}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2 text-sm md:text-base bg-gradient-to-r from-[var(--primary-main)] to-[var(--secondary-main)] text-white rounded-lg hover:opacity-90 hover:-translate-y-0.5 transition"
                        >
                          <FaExternalLinkAlt className="text-sm md:text-base" />
                          <span>Live</span>
                        </a>
                      )}
                      {project.liveWebsiteRepo && (
                        <a
                          href={project.liveWebsiteRepo}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2 text-sm md:text-base bg-[var(--background-elevated)] text-[var(--text-primary)] rounded-lg border border-[var(--border-color)] hover:-translate-y-0.5 transition"
                        >
                          <FaGithub className="text-sm md:text-base" />
                          <span>Code</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-[var(--text-secondary)] mb-12 md:mb-16">
            No projects available at the moment.
          </p>
        )}

        <div className="text-center mt-8 md:mt-12">
          <Link
            to="/portfolio"
            className="inline-block px-8 py-3 md:px-10 md:py-4 text-base md:text-lg text-[var(--primary-main)] dark:text-[var(--primary-light)] font-bold rounded-lg border border-[var(--primary-main)] dark:border-[var(--primary-light)] hover:bg-[var(--primary-main)]/10 transition-colors duration-300"
          >
            View All Projects
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MyPortfolios;
