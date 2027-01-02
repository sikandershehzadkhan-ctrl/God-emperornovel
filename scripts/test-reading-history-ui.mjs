import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
const served = await readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8");
assert.equal(app, served, "served browser bundle must stay in sync with canonical app source");
const start = app.indexOf("async function history(){");
assert.notEqual(start, -1, "reading history page must exist");
const end = app.indexOf("\nasync function following()", start);
assert.notEqual(end, -1, "reading history renderer must have a clear boundary");
const renderer = app.slice(start, end);
const libraryStart = app.indexOf("async function library(");
const libraryEnd = app.indexOf("\nasync function history()", libraryStart);
assert.ok(libraryStart >= 0 && libraryEnd > libraryStart, "library renderer must exist");
const libraryRenderer = app.slice(libraryStart, libraryEnd);

assert.ok(renderer.includes("href=\"/read/'+novelId+'/'+chapter+'\""), "each history item must link directly to its last chapter");
assert.ok(renderer.includes("Continue reading"), "resume action must be visible");
assert.ok(renderer.includes("img(n.cover_url,n.title)"), "history cards must use the novel cover");
assert.ok(renderer.includes("n.updated_at"), "history cards must use the API's last-read timestamp");
assert.ok(renderer.includes("esc(lastRead)"), "timestamps must be HTML escaped");
assert.ok(renderer.includes("No reading history yet"), "empty state must remain available");
assert.ok(renderer.includes("n.progress_percent"), "history cards must display account-synced chapter progress");
assert.ok(renderer.includes("role=\"progressbar\""), "history progress must expose accessible progress semantics");
assert.ok(libraryRenderer.includes("x.progress_percent"), "continue-reading cards must display synced progress");
assert.ok(libraryRenderer.includes("readingResumeTrack"), "continue-reading cards must render a progress track");
const css = await readFile(new URL("../public/style-17.24.0.css", import.meta.url), "utf8");
assert.ok(css.includes(".readingResumeTrack"), "progress track must have a dedicated style");
console.log("Reading-history resume cards and account progress indicators passed.");
