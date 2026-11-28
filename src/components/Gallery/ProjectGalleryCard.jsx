import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub, FaImages } from "react-icons/fa";
import { normalizeTech, overviewText } from "../../utils/portfolioUtils";

const MAX_CHIPS = 4;

const actionBase =
  "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)]";

/**
 * ONE card per project (not one per image).
 * Title, category, tech and links are always visible - nothing depends on hover,
 * so it works on phones. Clicking the image opens the lightbox with all photos.
 */
const ProjectGalleryCard = ({ project, images, isList = false, onOpen }) => {
  const cover = images[0]; // may be undefined (e.g. the About page fallback list has no photos)
  const techs = normalizeTech(project.technology);
  const summary = overviewText(project.overview).trim();
  const extraTechs = Math.max(0, techs.length - MAX_CHIPS);

  const imageSizing = isList
    ? "aspect-[4/3] w-full md:w-2/5 md:flex-shrink-0"
    : "aspect-[4/3] w-full";

  const imageButton = cover ? (
    <button
      type="button"
      onClick={() => onOpen && onOpen(0)}
      aria-label={`View ${project.name} photos`}
      className={`group/img relative block overflow-hidden bg-[var(--background-elevated)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary-main)] ${imageSizing}`}
    >
      <img
        src={cover.thumb}
        alt={`${project.name} preview`}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-105"
      />
      {images.length > 1 && (
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
          <FaImages size={11} aria-hidden="true" />
          {images.length} photos
        </span>
      )}
    </button>
  ) : (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-gradient-to-br from-[var(--primary-main)] to-[var(--secondary-main)] text-5xl font-bold text-white/90 ${imageSizing}`}
    >
      {(project.name || "?").trim().charAt(0).toUpperCase()}
    </div>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] shadow-sm transition-shadow duration-300 hover:shadow-lg ${
        isList ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      {imageButton}

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        {project.category && (
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--primary-main)]">
            {project.category}
          </span>
        )}

        <h3 className="break-words text-lg font-bold leading-snug text-[var(--text-primary)]">
          {project.name}
        </h3>

        {summary && (
          <p
            className={`text-sm text-[var(--text-secondary)] ${isList ? "line-clamp-4" : "line-clamp-2"}`}
          >
            {summary}
          </p>
        )}

        {techs.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
            {techs.slice(0, MAX_CHIPS).map(tech => (
              <li
                key={tech}
                className="rounded-md border border-[var(--border-color)] bg-[var(--background-default)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
              >
                {tech}
              </li>
            ))}
            {extraTechs > 0 && (
              <li className="rounded-md px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                +{extraTechs}
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {project.liveWebsite && (
            <a
              href={project.liveWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionBase} bg-[var(--primary-main)] text-white hover:bg-[var(--primary-dark)]`}
            >
              <FaExternalLinkAlt size={12} aria-hidden="true" />
              Live
            </a>
          )}
          {project.liveWebsiteRepo && (
            <a
              href={project.liveWebsiteRepo}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionBase} border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]`}
            >
              <FaGithub size={14} aria-hidden="true" />
              GitHub
            </a>
          )}
          {project.liveServersiteRepo && (
            <a
              href={project.liveServersiteRepo}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionBase} border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]`}
            >
              <FaGithub size={14} aria-hidden="true" />
              Server
            </a>
          )}
          {project._id && (
            <Link
              to={`/project/${project._id}`}
              className={`${actionBase} text-[var(--primary-main)] hover:bg-[var(--background-elevated)]`}
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default React.memo(ProjectGalleryCard);
