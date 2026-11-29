import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { PhotoView } from "react-photo-view";
import { useQueryClient } from "@tanstack/react-query";
import {
  FaGithub,
  FaServer,
  FaExternalLinkAlt,
  FaEye,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import PortfolioOverview from "./PortfolioOverview";
import { UI } from "../utils";
import { getProjectImages, normalizeTech } from "features/portfolio/utils/portfolioUtils";
import { prefetchPortfolioProject } from "features/portfolio/hooks/usePortfolioProjects";

/*
 * Image change behaviour (standard for card grids):
 *  - NO endless auto-play: a grid of 9 cards all changing pictures by themselves is distracting,
 *    wastes data/battery and makes the page feel like it is "buffering".
 *  - Pictures change when the visitor asks: arrows, dots, swipe on phones.
 *  - Desktop only: hovering a card gives a quick slideshow preview (crossfade). Leaving resets it.
 * Set HOVER_PREVIEW to false to turn the hover slideshow off completely.
 */
const HOVER_PREVIEW = true;
const HOVER_DELAY = 600; // ms before the preview starts
const HOVER_INTERVAL = 1500; // ms per picture
const SWIPE_DISTANCE = 40; // px

// Inline placeholder: no network request, so a broken image can never loop or flicker
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4ed8"/>' +
    '<stop offset="1" stop-color="#0e7490"/></linearGradient></defs>' +
    '<rect width="640" height="360" fill="url(#g)"/>' +
    '<text x="320" y="190" font-family="Arial, sans-serif" font-size="28" fill="#fff" ' +
    'text-anchor="middle" opacity="0.9">Project preview</text></svg>'
)}`;

// Font sizes per layout, so text never looks too big in 3 columns or too small in 1 column
const getSizes = (viewMode, VIEW_MODES) => {
  switch (viewMode) {
    case VIEW_MODES.GRID_1:
      return {
        pad: "p-6 md:p-8",
        title: "text-2xl md:text-3xl",
        category: "text-sm md:text-base",
        desc: "text-base md:text-lg",
        chip: "text-sm",
        btn: "text-base",
      };
    case VIEW_MODES.LIST:
      return {
        pad: "p-5 md:p-6",
        title: "text-2xl",
        category: "text-sm md:text-base",
        desc: "text-base md:text-lg",
        chip: "text-sm",
        btn: "text-base",
      };
    case VIEW_MODES.GRID_2:
      return {
        pad: "p-5 md:p-6",
        title: "text-xl md:text-2xl",
        category: "text-sm",
        desc: "text-base",
        chip: "text-xs md:text-sm",
        btn: "text-sm md:text-base",
      };
    default:
      return {
        pad: "p-5",
        title: "text-xl",
        category: "text-xs",
        desc: "text-[0.95rem]",
        chip: "text-xs",
        btn: "text-sm",
      };
  }
};

const PortfolioCard = ({ project, cardIndex = 0, viewMode, styleClasses, VIEW_MODES }) => {
  const queryClient = useQueryClient();
  const images = useMemo(() => getProjectImages(project), [project]);
  const tech = useMemo(() => normalizeTech(project.technology), [project.technology]);
  const sizes = getSizes(viewMode, VIEW_MODES);
  const isList = viewMode === VIEW_MODES.LIST;

  // cur = picture on top, prev = picture under it (so the change is a real crossfade)
  const [pos, setPos] = useState({ cur: 0, prev: 0 });
  const [hovered, setHovered] = useState(false);
  const [manual, setManual] = useState(false); // visitor used arrows/dots/swipe: stop the preview
  const [status, setStatus] = useState({}); // thumb url -> "ok" | "err"
  const [showMore, setShowMore] = useState(false);
  const startX = useRef(null);

  const projectId = project._id;
  const projectLink = `/project/${projectId || encodeURIComponent(project.name)}`;
  const current = images[pos.cur] || images[0];
  const under = images[pos.prev] || images[0];

  const goTo = useCallback(n => setPos(p => ({ cur: n, prev: p.cur })), []);
  const step = useCallback(
    d => setPos(p => ({ cur: (p.cur + d + images.length) % images.length, prev: p.cur })),
    [images.length]
  );
  const userStep = d => {
    setManual(true);
    step(d);
  };

  // Desktop hover preview (mouse devices only, never for reduced-motion users)
  useEffect(() => {
    if (!HOVER_PREVIEW || isList || !hovered || manual || images.length <= 1) return undefined;
    if (!window.matchMedia?.("(hover: hover)").matches) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let intervalId;
    const timeoutId = setTimeout(() => {
      step(1);
      intervalId = setInterval(() => step(1), HOVER_INTERVAL);
    }, HOVER_DELAY);
    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, [hovered, manual, isList, images.length, step]);

  // Preload the next picture so a change never flashes empty
  useEffect(() => {
    if (isList || images.length <= 1) return;
    const img = new Image();
    img.src = images[(pos.cur + 1) % images.length].thumb;
  }, [isList, images, pos.cur]);

  const handleEnter = () => {
    setHovered(true);
    prefetchPortfolioProject(queryClient, projectId); // details page opens with data ready
  };
  const handleLeave = () => {
    setHovered(false);
    if (!manual) goTo(0); // preview ends: back to the first picture
    setManual(false);
  };

  const mark = (thumb, value) => setStatus(prev => (prev[thumb] === value ? prev : { ...prev, [thumb]: value }));
  const srcOf = img => (status[img.thumb] === "err" ? PLACEHOLDER : img.thumb);

  const overviewList = Array.isArray(project.overview)
    ? project.overview
    : typeof project.overview === "string"
      ? project.overview.split(/\r?\n|\. /).filter(Boolean)
      : [];

  const linkBase = `inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-semibold no-underline shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:no-underline hover:shadow-md active:scale-95 ${sizes.btn} ${UI.focus}`;
  const chipBase = `rounded-full px-3 py-1 font-semibold ${sizes.chip} ${styleClasses.tag || ""}`;
  const arrow = `absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/55 p-2.5 text-white opacity-0 transition-[opacity,background-color] duration-200 hover:bg-black/80 focus-visible:opacity-100 group-hover/img:opacity-100 [@media(hover:none)]:opacity-100 ${UI.focus}`;

  return (
    <article
      className={`work-card-in group relative isolate flex flex-col overflow-hidden rounded-2xl ${styleClasses.card} ${
        isList ? "md:flex-row md:items-stretch" : ""
      }`}
      style={{ animationDelay: `${Math.min(cardIndex, 8) * 45}ms` }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {/* hover wash, same idea as the category rows */}
      <span aria-hidden="true" className={UI.hoverTint} />

      {/* ---------- Image(s) ---------- */}
      {isList ? (
        <div className="relative z-[1] flex flex-wrap content-start gap-2 p-3 md:w-1/3 lg:w-1/4">
          {images.map((img, i) => (
            <PhotoView key={img.key} src={img.src}>
              <img
                src={srcOf(img)}
                alt={`${project.name} screenshot ${i + 1}`}
                loading="lazy"
                decoding="async"
                onError={() => mark(img.thumb, "err")}
                className="h-24 w-auto cursor-zoom-in rounded-md bg-[var(--background-elevated)] object-contain shadow-sm transition-transform duration-200 hover:scale-105"
              />
            </PhotoView>
          ))}
        </div>
      ) : (
        <div
          className="group/img relative z-[1] aspect-video touch-pan-y overflow-hidden bg-[var(--background-elevated)]"
          onPointerDown={e => {
            startX.current = e.clientX;
          }}
          onPointerUp={e => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            startX.current = null;
            if (images.length > 1 && Math.abs(dx) > SWIPE_DISTANCE) userStep(dx < 0 ? 1 : -1);
          }}
        >
          {current ? (
            <>
              {/* picture underneath (the previous one) so the top one can fade in over it */}
              {under && under.key !== current.key && (
                <img
                  src={srcOf(under)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}
              {status[current.thumb] !== "ok" && status[current.thumb] !== "err" && (
                <div className="absolute inset-0 animate-pulse bg-[var(--background-elevated)]" />
              )}
              <PhotoView src={current.src}>
                <img
                  key={current.key}
                  src={srcOf(current)}
                  alt={`${project.name} screenshot ${pos.cur + 1}`}
                  width="640"
                  height="360"
                  loading={cardIndex < 3 ? "eager" : "lazy"}
                  decoding="async"
                  onLoad={() => mark(current.thumb, "ok")}
                  onError={() => mark(current.thumb, "err")}
                  className={`work-fade absolute inset-0 h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105 ${
                    status[current.thumb] === "ok" || status[current.thumb] === "err" ? "opacity-100" : "opacity-0"
                  }`}
                />
              </PhotoView>

              <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/55 via-black/0 to-black/0 pb-9 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-slate-900">
                  Click to enlarge
                </span>
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous project image"
                    onClick={() => userStep(-1)}
                    className={`${arrow} left-2`}
                  >
                    <FaChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project image"
                    onClick={() => userStep(1)}
                    className={`${arrow} right-2`}
                  >
                    <FaChevronRight className="h-4 w-4" />
                  </button>
                  <div className="absolute right-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white">
                    {pos.cur + 1} / {images.length}
                  </div>
                  {images.length <= 8 && (
                    <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1.5">
                      {images.map((img, i) => (
                        <button
                          key={img.key}
                          type="button"
                          aria-label={`Show image ${i + 1}`}
                          aria-current={i === pos.cur}
                          onClick={() => {
                            setManual(true);
                            goTo(i);
                          }}
                          className={`h-2 rounded-full shadow transition-[width,background-color] duration-300 ${
                            i === pos.cur ? "w-5 bg-white" : "w-2 bg-white/60 hover:bg-white/90"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <img src={PLACEHOLDER} alt="" className="h-full w-full object-cover" />
          )}
        </div>
      )}

      {/* ---------- Details ---------- */}
      <div className={`relative z-[1] flex flex-1 flex-col ${sizes.pad}`}>
        <h3 className="mb-2">
          <Link
            to={projectLink}
            className={`font-bold leading-snug no-underline transition-colors duration-200 hover:no-underline ${sizes.title} ${styleClasses.title} ${styleClasses.titleHover || ""}`}
          >
            {project.name}
          </Link>
        </h3>
        {project.category && (
          <p className={`mb-3 font-semibold uppercase tracking-wide ${sizes.category} ${styleClasses.category}`}>
            {project.category}
          </p>
        )}
        <p className={`mb-4 line-clamp-3 leading-relaxed ${sizes.desc} ${styleClasses.description}`}>
          {overviewList[0] || ""}
        </p>

        {isList && overviewList.length > 0 && (
          <PortfolioOverview overview={overviewList} showMore={showMore} setShowMore={setShowMore} />
        )}

        {tech.length > 0 && (
          <ul className="mb-4 mt-1 flex flex-wrap gap-2" aria-label="Technologies">
            {tech.slice(0, isList ? 8 : 5).map(t => (
              <li key={t} className={chipBase}>
                {t}
              </li>
            ))}
            {!isList && tech.length > 5 && <li className={chipBase}>+{tech.length - 5}</li>}
          </ul>
        )}

        {/* Buttons stay at the bottom so cards in one row line up */}
        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          <Link to={projectLink} className={`${linkBase} ${styleClasses.button}`}>
            <FaEye /> <span>View Details</span>
          </Link>
          {project.liveWebsite && (
            <a href={project.liveWebsite} target="_blank" rel="noreferrer" className={`${linkBase} ${styleClasses.secondary}`}>
              <FaExternalLinkAlt /> <span>Live</span>
            </a>
          )}
          {project.liveWebsiteRepo && (
            <a href={project.liveWebsiteRepo} target="_blank" rel="noreferrer" className={`${linkBase} ${styleClasses.secondary}`}>
              <FaGithub /> <span>Code</span>
            </a>
          )}
          {project.liveServersite && (
            <a href={project.liveServersite} target="_blank" rel="noreferrer" className={`${linkBase} ${styleClasses.secondary}`}>
              <FaServer /> <span>Server</span>
            </a>
          )}
          {project.liveServersiteRepo && (
            <a href={project.liveServersiteRepo} target="_blank" rel="noreferrer" className={`${linkBase} ${styleClasses.secondary}`}>
              <FaGithub /> <span>Server Code</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default PortfolioCard;
