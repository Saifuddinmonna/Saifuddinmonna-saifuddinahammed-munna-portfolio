import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaEnvelope, FaWhatsapp, FaMapMarkerAlt, FaLanguage, FaStar } from "react-icons/fa";
import SectionHeading from "./SectionHeading";
import siteConfig, { whatsappLink } from "../../../config/siteConfig";

// Replaces the old "Contact" + "Call to action" pair, which repeated the same email twice.
const LANGUAGES = ["Bangla (Native)", "English (Proficient)"];
const STRENGTHS = [
  "Analytical thinking",
  "Problem solving",
  "Adaptability",
  "Team collaboration",
  "Continuous learning",
];

const chip =
  "rounded-full border border-[var(--border-color)] bg-[var(--background-default)] px-3 py-1 text-sm text-[var(--text-primary)]";

const ContactSection = () => (
  <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="about-contact">
    <motion.div
      className="mx-auto max-w-4xl rounded-2xl border border-[var(--border-color)] bg-[var(--background-paper)] p-6 text-center shadow-lg sm:p-10"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeading
        id="about-contact"
        eyebrow="Let's work together"
        title="Have a project in mind?"
        subtitle="Tell me what you need. I reply in clear English, and I'm happy to start with a short call or chat."
      />

      <div className="mb-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary-main)] px-6 py-3 font-semibold text-white transition-colors hover:bg-[var(--primary-dark)]"
        >
          Send a message
        </Link>
        <a
          href={`mailto:${siteConfig.email}`}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-6 py-3 font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)]"
        >
          <FaEnvelope aria-hidden="true" /> Email me
        </a>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-6 py-3 font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)]"
        >
          <FaWhatsapp aria-hidden="true" /> WhatsApp
        </a>
      </div>

      <div className="grid gap-6 border-t border-[var(--border-color)] pt-6 text-left sm:grid-cols-3">
        <div>
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <FaLanguage className="text-[var(--primary-main)]" aria-hidden="true" /> Languages
          </h3>
          <ul className="flex flex-wrap gap-2">
            {LANGUAGES.map(l => (
              <li key={l} className={chip}>
                {l}
              </li>
            ))}
          </ul>
        </div>
        <div className="sm:col-span-1">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <FaStar className="text-[var(--primary-main)]" aria-hidden="true" /> Strengths
          </h3>
          <ul className="flex flex-wrap gap-2">
            {STRENGTHS.map(s => (
              <li key={s} className={chip}>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <FaMapMarkerAlt className="text-[var(--primary-main)]" aria-hidden="true" /> Based in
          </h3>
          <p className="text-[var(--text-secondary)]">{siteConfig.location}</p>
        </div>
      </div>
    </motion.div>
  </section>
);

export default ContactSection;
