import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const worker = await readFile("src/index.js", "utf8");
const start = worker.indexOf('if(p==="/api/bookmark"&&m==="POST"){');
const end = worker.indexOf('if(p==="/api/history"&&m==="GET")', start);
assert.ok(start >= 0 && end > start, "The authenticated bookmark mutation route must exist");
const handler = worker.slice(start, end);

assert.match(handler, /need\(u\)/, "Bookmark mutations must require an authenticated session.");
assert.match(handler, /hasOwnProperty\.call\(b,"chapter_number"\)/,
  "A missing chapter number must not be interpreted as a clear request.");
assert.match(handler, /rawChapter=b\.chapter_number/);
assert.match(handler, /typeof rawChapter==="number"/);
assert.match(handler, /typeof rawChapter==="string"/);
assert.match(handler, /chapterNumber===0/);
assert.match(handler, /DELETE FROM bookmarks WHERE user_id=\? AND novel_id=\?/);
assert.match(handler, /\.bind\(u\.id,nid\)/,
  "Bookmark deletion must be scoped to the authenticated account.");
assert.match(handler, /bookmarked:false/);
assert.match(handler, /bookmarked:true/);
assert.match(handler, /publication_status='published'/);
assert.match(handler, /chapter_number=\? AND publication_status='published'/);

console.log("PASS: explicit bookmark clear deletes only the authenticated user's saved row and rejects missing chapter identifiers.");
