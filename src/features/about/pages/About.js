import React, { useEffect, Suspense, lazy } from "react";

// Lazy load the sections for better performance
const HeroSection = lazy(() => import("../components/HeroSection"));
const ProjectsSection = lazy(() => import("../components/ProjectsSection"));
const SkillsSection = lazy(() => import("../components/SkillsSection"));
const JourneySection = lazy(() => import("../components/JourneySection"));
const PhilosophySection = lazy(() => import("../components/PhilosophySection"));
const VisionSection = lazy(() => import("../components/VisionSection"));
const ContactSection = lazy(() => import("../components/ContactSection"));

const SectionLoader = () => (
  <div className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" role="status" aria-label="Loading">
    <div className="flex items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--primary-main)] border-t-transparent" />
    </div>
  </div>
);

/**
 * Order follows what a client wants to know:
 * who you are -> proof (projects) -> skills -> story -> how you work -> what's next -> contact.
 * (The confetti burst is gone: 500 pieces for 7 seconds on every visit was heavy on phones.)
 */
const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background-default)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={<SectionLoader />}>
          <HeroSection />
          <ProjectsSection />
          <SkillsSection />
          <JourneySection />
          <PhilosophySection />
          <VisionSection />
          <ContactSection />
        </Suspense>
      </div>
    </div>
  );
};

export default About;
