import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [app, served, pkg] = await Promise.all([
  readFile(new URL("../public/app.js", import.meta.url), "utf8"),
  readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8").then(JSON.parse)
]);
assert.equal(app, served, "served reader bundle must match canonical app source");
const start = app.indexOf("async function reader(){");
assert.notEqual(start, -1, "reader renderer must exist");
const end = app.indexOf("\nasync function authPage(", start);
assert.notEqual(end, -1, "reader renderer must have a clear boundary");
const reader = app.slice(start, end);
assert.ok(reader.includes('role="progressbar"'), "reading position indicator must expose progressbar semantics");
assert.ok(reader.includes('aria-label="Chapter reading position"'), "progressbar must have an accessible name");
assert.ok(reader.includes('aria-valuemin="0" aria-valuemax="100"'), "progressbar must expose its range");
assert.ok(reader.includes('aria-valuenow="${d.unlocked?chapterPct:0}"'), "initial progress value must match saved chapter position and remain zero for locked chapters");
assert.ok(reader.includes('style="width:${d.unlocked?chapterPct:0}%"'), "initial visual progress must reflect chapter position, not chapter number");
assert.ok(reader.includes("$('.readerProgress').setAttribute('aria-valuenow',String(pct))"), "scroll updates must keep the accessible progress value in sync");
assert.ok(reader.includes("${d.unlocked?chapterPct:0}% through chapter"), "initial progress text must report actual chapter position");
assert.ok(pkg.scripts.build.includes("test-reader-progress-accessibility.mjs"), "progress accessibility regression test must run in standard build");
console.log("Reader progress accessibility and accuracy tests passed.");
