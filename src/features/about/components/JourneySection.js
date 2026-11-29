import React from "react";
import { motion } from "framer-motion";
import { FaCode, FaChalkboardTeacher, FaGraduationCap, FaCertificate } from "react-icons/fa";
import SectionHeading from "./SectionHeading";

// Education and certificates used to be a separate section further down the page.
// They now live in one timeline together with the story, newest first.
const TIMELINE = [
  {
    icon: FaCode,
    title: "Full-stack web developer",
    place: "Freelance & personal projects",
    when: "Now",
    detail: "Building MERN and PostgreSQL applications: REST APIs, databases, dashboards and responsive UIs.",
  },
  {
    icon: FaChalkboardTeacher,
    title: "English tutor",
    place: "Class 6-12 and university admission preparation",
    when: "Now",
    detail: "Teaching students every day, which trained me to explain complex things simply.",
  },
  {
    icon: FaCertificate,
    title: "Certified Web Development",
    place: "Programming Hero, Bangladesh",
    when: "Certificate",
  },
  {
    icon: FaGraduationCap,
    title: "MSS, Public Administration",
    place: "Jatiya Kabi Kazi Nazrul Islam University",
    when: "2017",
    detail: "1st Class (3.35)",
  },
  {
    icon: FaGraduationCap,
    title: "BSS, Public Administration",
    place: "Jatiya Kabi Kazi Nazrul Islam University",
    when: "2015",
    detail: "1st Class (3.26)",
  },
  {
    icon: FaGraduationCap,
    title: "H.S.C (Humanities)",
    place: "Dhaka Education Board",
    when: "2010",
    detail: "GPA 5.00",
  },
  {
    icon: FaGraduationCap,
    title: "S.S.C (Science)",
    place: "Dhaka Education Board",
    when: "2008",
    detail: "GPA 5.00",
  },
];

const JourneySection = () => (
  <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="about-journey">
    <SectionHeading id="about-journey" eyebrow="My story" title="From Public Administration to Full-Stack Development" />

    <motion.p
      className="mx-auto mb-12 max-w-3xl text-center text-lg leading-relaxed text-[var(--text-secondary)]"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      I'm from Mymensingh, Bangladesh. After a Master's degree in Public Administration I moved
      into web development, and today I build full-stack applications with the MERN stack and
      PostgreSQL. Alongside development I teach English to school and admission-test students. That
      daily practice of explaining things clearly is exactly what I bring to working with clients.
    </motion.p>

    <ol className="relative mx-auto max-w-3xl border-l-2 border-[var(--border-color)] pl-8">
      {TIMELINE.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.li
            key={`${item.title}-${item.when}`}
            className="relative mb-8 last:mb-0"
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.4, delay: Math.min(index, 3) * 0.05 }}
          >
            <span
              aria-hidden="true"
              className="absolute -left-[2.85rem] top-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--primary-main)] bg-[var(--background-paper)] text-[var(--primary-main)]"
            >
              <Icon size={15} />
            </span>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-[var(--text-primary)]">{item.title}</h3>
                <span className="text-sm font-medium text-[var(--primary-main)]">{item.when}</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{item.place}</p>
              {item.detail && <p className="mt-2 text-sm text-[var(--text-primary)]">{item.detail}</p>}
            </div>
          </motion.li>
        );
      })}
    </ol>
  </section>
);

export default JourneySection;
