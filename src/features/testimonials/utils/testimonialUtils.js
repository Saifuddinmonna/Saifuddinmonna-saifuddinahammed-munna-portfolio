// Small helpers shared by the testimonial components

/** The API can answer with an array or wrap it ({ data: [...] } / { testimonials: [...] }) */
export const extractList = payload => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.testimonials)) return payload.testimonials;
  const firstArray = Object.values(payload).find(Array.isArray);
  return firstArray || [];
};

/** One definition of "admin" for the whole testimonials area (page AND cards) */
export const isAdminUser = dbUser => dbUser?.data?.role === "admin";

export const getInitials = name => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const letters = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
  return letters.toUpperCase();
};

export const averageRating = list => {
  const rated = list.filter(t => Number(t.rating) > 0);
  if (rated.length === 0) return 0;
  return rated.reduce((sum, t) => sum + Number(t.rating), 0) / rated.length;
};

export const formatDate = value => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

/** Best rating first, then the longest text - used for the featured testimonial */
export const pickFeatured = list => {
  const candidates = list.filter(t => (t.testimonialText || "").trim().length >= 80);
  if (candidates.length === 0) return null;
  return [...candidates].sort(
    (a, b) =>
      Number(b.rating || 0) - Number(a.rating || 0) ||
      (b.testimonialText || "").length - (a.testimonialText || "").length
  )[0];
};
