import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateReaderProgressInput } from "../src/reader-progress-policy.mjs";

const accepted = [
  [{ novel_id: 1, chapter_number: 1, progress_percent: 0 }, { ok: true, novelId: 1, chapterNumber: 1, progressPercent: 0 }],
  [{ novel_id: "42", chapter_number: "7", progress_percent: "63" }, { ok: true, novelId: 42, chapterNumber: 7, progressPercent: 63 }],
  [{ novel_id: 9, chapter_number: 2, progress_percent: 100 }, { ok: true, novelId: 9, chapterNumber: 2, progressPercent: 100 }]
];
for (const [input, expected] of accepted) assert.deepEqual(validateReaderProgressInput(input), expected);
for (const input of [
  null, [], {}, { novel_id: 1, chapter_number: 1 },
  { novel_id: 0, chapter_number: 1, progress_percent: 0 },
  { novel_id: 1, chapter_number: 0, progress_percent: 0 },
  { novel_id: 1, chapter_number: 1, progress_percent: -1 },
  { novel_id: 1, chapter_number: 1, progress_percent: 101 },
  { novel_id: 1, chapter_number: 1, progress_percent: 1.5 },
  { novel_id: 1, chapter_number: 1, progress_percent: true },
  { novel_id: 1, chapter_number: 1, progress_percent: "12x" }
]) assert.deepEqual(validateReaderProgressInput(input), { ok: false });

const worker = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
const routeStart = worker.indexOf('if(p==="/api/reader-progress"&&m==="POST")');
assert.notEqual(routeStart, -1, "authenticated reader progress route must exist");
const route = worker.slice(routeStart, routeStart + 2300);
assert.ok(route.includes("need(u)"), "progress writes require an authenticated session");
assert.ok(route.includes("validateReaderProgressInput"), "progress writes validate all input");
assert.ok(route.includes("publication_status='published'"), "progress only applies to published novels and chapters");
assert.ok(route.includes("rights_status IN ('original','public_domain','licensed','authorized')"), "progress only applies to rights-cleared novels");
assert.ok(route.includes("u.role!==\"admin\""), "locked chapters require an explicit unlock unless the user is an admin");
assert.ok(route.includes("bind(u.id,input.novelId,input.chapterNumber,input.progressPercent)"), "progress rows are scoped to the authenticated account");
const historyRoute = worker.slice(worker.indexOf('if(p==="/api/history"&&m==="GET")'), worker.indexOf('if(p==="/api/reader-progress"&&m==="POST")'));
assert.ok(historyRoute.includes("h.progress_percent"), "history read returns the saved reading position");
assert.ok(historyRoute.includes("history.chapter_number=excluded.chapter_number"), "opening another chapter preserves a separate chapter position by resetting only on chapter change");
const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
const served = await readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8");
assert.equal(app, served, "served browser bundle must match canonical app source");
assert.ok(app.includes("me.user?api('/api/history')"), "signed-in readers restore progress from their account");
assert.ok(app.includes("setTimeout(persistProgress,1200)"), "scroll progress is synced after a short debounce");
assert.ok(app.includes("keepalive:true"), "page exit sends a final best-effort progress update");
const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
assert.ok(pkg.scripts.build.includes("test-reader-progress-sync.mjs"), "sync regression test is part of the standard build");
const migration = await readFile(new URL("../migrations/0051_reader_progress_sync.sql", import.meta.url), "utf8");
assert.match(migration, /progress_percent INTEGER NOT NULL DEFAULT 0/);
assert.match(migration, /CHECK\(progress_percent BETWEEN 0 AND 100\)/);
console.log("Cross-device reader progress sync tests passed.");
