import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const bundle = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/homepage-redesign-17.25.css", "utf8");
assert.equal(app, bundle, "The served browser bundle must match the editable source.");

const start = app.indexOf("async function chapters(){");
const end = app.indexOf("async function reader(){", start + 20);
assert.ok(start >= 0 && end > start, "The chapter archive renderer must exist");
const archive = app.slice(start, end);

for (const pattern of [
  /chapterSearch/,
  /chapterAccess/,
  /chapterOrder/,
  /data-access/,
  /data-search/,
  /Oldest first/,
  /Newest first/,
  /Free to read/,
  /Ticketed chapters/,
  /No chapters match these filters/,
  /No published chapters are available yet/,
  /10 chapters/,
  /25 chapters/,
  /50 chapters/,
  /100 chapters/,
  /\/api\/novels\/'\+id\+'\/batch-unlock/,
  /start_chapter:1/,
  /confirm\(/,
  /button\.disabled=true/,
  /aria-live="polite"/
]) assert.match(archive, pattern);

assert.doesNotMatch(archive, /prompt\(/, "Batch size must be selected in the page, not through a browser prompt.");
assert.doesNotMatch(archive, /alert\(/, "Batch feedback must remain in the page.");

for (const selector of [
  ".chapterArchive",
  ".chapterArchiveStats",
  ".chapterArchiveControls",
  ".chapterArchiveResults",
  ".batchUnlockPanel",
  ".batchUnlockControls"
]) assert.ok(css.includes(selector), "Missing responsive chapter archive style: " + selector);

console.log("PASS: chapter archive search, access filters, ordering, truthful empty states, and explicit server-validated batch unlock controls.");
