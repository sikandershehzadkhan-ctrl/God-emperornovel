import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateReadingProgressInput } from "../src/reading-progress-policy.mjs";

const accepted = [
  [{ novel_id: 1, chapter_number: 1, progress_percent: 0 }, { novelId: 1, chapterNumber: 1, progressPercent: 0 }],
  [{ novel_id: "42", chapter_number: "7", progress_percent: "100" }, { novelId: 42, chapterNumber: 7, progressPercent: 100 }],
  [{ novel_id: Number.MAX_SAFE_INTEGER, chapter_number: 9, progress_percent: 37 }, { novelId: Number.MAX_SAFE_INTEGER, chapterNumber: 9, progressPercent: 37 }],
  [{ novel_id: 8, chapter_number: 3 }, { novelId: 8, chapterNumber: 3, progressPercent: null }]
];
for (const [input, expected] of accepted) assert.deepEqual(validateReadingProgressInput(input), { ok: true, ...expected });

const rejected = [
  null, [], "1", {},
  { novel_id: 0, chapter_number: 1, progress_percent: 10 },
  { novel_id: 1, chapter_number: 0, progress_percent: 10 },
  { novel_id: 1, chapter_number: 1, progress_percent: -1 },
  { novel_id: 1, chapter_number: 1, progress_percent: 101 },
  { novel_id: 1, chapter_number: 1, progress_percent: 1.5 },
  { novel_id: 1, chapter_number: 1, progress_percent: true },
  { novel_id: "1x", chapter_number: "1", progress_percent: 1 },
  { novel_id: Number.MAX_SAFE_INTEGER + 1, chapter_number: 1, progress_percent: 1 },
  { novel_id: 1, chapter_number: "9007199254740992", progress_percent: 1 },
  { novel_id: 1, chapter_number: 1, progress_percent: "101" },
  { novel_id: 1, chapter_number: 1, progress_percent: null }
];
for (const input of rejected) assert.deepEqual(validateReadingProgressInput(input), { ok: false });

const [worker, app, served, migration, deploy] = await Promise.all([
  readFile(new URL("../src/index.js", import.meta.url), "utf8"),
  readFile(new URL("../public/app.js", import.meta.url), "utf8"),
  readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8"),
  readFile(new URL("../migrations/0051_reader_progress.sql", import.meta.url), "utf8"),
  readFile(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8")
]);

assert.ok(worker.includes('if(p==="/api/history"&&m==="POST")'), "authenticated history write route must exist");
const progressStart = worker.indexOf('if(p==="/api/history"&&m==="POST")');
const progressRoute = worker.slice(progressStart, progressStart + 2600);
assert.ok(progressRoute.includes("need(u)"), "progress writes must require an authenticated session");
assert.ok(progressRoute.includes("validateReadingProgressInput(b)"), "progress payload must be validated");
assert.ok(progressRoute.includes("u.id"), "progress ownership must derive from the session");
assert.ok(progressRoute.includes("publication_status='published'"), "progress must reject unpublished content");
assert.ok(progressRoute.includes("rights_status IN ('original','public_domain','licensed','authorized')"), "progress must reject ineligible novel rights");
assert.ok(progressRoute.includes("chapter_number=? AND publication_status='published'"), "chapter must be published and belong to the supplied novel");
assert.ok(progressRoute.includes("unlocks"), "locked chapters must require an unlock or administrator access");
assert.ok(progressRoute.includes("batch("), "history and progress must be written atomically when progress is supplied");
assert.ok(!progressRoute.includes("content:"), "progress response must never include chapter content");

const historyStart = worker.indexOf('if(p==="/api/history"&&m==="GET")');
assert.notEqual(historyStart, -1, "history read route must exist");
const historyRoute = worker.slice(historyStart, historyStart + 1200);
assert.ok(historyRoute.includes("reading_progress"), "history must expose saved progress through a left join");

assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS reading_progress"), "forward migration must create the progress table idempotently");
assert.ok(migration.includes("progress_percent BETWEEN 0 AND 100"), "database must enforce percentage bounds");
assert.ok(migration.includes("PRIMARY KEY (user_id, novel_id)"), "only the latest position per user and novel is retained");
assert.ok(migration.includes("FOREIGN KEY (user_id)") && migration.includes("FOREIGN KEY (novel_id)") && migration.includes("FOREIGN KEY (chapter_id)"), "progress rows must be owned by a real user, novel and chapter");

assert.equal(app, served, "canonical and served reader bundles must remain byte-identical");
const readerStart = app.indexOf("async function reader(){");
const readerEnd = app.indexOf("\nasync function authPage(", readerStart);
assert.notEqual(readerStart, -1);
assert.notEqual(readerEnd, -1);
const reader = app.slice(readerStart, readerEnd);
assert.ok(reader.includes("api('/api/history')"), "signed-in readers must load server progress");
assert.ok(reader.includes("progress_percent"), "server percentage must restore the matching chapter");
assert.ok(reader.includes("Number(row.progress_chapter_id)===Number(ch.id)"), "server position must be selected only for the exact saved chapter");
assert.ok(reader.includes(":localChapterPct"), "guests and chapters without a matching server position must retain local progress");
assert.ok(reader.includes("if(me.user){lastProgressPayload="), "only signed-in readers may queue server progress writes");
assert.ok(reader.includes("setTimeout("), "server progress writes must be debounced");
assert.ok(reader.includes("keepalive:true"), "page exit must attempt a final progress write");
assert.ok(reader.includes("localStorage.setItem('readerProgress:'"), "local progress must remain immediate for guests and offline use");

assert.ok(deploy.includes("migrations/0051_reader_progress.sql"), "manual deploy must apply migration 0051");
assert.ok(deploy.includes("reading_progress"), "manual deploy must preflight and verify the progress schema");
assert.ok(deploy.includes("Apply and verify additive D1 migrations before Worker deployment"), "migration must run before Worker publication");

console.log("Cross-device reading progress contract tests passed.");
