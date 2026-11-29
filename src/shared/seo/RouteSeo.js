import React from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_IMAGE,
  DEFAULT_IMAGE_ALT,
  PAGES,
  DYNAMIC_PAGES,
  NOINDEX_PREFIXES,
} from "./siteConfig";

const cleanPath = pathname => {
  const p = (pathname || "/").replace(/\/+$/, "");
  return p === "" ? "/" : p;
};

/**
 * Sets title, description, canonical, robots, Open Graph and Twitter tags for the current route.
 * Mounted once in MainLayout, so every page gets correct tags without editing each page.
 * A page can still add its own <Helmet> (the project page does) and that one wins for the tags it sets.
 */
const RouteSeo = () => {
  const { pathname } = useLocation();
  const path = cleanPath(pathname);
  const key = path.toLowerCase();

  let entry = PAGES[key];
  if (entry?.redirectTo) entry = PAGES[entry.redirectTo];

  let canonicalPath = entry?.canonical;
  if (!entry) {
    const dyn = DYNAMIC_PAGES.find(
      d => key.startsWith(d.prefix) && !(d.skip || []).some(s => key.startsWith(s))
    );
    if (dyn) {
      entry = dyn;
      canonicalPath = path; // each project / post is its own canonical page
    }
  }

  const isPrivate = NOINDEX_PREFIXES.some(p => key === p || key.startsWith(`${p}/`));
  const noindex = isPrivate || !entry;
  const title = entry?.title || (isPrivate ? SITE_NAME : `Page not found | ${SITE_NAME}`);
  const description = entry?.description || "";
  const canonical = `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath || path}`;

  return (
    <Helmet>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"} />
      {!noindex && <link rel="canonical" href={canonical} />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      {!noindex && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={DEFAULT_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={DEFAULT_IMAGE_ALT} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={DEFAULT_IMAGE} />
    </Helmet>
  );
};

export default RouteSeo;
