import React, { useLayoutEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { FaStar, FaQuoteLeft, FaEdit, FaTrash, FaExternalLinkAlt } from "react-icons/fa";
import { useAuth } from "features/auth/context/AuthContext";
import testimonialService from "../services/testimonialService";
import { formatDate, getInitials } from "../utils/testimonialUtils";

const STATUS_STYLES = {
  approved: "bg-green-700",
  pending: "bg-amber-700",
  rejected: "bg-red-700",
};

const Stars = ({ rating }) => (
  <div className="flex gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map(n => (
      <FaStar
        key={n}
        aria-hidden="true"
        className={n <= rating ? "text-yellow-400" : "text-[var(--border-main)]"}
      />
    ))}
  </div>
);

const Avatar = ({ name, src, size = "h-12 w-12" }) => {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${size} flex-shrink-0 rounded-full border-2 border-[var(--primary-main)] object-cover`}
      />
    );
  }
  // Initials instead of an external placeholder image service
  return (
    <div
      aria-hidden="true"
      className={`${size} flex flex-shrink-0 items-center justify-center rounded-full bg-[var(--primary-main)] text-sm font-bold text-white`}
    >
      {getInitials(name)}
    </div>
  );
};

/**
 * props
 *  - isAdmin   decided once by the page (same rule for every card)
 *  - showStatus  Approved/Pending/Rejected badge (only for the owner's list and admins)
 *  - featured  larger variant, no text clamp
 */
const TestimonialCard = ({ testimonial, isAdmin = false, showStatus = false, featured = false, onEdit }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const textRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  const isOwner =
    !!user?.email && !!testimonial.email && user.email.toLowerCase() === testimonial.email.toLowerCase();
  const canManage = isOwner || isAdmin;
  const status = testimonial.status || "approved";
  const text = testimonial.testimonialText || "";

  // Measure instead of guessing from the character count (the old 300-char rule hid the
  // button for texts that were already cut off after 4 lines).
  useLayoutEffect(() => {
    if (featured) return undefined;
    const check = () => {
      const el = textRef.current;
      if (el && !expanded) setOverflowing(el.scrollHeight > el.clientHeight + 1);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [text, expanded, featured]);

  const deleteMutation = useMutation({
    mutationFn: () =>
      isAdmin
        ? testimonialService.deleteTestimonialAdmin(testimonial._id)
        : testimonialService.deleteTestimonial(testimonial._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials"] });
      toast.success("Testimonial deleted");
    },
    onError: error => toast.error(error.response?.data?.message || "Failed to delete testimonial"),
  });

  const handleDelete = () => {
    if (window.confirm("Delete this testimonial? This cannot be undone.")) deleteMutation.mutate();
  };

  const subtitle = [testimonial.position, testimonial.companyName].filter(Boolean).join(" · ");

  return (
    <article
      className={`relative flex h-full flex-col rounded-xl border border-[var(--border-color)] bg-[var(--background-paper)] shadow-sm transition-shadow duration-300 hover:shadow-lg ${
        featured ? "p-6 sm:p-8" : "p-6"
      }`}
    >
      {showStatus && (
        <span
          className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-xs font-medium capitalize text-white ${
            STATUS_STYLES[status] || STATUS_STYLES.pending
          }`}
        >
          {status}
        </span>
      )}

      <FaQuoteLeft aria-hidden="true" className="mb-3 text-2xl text-[var(--primary-main)] opacity-60" />

      <div className="flex-grow">
        <p
          ref={textRef}
          className={`leading-relaxed text-[var(--text-primary)] ${
            featured ? "text-lg sm:text-xl" : expanded ? "" : "line-clamp-4"
          }`}
        >
          {text}
        </p>
        {!featured && (overflowing || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            aria-expanded={expanded}
            className="mt-2 text-sm font-medium text-[var(--primary-main)] hover:underline"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-[var(--border-color)] pt-4">
        <Avatar name={testimonial.clientName} src={testimonial.clientImageURL} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-[var(--text-primary)]">{testimonial.clientName}</h3>
          {subtitle && <p className="truncate text-sm text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        <Stars rating={Number(testimonial.rating) || 0} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-[var(--text-secondary)]">{formatDate(testimonial.createdAt)}</span>
        <div className="flex items-center gap-3">
          {testimonial.projectLink && (
            <a
              href={testimonial.projectLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--primary-main)] hover:underline"
            >
              Project <FaExternalLinkAlt size={10} aria-hidden="true" />
            </a>
          )}
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(testimonial)}
                className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--primary-main)]"
              >
                <FaEdit aria-hidden="true" /> Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 disabled:opacity-50"
              >
                <FaTrash aria-hidden="true" /> {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default React.memo(TestimonialCard);
