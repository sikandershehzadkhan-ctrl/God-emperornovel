import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const bundle = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/homepage-redesign-17.25.css", "utf8");
assert.equal(app, bundle, "The served browser bundle must match the editable source.");

const start = app.indexOf("async function novel(){");
const end = app.indexOf("async function loadCommunity(id){", start + 20);
assert.ok(start >= 0 && end > start, "The novel detail renderer must exist");
const detail = app.slice(start, end);

for (const fragment of [
  "const chapters=Array.isArray(n.chapters)?n.chapters:[]",
  "chapters.slice(-20).reverse()",
  "formatKindLabel(n.kind)",
  "/catalog?genre="
  "/catalog?tag="
  "encodeURIComponent(slug)",
  "const resumeChapter=Math.max(1,Number(n.bookmark)||1)",
  "Continue Reading",
  "Latest Chapters",
  "Open full archive",
  "Browse all "+chapterCount+" chapters",
  "No published chapters are available yet.",
  "loadCommunity(id)",
  "libraryBtn",
  "following",
  "Share"
]) assert.ok(detail.includes(fragment), "Novel detail is missing expected behavior: " + fragment);

assert.ok(css.includes(".novelTaxonomyLink"), "Genre and tag links need touch-friendly styling.");
assert.ok(css.includes(".novelChapterPreview .chapterList"), "Latest chapter preview needs dedicated layout styling.");
assert.ok(css.includes(".novelArchiveFoot"), "Long chapter archives need a clear continuation link.");

console.log("PASS: novel detail links taxonomy into discovery, resumes from the saved chapter, previews the 20 latest published chapters, and retains community/account actions.");
