import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { FaPlus, FaMinus, FaChevronLeft, FaChevronRight, FaStar, FaUserShield } from "react-icons/fa";

import testimonialService from "../../services/testimonialService";
import { useAuth } from "../../auth/context/AuthContext";
import TestimonialCard from "./TestimonialCard";
import TestimonialForm from "./TestimonialForm";
import TestimonialAdminDashboard from "./TestimonialAdminDashboard";
import { averageRating, extractList, isAdminUser, pickFeatured } from "./testimonialUtils";

const PER_PAGE = 9;

const SkeletonGrid = () => (
  <div className="grid animate-pulse grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="h-64 rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)]"
      />
    ))}
  </div>
);

const TestimonialsPage = () => {
  const { user, dbUser } = useAuth();
  const isAdmin = isAdminUser(dbUser);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const formRef = useRef(null);

  // The public list is the same for everybody. It used to be REPLACED by "Your testimonials"
  // as soon as a visitor logged in, so a client lost sight of everybody else's reviews.
  const publicQuery = useQuery({
    queryKey: ["testimonials", "public"],
    queryFn: testimonialService.getPublicTestimonials,
    enabled: !isAdmin,
  });
  const adminQuery = useQuery({
    queryKey: ["testimonials", "admin"],
    queryFn: testimonialService.getAllTestimonials,
    enabled: isAdmin,
  });
  const mineQuery = useQuery({
    queryKey: ["testimonials", "mine", user?.email],
    queryFn: testimonialService.getUserTestimonials,
    enabled: !!user && !isAdmin,
    retry: false,
  });

  const activeQuery = isAdmin ? adminQuery : publicQuery;
  const allItems = useMemo(() => extractList(activeQuery.data), [activeQuery.data]);

  // What visitors see: approved only (admins see everything, with status badges)
  const publicItems = useMemo(
    () => (isAdmin ? allItems : allItems.filter(t => (t.status || "approved") === "approved")),
    [allItems, isAdmin]
  );
  const myItems = useMemo(() => (isAdmin ? [] : extractList(mineQuery.data)), [mineQuery.data, isAdmin]);

  const approvedForStats = useMemo(
    () => allItems.filter(t => (t.status || "approved") === "approved"),
    [allItems]
  );
  const average = averageRating(approvedForStats);

  const featured = useMemo(
    () => (!isAdmin && publicItems.length >= 4 ? pickFeatured(publicItems) : null),
    [publicItems, isAdmin]
  );
  const gridItems = useMemo(
    () => (featured ? publicItems.filter(t => t._id !== featured._id) : publicItems),
    [publicItems, featured]
  );

  const totalPages = Math.max(1, Math.ceil(gridItems.length / PER_PAGE));
  const safePage = Math.min(currentPage, totalPages); // e.g. after deleting the last card of a page
  const pageItems = gridItems.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  useEffect(() => {
    if (showForm) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [showForm, editing]);

  const openCreate = () => {
    setEditing(null);
    setShowForm(v => !v || !!editing);
  };
  const openEdit = testimonial => {
    setEditing(testimonial);
    setShowForm(true);
  };
  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const goToPage = n => {
    setCurrentPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = useMemo(() => {
    const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [safePage, totalPages]);

  const pageBtn = active =>
    `h-10 min-w-[2.5rem] rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-main)] ${
      active
        ? "bg-[var(--primary-main)] text-white"
        : "border border-[var(--border-color)] bg-[var(--background-paper)] text-[var(--text-primary)] hover:bg-[var(--background-elevated)]"
    }`;

  const renderCards = (items, extra = {}) => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map(t => (
        <motion.div
          key={t._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <TestimonialCard testimonial={t} isAdmin={isAdmin} onEdit={openEdit} {...extra} />
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="bg-[var(--background-default)] text-[var(--text-primary)]">
      <div className="container mx-auto px-4 pb-16 pt-6 sm:pt-10">
        {/* Header + summary */}
        <header className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--primary-main)]">
            Kind words
          </p>
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Client{" "}
            <span className="bg-gradient-to-r from-[var(--primary-main)] to-[var(--secondary-main)] bg-clip-text text-transparent">
              Testimonials
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-[var(--text-secondary)]">
            What clients and colleagues say about working with me.
          </p>

          {approvedForStats.length > 0 && (
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] px-6 py-3">
              <div className="flex items-center gap-2">
                <FaStar className="text-yellow-400" aria-hidden="true" />
                <span className="text-xl font-bold">{average.toFixed(1)}</span>
                <span className="text-sm text-[var(--text-secondary)]">average rating</span>
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                <span className="text-xl font-bold text-[var(--text-primary)]">
                  {approvedForStats.length}
                </span>{" "}
                {approvedForStats.length === 1 ? "testimonial" : "testimonials"}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={openCreate}
                aria-expanded={showForm && !editing}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary-main)] px-5 py-2.5 font-medium text-white transition-colors hover:bg-[var(--primary-dark)]"
              >
                {showForm && !editing ? <FaMinus aria-hidden="true" /> : <FaPlus aria-hidden="true" />}
                {showForm && !editing ? "Close form" : "Share your experience"}
              </button>
            ) : (
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--primary-main)] px-5 py-2.5 font-medium text-[var(--primary-main)] transition-colors hover:bg-[var(--background-elevated)]"
              >
                Log in to share your experience
              </Link>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdmin(v => !v)}
                aria-expanded={showAdmin}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-5 py-2.5 font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)]"
              >
                <FaUserShield aria-hidden="true" />
                {showAdmin ? "Hide admin panel" : "Admin panel"}
              </button>
            )}
          </div>
        </header>

        {/* Form (create or edit) */}
        <AnimatePresence>
          {showForm && user && (
            <motion.div
              ref={formRef}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-10 scroll-mt-24"
            >
              <TestimonialForm
                key={editing?._id || "new"}
                testimonial={editing}
                onSuccess={closeForm}
                onCancel={closeForm}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Admin tools stay out of the way until opened */}
        {isAdmin && showAdmin && (
          <div className="mb-10">
            <TestimonialAdminDashboard onUpdate={() => adminQuery.refetch()} />
          </div>
        )}

        {/* The visitor's own submissions (pending ones are only visible here) */}
        {myItems.length > 0 && (
          <section className="mb-12" aria-labelledby="my-testimonials">
            <h2 id="my-testimonials" className="mb-4 text-xl font-bold">
              Your submissions
            </h2>
            {renderCards(myItems, { showStatus: true })}
          </section>
        )}

        {/* Public list */}
        {activeQuery.isLoading ? (
          <SkeletonGrid />
        ) : activeQuery.isError ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-10 text-center">
            <p className="mb-4 text-[var(--text-secondary)]">Could not load the testimonials.</p>
            <button
              type="button"
              onClick={() => activeQuery.refetch()}
              className="rounded-lg bg-[var(--primary-main)] px-4 py-2 text-white hover:bg-[var(--primary-dark)]"
            >
              Try again
            </button>
          </div>
        ) : publicItems.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] p-10 text-center">
            <p className="text-[var(--text-secondary)]">
              No testimonials yet. Be the first to share your experience!
            </p>
          </div>
        ) : (
          <>
            {featured && (
              <section className="mb-8" aria-label="Featured testimonial">
                <TestimonialCard testimonial={featured} isAdmin={isAdmin} onEdit={openEdit} featured />
              </section>
            )}

            {renderCards(pageItems, { showStatus: isAdmin })}

            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Testimonials pages">
                <button
                  type="button"
                  onClick={() => goToPage(Math.max(1, safePage - 1))}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                  className={`${pageBtn(false)} disabled:opacity-40`}
                >
                  <FaChevronLeft aria-hidden="true" />
                </button>
                {pageNumbers.map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goToPage(n)}
                    aria-current={n === safePage ? "page" : undefined}
                    className={pageBtn(n === safePage)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                  disabled={safePage === totalPages}
                  aria-label="Next page"
                  className={`${pageBtn(false)} disabled:opacity-40`}
                >
                  <FaChevronRight aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}

        {/* Closing call to action */}
        <section className="mt-16 rounded-2xl border border-[var(--border-color)] bg-[var(--background-paper)] p-8 text-center">
          <h2 className="mb-2 text-2xl font-bold">Have a project in mind?</h2>
          <p className="mx-auto mb-5 max-w-xl text-[var(--text-secondary)]">
            Let's talk about what you need and how I can help you build it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="rounded-lg bg-[var(--primary-main)] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[var(--primary-dark)]"
            >
              Get in touch
            </Link>
            <Link
              to="/gallery"
              className="rounded-lg border border-[var(--border-color)] px-6 py-2.5 font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--background-elevated)]"
            >
              See my work
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default TestimonialsPage;
