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

assert.ok(renderer.includes("href=\"/read/'+novelId+'/'+chapter+'\""), "each history item must link directly to its last chapter");
assert.ok(renderer.includes("Continue reading"), "resume action must be visible");
assert.ok(renderer.includes("img(n.cover_url,n.title)"), "history cards must use the novel cover");
assert.ok(renderer.includes("n.updated_at"), "history cards must use the API's last-read timestamp");
assert.ok(renderer.includes("esc(lastRead)"), "timestamps must be HTML escaped");
assert.ok(renderer.includes("No reading history yet"), "empty state must remain available");
console.log("Reading-history resume card tests passed.");
