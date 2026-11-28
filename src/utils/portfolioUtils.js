// Shared helpers for the portfolio pages (/gallery and /portfoliolayout)

export const SORT = {
  NEWEST: "newest",
  OLDEST: "oldest",
  NAME_ASC: "name_asc",
  NAME_DESC: "name_desc",
};

/** technology can be an array or a "React, Node, MongoDB" string */
export const normalizeTech = tech => {
  if (Array.isArray(tech)) return tech.map(t => String(t).trim()).filter(Boolean);
  if (typeof tech === "string") {
    return tech
      .split(/[,;|\n]/)
      .map(t => t.trim())
      .filter(Boolean);
  }
  return [];
};

export const overviewText = overview => {
  if (Array.isArray(overview)) return overview.join(" ");
  return typeof overview === "string" ? overview : "";
};

/** [{ key, src (full), thumb }] - works for object images and legacy string images */
export const getProjectImages = project => {
  const list = Array.isArray(project?.images) ? project.images : [];
  const base = project?._id || project?.name || "project";
  return list
    .map((img, i) => {
      if (typeof img === "string") {
        const src = `/images/${img}`;
        return { key: `${base}-${i}`, src, thumb: src };
      }
      const src = img?.fullImageUrl || img?.thumbnailUrl;
      if (!src) return null;
      return { key: img._id || `${base}-${i}`, src, thumb: img.thumbnailUrl || src };
    })
    .filter(Boolean);
};

/**
 * Time used for "Newest / Oldest".
 * Uses createdAt/updatedAt, otherwise the creation time embedded in a MongoDB ObjectId.
 * (The old code subtracted the id strings, which gives NaN, so sorting never changed.)
 */
export const getProjectTime = project => {
  const date = project?.createdAt || project?.updatedAt;
  if (date) {
    const t = Date.parse(date);
    if (!Number.isNaN(t)) return t;
  }
  const id = project?._id;
  if (typeof id === "string" && /^[0-9a-f]{24}$/i.test(id)) {
    return parseInt(id.slice(0, 8), 16) * 1000;
  }
  return 0;
};

/** Every word must match name, category, ANY technology, or overview text */
export const matchesSearch = (project, query) => {
  const q = (query || "").trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    project?.name,
    project?.category,
    ...normalizeTech(project?.technology),
    overviewText(project?.overview),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every(word => haystack.includes(word));
};

export const sortProjects = (list, sortBy) => {
  const copy = [...list];
  const byName = (a, b) => (a?.name || "").localeCompare(b?.name || "");
  switch (sortBy) {
    case SORT.OLDEST:
      return copy.sort((a, b) => getProjectTime(a) - getProjectTime(b));
    case SORT.NAME_ASC:
      return copy.sort(byName);
    case SORT.NAME_DESC:
      return copy.sort((a, b) => byName(b, a));
    case SORT.NEWEST:
    default:
      return copy.sort((a, b) => getProjectTime(b) - getProjectTime(a));
  }
};
