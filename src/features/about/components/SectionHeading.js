import React from "react";
import { motion } from "framer-motion";

/** Same heading for every About section: small label, title, optional one-line intro. */
const SectionHeading = ({ eyebrow, title, subtitle, id }) => (
  <motion.div
    className="mb-10 text-center sm:mb-12"
    initial={{ opacity: 0, y: -12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.5 }}
    transition={{ duration: 0.4 }}
  >
    {eyebrow && (
      <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--primary-main)]">
        {eyebrow}
      </p>
    )}
    <h2 id={id} className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
      {title}
    </h2>
    {subtitle && (
      <p className="mx-auto mt-3 max-w-2xl text-[var(--text-secondary)]">{subtitle}</p>
    )}
  </motion.div>
);

export default SectionHeading;
