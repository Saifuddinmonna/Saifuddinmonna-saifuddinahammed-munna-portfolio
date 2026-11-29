import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaGithub } from "react-icons/fa";
import SectionHeading from "./SectionHeading";
import ProjectGalleryCard from "features/gallery/components/ProjectGalleryCard";
import { usePortfolioProjects } from "features/portfolio/hooks/usePortfolioProjects";
import { getProjectImages, sortProjects, SORT } from "features/portfolio/utils/portfolioUtils";
import siteConfig from "shared/config/siteConfig";

// Shown only if the database list is empty or cannot be loaded.
// (The old list pointed at images/project-*.png, but that folder does not exist, so every
// image on this section was broken.)
const FALLBACK_PROJECTS = [
  {
    _id: "fallback-portfolio",
    name: "Personal Portfolio (This Site)",
    category: "React",
    technology: ["React", "Framer Motion", "Tailwind CSS", "Firebase"],
    overview: [
      "A fast, responsive portfolio with a blog, project gallery, testimonials and live chat.",
    ],
    liveWebsite: siteConfig.liveSite,
    liveWebsiteRepo: siteConfig.portfolioRepo,
  },
  {
    _id: "fallback-usedphone",
    name: "UsedPhone - E-commerce Resale",
    category: "MERN",
    technology: ["React", "Node.js", "Express", "MongoDB", "Stripe", "Firebase"],
    overview: [
      "Full-stack MERN marketplace for used phones with role-based access, payments and an admin dashboard.",
    ],
    liveWebsite: "https://usedphone-f28c1.web.app/",
    liveWebsiteRepo: "https://github.com/Saifuddinmonna/usedphone-client",
    liveServersiteRepo: "https://github.com/Saifuddinmonna/usedphone-server",
  },
  {
    _id: "fallback-repairservice",
    name: "RepairService - Service Platform",
    category: "MERN",
    technology: ["React", "Node.js", "Express", "MongoDB", "Firebase"],
    overview: [
      "A platform for individual service providers with Google login, service management and client reviews.",
    ],
    liveWebsite: "https://repairservice-c3829.web.app/",
    liveWebsiteRepo: "https://github.com/Saifuddinmonna/repairservice-client",
    liveServersiteRepo: "https://github.com/Saifuddinmonna/repairservice-server",
  },
];

const FEATURED_COUNT = 3;

const ProjectsSection = () => {
  const navigate = useNavigate();
  const { data: projects = [], isLoading } = usePortfolioProjects();

  // Newest projects that have photos, straight from the same data as /gallery
  const featured = useMemo(() => {
    const withPhotos = projects
      .map(project => ({ project, images: getProjectImages(project) }))
      .filter(entry => entry.images.length > 0);
    const order = new Map(
      sortProjects(withPhotos.map(e => e.project), SORT.NEWEST).map((p, i) => [p, i])
    );
    return withPhotos
      .sort((a, b) => order.get(a.project) - order.get(b.project))
      .slice(0, FEATURED_COUNT);
  }, [projects]);

  const entries =
    featured.length > 0
      ? featured
      : isLoading
        ? []
        : FALLBACK_PROJECTS.map(project => ({ project, images: [] }));

  return (
    <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="about-projects">
      <SectionHeading
        id="about-projects"
        eyebrow="Selected work"
        title="Featured Projects"
        subtitle="A few recent projects. Tap an image to browse its screenshots."
      />

      {isLoading && entries.length === 0 ? (
        <div className="grid animate-pulse grid-cols-1 gap-6 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-72 rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {entries.map(({ project, images }) => (
            <ProjectGalleryCard
              key={project._id || project.name}
              project={project}
              images={images}
              onOpen={() => navigate("/gallery")}
            />
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          to="/gallery"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary-main)] px-6 py-3 font-semibold text-white transition-colors hover:bg-[var(--primary-dark)]"
        >
          See all projects <FaArrowRight aria-hidden="true" />
        </Link>
        <a
          href={`${siteConfig.github}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] px-6 py-3 font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)]"
        >
          <FaGithub aria-hidden="true" /> GitHub repositories
        </a>
      </div>
    </section>
  );
};

export default ProjectsSection;
