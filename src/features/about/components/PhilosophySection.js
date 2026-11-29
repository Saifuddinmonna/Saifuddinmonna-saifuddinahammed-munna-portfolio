import React from "react";
import { motion } from "framer-motion";
import { FaEye, FaRocket, FaDatabase, FaTachometerAlt } from "react-icons/fa";
import SectionHeading from "./SectionHeading";

const PRINCIPLES = [
  {
    icon: FaEye,
    title: "Clarity first",
    text: "Readable code and plain-language updates. You always know what is done, what is next and why.",
  },
  {
    icon: FaRocket,
    title: "Ship small, ship often",
    text: "Working pieces early, so you can react to something real instead of waiting for a big reveal.",
  },
  {
    icon: FaDatabase,
    title: "Solid foundations",
    text: "Careful database design, validated APIs and sensible error handling, because they decide how well an app ages.",
  },
  {
    icon: FaTachometerAlt,
    title: "Fast by default",
    text: "Lazy loading, right-sized images and lean bundles. Speed is part of the design, not an afterthought.",
  },
];

const PhilosophySection = () => (
  <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="about-principles">
    <SectionHeading id="about-principles" eyebrow="How I work" title="Principles I build by" />
    <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
      {PRINCIPLES.map(({ icon: Icon, title, text }, index) => (
        <motion.div
          key={title}
          className="flex gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-5"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: (index % 2) * 0.08 }}
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--primary-main)] text-white"
          >
            <Icon />
          </span>
          <div>
            <h3 className="mb-1 font-semibold text-[var(--text-primary)]">{title}</h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{text}</p>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

export default PhilosophySection;
