/*
 * fix-imports.js  — project root e chalao:   node fix-imports.js
 *
 * Ki kore:
 *  1. src/ er shob .js/.jsx file scan kore
 *  2. "features/...", "shared/...", "app/..." type bare import ke relative path (../../x) e convert kore
 *  3. file/folder er case mile na gele (Windows vs Linux) shothik case e thik kore
 *  4. Je import ekhono resolve hoy na tar list dey (kon file, kon line)
 * Run korar age code commit/backup rekho.
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
if (!fs.existsSync(SRC)) { console.error("src folder paini. Project root theke chalao."); process.exit(1); }

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const deps = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);
const BUILTIN = new Set(["fs", "path", "os", "url", "util", "crypto", "stream", "http", "https", "buffer", "events", "assert", "zlib"]);
const EXTS = ["", ".js", ".jsx", ".json", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".mjs"];

// case-insensitive lookup of one path segment
function findEntry(dir, name) {
  let list; try { list = fs.readdirSync(dir); } catch { return null; }
  if (list.includes(name)) return name;
  const lower = name.toLowerCase();
  return list.find((x) => x.toLowerCase() === lower) || null;
}
// resolve absolute-ish base path case-insensitively; returns real path or null
function realPath(base) {
  const parts = path.relative(SRC, base).split(path.sep).filter(Boolean);
  let cur = SRC;
  for (const part of parts) {
    const hit = findEntry(cur, part);
    if (!hit) return null;
    cur = path.join(cur, hit);
  }
  return cur;
}
function resolveFile(base) {
  const stat = (p) => { try { return fs.statSync(p); } catch { return null; } };
  for (const e of EXTS) {
    const rp = realPath(base + e);
    if (rp && stat(rp) && stat(rp).isFile()) return rp;
  }
  const dir = realPath(base);
  if (dir && stat(dir) && stat(dir).isDirectory()) {
    for (const e of [".js", ".jsx"]) {
      const hit = findEntry(dir, "index" + e);
      if (hit) return path.join(dir, hit);
    }
  }
  return null;
}
function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "node_modules") walk(p, out); }
    else if (/\.(js|jsx)$/.test(f)) out.push(p);
  }
  return out;
}

// matches: from "x" | import "x" | import("x") | require("x") | jest.mock("x") | export ... from "x"
const RE = /(\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bjest\.mock\s*\(\s*|^\s*import\s+)(['"])([^'"\n]+)\2/gm;

let rewritten = 0, caseFixed = 0, touched = 0;
const unresolved = [];

for (const file of walk(SRC)) {
  const orig = fs.readFileSync(file, "utf8");
  const lines = orig.split("\n");
  let changed = false;
  const out = orig.replace(RE, (m, pre, q, spec, offset) => {
    const isRel = spec.startsWith(".");
    if (!isRel) {
      if (spec.startsWith("/") || /^(https?:|data:)/.test(spec)) return m;
      const top = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (deps.has(top) || BUILTIN.has(top)) return m;
    }
    // is this inside a // comment line? skip
    const lineStart = orig.lastIndexOf("\n", offset) + 1;
    if (/^\s*(\/\/|\*)/.test(orig.slice(lineStart, offset + 1))) return m;

    const base = isRel ? path.resolve(path.dirname(file), spec) : path.join(SRC, spec);
    const target = resolveFile(base);
    if (!target) {
      const lineNo = orig.slice(0, offset).split("\n").length;
      unresolved.push(`${path.relative(ROOT, file)}:${lineNo}  ->  ${spec}`);
      return m;
    }
    // keep original extension style: only append extension if spec had one
    const hadExt = /\.(js|jsx|json|css|svg|png|jpg|jpeg|webp|mjs)$/i.test(spec);
    let rel = path.relative(path.dirname(file), target).split(path.sep).join("/");
    if (!hadExt) rel = rel.replace(/\.(js|jsx|mjs)$/, "").replace(/\/index$/, "");
    if (rel === "") rel = ".";
    if (!rel.startsWith(".")) rel = "./" + rel;
    if (rel === spec) return m;
    changed = true;
    if (isRel) caseFixed++; else rewritten++;
    return pre + q + rel + q;
  });
  if (changed) { fs.writeFileSync(file, out); touched++; }
}

console.log(`\nBare import -> relative : ${rewritten}`);
console.log(`Case/path fixed          : ${caseFixed}`);
console.log(`Files changed            : ${touched}`);
if (unresolved.length) {
  console.log(`\nEkhono resolve hoy ni (${unresolved.length}) — ei file/path gulo shotti nei:`);
  unresolved.forEach((u) => console.log("  " + u));
} else {
  console.log("\nShob import resolve hoyeche.");
}
