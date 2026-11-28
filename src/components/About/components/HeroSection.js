import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FaGithub, FaWhatsapp, FaDownload } from "react-icons/fa";
import siteConfig, { whatsappLink } from "../../../config/siteConfig";

const FOCUS = ["MERN Stack", "PostgreSQL", "REST APIs", "Bangla & English"];

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary-main)] px-6 py-3 font-semibold text-white transition-colors hover:bg-[var(--primary-dark)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] focus-visible:ring-offset-2";
const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-paper)] px-6 py-3 font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)]";

const HeroSection = () => {
  const reduceMotion = useReducedMotion();
  const fade = delay => ({
    initial: reduceMotion ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay },
  });

  return (
    <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20" aria-labelledby="about-hero">
      <div className="grid items-center gap-10 md:grid-cols-5">
        {/* Text */}
        <div className="text-center md:col-span-3 md:text-left">
          <motion.span
            {...fade(0)}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--background-paper)] px-3 py-1 text-sm text-[var(--text-secondary)]"
          >
            <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden="true" />
            Open to freelance projects
          </motion.span>

          <motion.h1
            {...fade(0.05)}
            id="about-hero"
            className="mb-3 text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl"
          >
            Hi, I'm{" "}
            <span className="bg-gradient-to-r from-[var(--primary-main)] to-[var(--secondary-main)] bg-clip-text text-transparent">
              {siteConfig.name}
            </span>
          </motion.h1>

          <motion.p {...fade(0.1)} className="mb-4 text-xl font-medium text-[var(--primary-main)]">
            {siteConfig.role}
          </motion.p>

          <motion.p
            {...fade(0.15)}
            className="mx-auto mb-6 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)] md:mx-0"
          >
            I build fast, maintainable web applications with the MERN stack and PostgreSQL, and I
            keep clients informed in clear English at every step.
          </motion.p>

          <motion.ul
            {...fade(0.2)}
            className="mb-8 flex flex-wrap justify-center gap-2 md:justify-start"
            aria-label="Focus areas"
          >
            {FOCUS.map(item => (
              <li
                key={item}
                className="rounded-full border border-[var(--border-color)] bg-[var(--background-paper)] px-3 py-1 text-sm text-[var(--text-primary)]"
              >
                {item}
              </li>
            ))}
          </motion.ul>

          <motion.div {...fade(0.25)} className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Link to="/gallery" className={primaryBtn}>
              View my work
            </Link>
            <Link to="/contact" className={secondaryBtn}>
              Contact me
            </Link>
            <Link to="/resume" className={secondaryBtn}>
              <FaDownload aria-hidden="true" /> Resume
            </Link>
          </motion.div>

          <motion.div {...fade(0.3)} className="mt-6 flex justify-center gap-4 md:justify-start">
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="text-2xl text-[var(--text-secondary)] transition-colors hover:text-[var(--primary-main)]"
            >
              <FaGithub />
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="text-2xl text-[var(--text-secondary)] transition-colors hover:text-[var(--primary-main)]"
            >
              <FaWhatsapp />
            </a>
          </motion.div>
        </div>

        {/* Photo */}
        <motion.div {...fade(0.1)} className="mx-auto w-full max-w-xs md:col-span-2 md:max-w-sm">
          <div className="rounded-3xl bg-gradient-to-br from-[var(--primary-main)] to-[var(--secondary-main)] p-1.5 shadow-xl">
            <img
              src={siteConfig.profileImage}
              alt={`${siteConfig.name}, ${siteConfig.role}`}
              width="700"
              height="934"
              loading="eager"
              onError={e => {
                e.currentTarget.onerror = null; // fall back once, never loop
                e.currentTarget.src = siteConfig.fallbackImage;
              }}
              className="aspect-[4/5] w-full rounded-[1.35rem] bg-[var(--background-paper)] object-cover object-top"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
