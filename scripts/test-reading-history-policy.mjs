import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateReadingHistoryInput } from "../src/reading-history-policy.mjs";

const accepted = [
  [{ novel_id: 1, chapter_number: 1 }, { novelId: 1, chapterNumber: 1 }],
  [{ novel_id: "42", chapter_number: "7" }, { novelId: 42, chapterNumber: 7 }],
  [{ novel_id: Number.MAX_SAFE_INTEGER, chapter_number: 9 }, { novelId: Number.MAX_SAFE_INTEGER, chapterNumber: 9 }]
];
for (const [input, expected] of accepted) {
  assert.deepEqual(validateReadingHistoryInput(input), { ok: true, ...expected });
}

const rejected = [
  null, [], "1", {},
  { novel_id: 0, chapter_number: 1 },
  { novel_id: -1, chapter_number: 1 },
  { novel_id: 1.5, chapter_number: 1 },
  { novel_id: true, chapter_number: 1 },
  { novel_id: "1x", chapter_number: "1" },
  { novel_id: "1 2", chapter_number: "1" },
  { novel_id: Number.MAX_SAFE_INTEGER + 1, chapter_number: 1 },
  { novel_id: 1, chapter_number: 0 },
  { novel_id: 1, chapter_number: -2 },
  { novel_id: 1, chapter_number: 2.5 },
  { novel_id: 1, chapter_number: false },
  { novel_id: 1, chapter_number: "9007199254740992" }
];
for (const input of rejected) assert.deepEqual(validateReadingHistoryInput(input), { ok: false });

const worker = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
const routeStart = worker.indexOf('if(p==="/api/history"&&m==="POST")');
assert.notEqual(routeStart, -1, "authenticated reading-history POST route must exist");
const route = worker.slice(routeStart, routeStart + 1800);
assert.ok(route.includes("need(u)"), "history writes must require an authenticated session");
assert.ok(route.includes("validateReadingProgressInput(b)"), "history writes must validate identifiers and optional progress");
assert.ok(route.includes("novel_id=? AND chapter_number=? AND publication_status='published'"), "chapter must be published and belong to the supplied novel");
assert.ok(route.includes("bind(u.id,input.novelId,input.chapterNumber)"), "history owner must come from the authenticated session");
console.log("Reading-history input and ownership tests passed.");
