#!/usr/bin/env node
/*
 * Builds public/sitemap.xml = fixed public pages + every project (/project/:id) and blog post (/blog/:id)
 * read from your API (REACT_APP_API_URL from the environment or from .env / .env.local / .env.production).
 *
 *   npm run sitemap      -> run it by hand
 *   npm run build        -> runs automatically before the build ("prebuild")
 *
 * It never breaks the build: if the API is unreachable it keeps the pages it has (or the existing file)
 * and prints a warning.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE_URL = (
  process.env.REACT_APP_SITE_URL || "https://saifuddinahammed-monna.web.app"
).replace(/\/$/, "");
const OUT = path.join(ROOT, "public", "sitemap.xml");

// ---- read REACT_APP_API_URL ----
const readEnvFile = file => {
  try {
    const out = {};
    fs.readFileSync(path.join(ROOT, file), "utf8")
      .split(/\r?\n/)
      .forEach(line => {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
      });
    return out;
  } catch {
    return {};
  }
};
const env = Object.assign(
  {},
  readEnvFile(".env"),
  readEnvFile(".env.production"),
  readEnvFile(".env.local"),
  process.env
);
const API = (env.REACT_APP_API_URL || "").replace(/\/$/, "");

// ---- fixed public pages ----
const PAGES = [
  ["/", 1.0],
  ["/MyWork", 0.9],
  ["/about", 0.8],
  ["/resume", 0.8],
  ["/contact", 0.8],
  ["/blog", 0.7],
  ["/testimonials", 0.6],
  ["/gallery", 0.5],
];

const esc = s =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const day = d => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
};

// the API may answer with [..] or { data | projects | blogs | posts | items: [..] }
const toList = body => {
  if (Array.isArray(body)) return body;
  if (!body || typeof body !== "object") return [];
  for (const k of ["data", "projects", "blogs", "posts", "items", "results"]) {
    if (Array.isArray(body[k])) return body[k];
    if (body[k] && typeof body[k] === "object") {
      const inner = toList(body[k]);
      if (inner.length) return inner;
    }
  }
  return [];
};

const getJson = async url => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

(async () => {
  const urls = PAGES.map(([p, priority]) => ({
    loc: SITE_URL + (p === "/" ? "/" : p),
    lastmod: day(new Date()),
    priority,
  }));
  let dynamic = 0;

  if (!API) {
    console.warn("[sitemap] REACT_APP_API_URL not set: only the fixed pages are listed.");
  } else {
    const sources = [
      { name: "projects", url: `${API}/api/my-project-works`, prefix: "/project/", priority: 0.7 },
      { name: "blog posts", url: `${API}/api/blogs?limit=500`, prefix: "/blog/", priority: 0.6 },
    ];
    for (const src of sources) {
      try {
        const items = toList(await getJson(src.url));
        items.forEach(it => {
          const id = it && (it._id || it.id);
          if (!id) return;
          urls.push({
            loc: `${SITE_URL}${src.prefix}${encodeURIComponent(id)}`,
            lastmod: day(it.updatedAt || it.createdAt || it.date),
            priority: src.priority,
          });
          dynamic += 1;
        });
        console.log(`[sitemap] ${items.length} ${src.name} added`);
      } catch (err) {
        console.warn(`[sitemap] could not read ${src.name} (${err.message}); skipped.`);
      }
    }
    if (
      dynamic === 0 &&
      fs.existsSync(OUT) &&
      /\/(project|blog)\//.test(fs.readFileSync(OUT, "utf8"))
    ) {
      console.warn("[sitemap] API gave nothing: keeping the existing sitemap.xml untouched.");
      return;
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      u =>
        `  <url>\n    <loc>${esc(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n    <priority>${u.priority.toFixed(1)}</priority>\n  </url>`
    ),
    "</urlset>",
    "",
  ].join("\n");
  fs.writeFileSync(OUT, xml);
  console.log(
    `[sitemap] public/sitemap.xml written with ${urls.length} URLs (${dynamic} from the API).`
  );
})().catch(err => {
  console.warn("[sitemap] failed:", err.message, "- build continues.");
});
