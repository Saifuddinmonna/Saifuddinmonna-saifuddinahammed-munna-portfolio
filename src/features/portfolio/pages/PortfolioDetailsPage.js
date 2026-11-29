import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet";
import { PhotoSlider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  FaExternalLinkAlt,
  FaGithub,
  FaServer,
  FaArrowLeft,
  FaCalendarAlt,
  FaCode,
  FaEye,
  FaRocket,
  FaTools,
  FaPalette,
  FaCog,
  FaFileAlt,
  FaEyeSlash,
  FaChevronDown,
  FaChevronUp,
  FaChevronLeft,
  FaChevronRight,
  FaCheckCircle,
  FaExpand,
} from "react-icons/fa";
import { usePortfolioProject } from "features/portfolio/hooks/usePortfolioProjects";
import { getProjectImages, normalizeTech } from "features/portfolio/utils/portfolioUtils";
import { UI } from "features/portfolio/components/MyPortfolioLayout/utils";

// ---------- helpers ----------
const formatDate = value => {
  const t = Date.parse(value);
  if (Number.isNaN(t)) return null;
  return new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
};

// Same look for every text block written with the Tailwind typography plugin (light + dark)
const PROSE =
  "prose prose-lg max-w-none dark:prose-invert " +
  "prose-headings:font-bold prose-headings:text-[var(--text-primary)] " +
  "prose-p:text-[var(--text-secondary)] prose-li:text-[var(--text-secondary)] " +
  "prose-strong:text-[var(--text-primary)] prose-a:text-blue-700 dark:prose-a:text-[var(--primary-light)] " +
  "prose-code:text-[var(--text-primary)] prose-pre:bg-slate-900 prose-pre:text-slate-100 " +
  "prose-img:rounded-xl prose-hr:border-[var(--border-color)]";

const actionBase = `flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold no-underline shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:no-underline hover:shadow-md active:translate-y-0 ${UI.focus}`;

// Every block of the page uses this card, so borders and shadows are the same everywhere
const SectionCard = ({ icon, title, action, delay = 0, children }) => (
  <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className={`rounded-2xl bg-[var(--background-paper)] p-5 md:p-7 ${UI.edge} ${UI.edgeHover}`}
  >
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
      <h2 className="flex items-center gap-3 text-xl font-bold md:text-2xl">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-700 text-white shadow dark:from-[var(--primary-main)] dark:to-[var(--secondary-main)] dark:text-slate-900">
          {icon}
        </span>
        {title}
      </h2>
      {action}
    </div>
    {children}
  </motion.section>
);

const SideCard = ({ title, icon, delay = 0, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className={`rounded-2xl bg-[var(--background-paper)] p-5 md:p-6 ${UI.edge} ${UI.edgeHover}`}
  >
    <h3 className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-lg font-bold md:text-xl">
      {icon && <span className="text-blue-700 dark:text-[var(--primary-main)]">{icon}</span>}
      {title}
    </h3>
    {children}
  </motion.div>
);

const BlockSkeleton = ({ lines = 4 }) => (
  <div className="animate-pulse space-y-3" aria-hidden="true">
    {Array.from({ length: lines }, (_, i) => (
      <div key={i} className="h-4 rounded bg-[var(--background-elevated)]" style={{ width: `${95 - i * 12}%` }} />
    ))}
  </div>
);

// ---------- gallery ----------
const ProjectGallery = ({ project }) => {
  const images = useMemo(() => getProjectImages(project), [project]);
  const [pos, setPos] = useState({ cur: 0, prev: 0 });
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState({});
  const thumbRefs = useRef([]);

  const go = useCallback(
    n => setPos(p => ({ cur: (n + images.length) % images.length, prev: p.cur })),
    [images.length]
  );
  const step = d => go(pos.cur + d);

  // keep the active thumbnail in view (inside the strip only)
  useEffect(() => {
    thumbRefs.current[pos.cur]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [pos.cur]);

  // preload neighbours so the change is instant
  useEffect(() => {
    if (images.length < 2) return;
    [1, -1].forEach(d => {
      const img = new Image();
      img.src = images[(pos.cur + d + images.length) % images.length].src;
    });
  }, [images, pos.cur]);

  if (images.length === 0) return null;
  const current = images[pos.cur];
  const under = images[pos.prev];
  const show = img => (broken[img.src] ? img.thumb : img.src);

  const arrow = `absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/55 p-3 text-white transition-colors duration-200 hover:bg-black/80 ${UI.focus}`;

  return (
    <SectionCard icon={<FaEye />} title={`Project Screenshots (${images.length})`}>
      <div
        className="group relative aspect-video overflow-hidden rounded-xl border border-slate-300 bg-[var(--background-elevated)] shadow-inner dark:border-slate-600"
        tabIndex={0}
        role="group"
        aria-label="Project screenshots. Use the left and right arrow keys to change the picture."
        onKeyDown={e => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {under && under.key !== current.key && (
          <img
            src={show(under)}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}
        <motion.img
          key={current.key}
          src={show(current)}
          alt={`${project.name} screenshot ${pos.cur + 1}`}
          onError={() => setBroken(b => ({ ...b, [current.src]: true }))}
          onClick={() => setOpen(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 h-full w-full cursor-zoom-in object-cover"
        />

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open full screen"
          className={`absolute right-3 top-3 z-10 rounded-full bg-black/55 p-2.5 text-white transition-colors duration-200 hover:bg-black/80 ${UI.focus}`}
        >
          <FaExpand className="h-4 w-4" />
        </button>

        {images.length > 1 && (
          <>
            <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)} className={`${arrow} left-3`}>
              <FaChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next screenshot" onClick={() => step(1)} className={`${arrow} right-3`}>
              <FaChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
              {pos.cur + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2" role="tablist" aria-label="Screenshot thumbnails">
          {images.map((img, i) => (
            <button
              key={img.key}
              ref={el => (thumbRefs.current[i] = el)}
              type="button"
              role="tab"
              aria-selected={i === pos.cur}
              aria-label={`Show screenshot ${i + 1}`}
              onClick={() => go(i)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-[opacity,transform,border-color] duration-200 md:h-20 md:w-32 ${UI.focus} ${
                i === pos.cur
                  ? "border-blue-700 opacity-100 dark:border-[var(--primary-main)]"
                  : "border-transparent opacity-70 hover:-translate-y-0.5 hover:opacity-100"
              }`}
            >
              <img
                src={img.thumb}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <PhotoSlider
        images={images.map(img => ({ src: img.src, key: img.key }))}
        visible={open}
        onClose={() => setOpen(false)}
        index={pos.cur}
        onIndexChange={go}
        maskOpacity={0.9}
      />
    </SectionCard>
  );
};

// ---------- page ----------
const PortfolioDetailsPage = () => {
  const { projectId } = useParams();
  const { data: project, isLoading, isError, error, isPlaceholderData, refetch } = usePortfolioProject(projectId);
  const [showAllMdDocs, setShowAllMdDocs] = useState(false);
  const [expandedMdDocs, setExpandedMdDocs] = useState({});

  const technologies = useMemo(() => normalizeTech(project?.technology), [project?.technology]);

  // ----- loading -----
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--background-default)]" aria-busy="true">
        <div className="h-48 animate-pulse bg-gradient-to-r from-blue-700 to-cyan-700 dark:from-slate-800 dark:to-slate-700" />
        <div className="container mx-auto grid gap-8 px-4 py-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <div className="aspect-video animate-pulse rounded-2xl bg-[var(--background-elevated)]" />
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--background-paper)] p-7">
              <BlockSkeleton lines={5} />
            </div>
          </div>
          <div className="space-y-6">
            <div className="h-56 animate-pulse rounded-2xl bg-[var(--background-elevated)]" />
            <div className="h-40 animate-pulse rounded-2xl bg-[var(--background-elevated)]" />
          </div>
        </div>
      </div>
    );
  }

  // ----- error -----
  if (isError || !project) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="min-h-screen bg-[var(--background-default)] px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--background-paper)] p-8 text-center shadow-lg">
          <div className="mb-4 text-6xl">😕</div>
          <h1 className="mb-3 text-2xl font-bold text-[var(--text-primary)]">
            {notFound || !project ? "Project not found" : "Could not load the project"}
          </h1>
          <p className="mb-6 text-base text-[var(--text-secondary)]">
            {notFound
              ? "The project you're looking for doesn't exist or has been removed."
              : "We ran into a problem while loading the project details."}
          </p>
          <div className="space-y-3">
            <Link to="/MyWork" className={`${actionBase} ${UI.filledGradient}`}>
              <FaArrowLeft /> Back to My Work
            </Link>
            <button type="button" onClick={() => refetch()} className={`${actionBase} ${UI.soft}`}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const created = formatDate(project.createdAt);
  const updated = formatDate(project.updatedAt);
  const overviewItems = Array.isArray(project.overview)
    ? project.overview.map(i => String(i).replace(/^❖\s*/, "")).filter(Boolean)
    : [];
  const documentationHtml =
    typeof project.documentation === "string" && project.documentation.includes("<ul>")
      ? { __html: project.documentation }
      : null;
  const mdDocs = Array.isArray(project.mdDocumentation) ? project.mdDocumentation : [];

  return (
    <div className="min-h-screen bg-[var(--background-default)] text-[var(--text-primary)]">
      <Helmet>
        <title>{project.name} | My Work</title>
        <meta name="description" content={overviewItems[0] || `${project.name} - project details`} />
      </Helmet>

      {/* ---------- Header ---------- */}
      <header className="relative overflow-hidden bg-gradient-to-r from-blue-800 via-blue-700 to-cyan-700 text-white dark:from-slate-900 dark:via-blue-950 dark:to-cyan-950">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="container relative mx-auto px-4 py-8 md:py-10">
          <Link
            to="/MyWork"
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white no-underline transition-colors duration-200 hover:bg-white/25 hover:text-white hover:no-underline md:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <FaArrowLeft /> Back to My Work
          </Link>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{project.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {project.category && (
              <span className="rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-sm font-semibold uppercase tracking-wide md:text-base">
                {project.category}
              </span>
            )}
            {created && (
              <span className="inline-flex items-center gap-2 text-sm text-white/90 md:text-base">
                <FaCalendarAlt /> {created}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 md:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* ---------- Main ---------- */}
          <div className="min-w-0 space-y-8 lg:col-span-2">
            <ProjectGallery project={project} />

            <SectionCard icon={<FaRocket />} title="Project Overview" delay={0.05}>
              {overviewItems.length > 1 ? (
                <ul className="space-y-3">
                  {overviewItems.map((item, i) => (
                    <li key={i} className="flex gap-3 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                      <FaCheckCircle className="mt-1.5 h-4 w-4 shrink-0 text-blue-700 dark:text-[var(--primary-main)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                  {overviewItems[0] || (typeof project.overview === "string" ? project.overview : "")}
                </p>
              )}
            </SectionCard>

            {isPlaceholderData ? (
              <SectionCard icon={<FaTools />} title="Features & Documentation" delay={0.1}>
                <BlockSkeleton lines={6} />
              </SectionCard>
            ) : (
              <>
                {project.documentation && (
                  <SectionCard icon={<FaTools />} title="Features & Documentation" delay={0.1}>
                    {documentationHtml ? (
                      <div className={PROSE} dangerouslySetInnerHTML={documentationHtml} />
                    ) : (
                      <p className="text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                        {project.documentation}
                      </p>
                    )}
                  </SectionCard>
                )}

                <SectionCard
                  icon={<FaFileAlt />}
                  title={`Markdown Documentation${mdDocs.length ? ` (${mdDocs.length})` : ""}`}
                  delay={0.15}
                  action={
                    mdDocs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAllMdDocs(v => !v)}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-all duration-300 md:text-base ${UI.filled} ${UI.focus}`}
                      >
                        {showAllMdDocs ? <FaEyeSlash /> : <FaEye />}
                        {showAllMdDocs ? "Hide All" : "Show All"}
                      </button>
                    )
                  }
                >
                  {mdDocs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-color)] py-8 text-center text-base text-[var(--text-secondary)]">
                      There are no Markdown files available for this project.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {mdDocs.map((doc, index) => {
                        const isOpen = showAllMdDocs || expandedMdDocs[index];
                        return (
                          <div
                            key={doc._id || index}
                            className="overflow-hidden rounded-xl border border-slate-300 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-slate-600"
                          >
                            <button
                              type="button"
                              aria-expanded={Boolean(isOpen)}
                              onClick={() => setExpandedMdDocs(prev => ({ ...prev, [index]: !prev[index] }))}
                              className={`flex w-full items-center justify-between gap-3 border-0 px-4 py-3.5 text-left ${UI.soft} ${UI.focus}`}
                            >
                              <span className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] md:text-lg">
                                <FaFileAlt className="text-blue-700 dark:text-[var(--primary-main)]" />
                                {doc.title || `Document ${index + 1}`}
                              </span>
                              <span className="flex items-center gap-1 text-sm font-semibold text-[var(--text-secondary)]">
                                {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                                {isOpen ? "Hide" : "Show"}
                              </span>
                            </button>
                            {isOpen && (
                              <div className="border-t border-[var(--border-color)] bg-[var(--background-default)] p-5">
                                <div className={PROSE}>
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc.content || ""}</ReactMarkdown>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </SectionCard>
              </>
            )}
          </div>

          {/* ---------- Sidebar ---------- */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <SideCard title="Quick Actions" delay={0.1}>
              <div className="space-y-3">
                {project.liveWebsite && (
                  <a href={project.liveWebsite} target="_blank" rel="noopener noreferrer" className={`${actionBase} ${UI.filledGradient}`}>
                    <FaExternalLinkAlt /> Visit Live Site
                  </a>
                )}
                {project.liveServersite && (
                  <a href={project.liveServersite} target="_blank" rel="noopener noreferrer" className={`${actionBase} ${UI.filled}`}>
                    <FaServer /> Server Deployment
                  </a>
                )}
                {project.liveWebsiteRepo && (
                  <a href={project.liveWebsiteRepo} target="_blank" rel="noopener noreferrer" className={`${actionBase} ${UI.soft}`}>
                    <FaGithub /> View Source Code
                  </a>
                )}
                {project.liveServersiteRepo && (
                  <a href={project.liveServersiteRepo} target="_blank" rel="noopener noreferrer" className={`${actionBase} ${UI.soft}`}>
                    <FaGithub /> Server Code
                  </a>
                )}
                {!project.liveWebsite && !project.liveServersite && !project.liveWebsiteRepo && !project.liveServersiteRepo && (
                  <p className="text-base text-[var(--text-secondary)]">No links available for this project.</p>
                )}
              </div>
            </SideCard>

            {technologies.length > 0 && (
              <SideCard title="Technologies Used" icon={<FaCode />} delay={0.15}>
                <ul className="flex flex-wrap gap-2">
                  {technologies.map(tech => (
                    <li
                      key={tech}
                      className="rounded-full border border-blue-700/25 bg-blue-500/10 px-3 py-1.5 text-sm font-semibold text-blue-900 transition-colors duration-200 hover:bg-blue-500/20 dark:border-[var(--primary-main)]/30 dark:text-[var(--primary-light)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </SideCard>
            )}

            <SideCard title="Project Info" delay={0.2}>
              <dl className="space-y-4 text-base">
                {created && (
                  <div className="flex items-start gap-3">
                    <FaCalendarAlt className="mt-1 shrink-0 text-blue-700 dark:text-[var(--primary-main)]" />
                    <div>
                      <dt className="text-sm font-semibold text-[var(--text-secondary)]">Created</dt>
                      <dd className="font-medium text-[var(--text-primary)]">{created}</dd>
                    </div>
                  </div>
                )}
                {updated && (
                  <div className="flex items-start gap-3">
                    <FaCog className="mt-1 shrink-0 text-blue-700 dark:text-[var(--primary-main)]" />
                    <div>
                      <dt className="text-sm font-semibold text-[var(--text-secondary)]">Updated</dt>
                      <dd className="font-medium text-[var(--text-primary)]">{updated}</dd>
                    </div>
                  </div>
                )}
                {project.category && (
                  <div className="flex items-start gap-3">
                    <FaPalette className="mt-1 shrink-0 text-blue-700 dark:text-[var(--primary-main)]" />
                    <div>
                      <dt className="text-sm font-semibold text-[var(--text-secondary)]">Category</dt>
                      <dd className="font-medium text-[var(--text-primary)]">{project.category}</dd>
                    </div>
                  </div>
                )}
              </dl>
            </SideCard>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PortfolioDetailsPage;
