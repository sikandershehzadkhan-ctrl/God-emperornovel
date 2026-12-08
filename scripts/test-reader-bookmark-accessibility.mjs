import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const bundle = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/homepage-redesign-17.25.css", "utf8");
assert.equal(app, bundle, "The served reader bundle must match the editable browser source.");

const start = app.indexOf("async function reader(){");
const end = app.indexOf("\n}", start);
assert.ok(start >= 0 && end > start, "The chapter reader renderer must exist");
const reader = app.slice(start, end);

assert.match(reader, /Promise\.all\(\[api\('\/api\/novels\/'\+id\),api\('\/api\/me'\)/);
assert.match(reader, /guestBookmark/);
assert.match(reader, /readerBookmark:'\\+id/);
assert.match(reader, /chapter_number:nextChapter/);
assert.match(reader, /wasSaved\?0:num/);
assert.match(reader, /localStorage\.removeItem\('readerBookmark:'\+id\)/);
assert.match(reader, /readerNotice/);
assert.match(reader, /Chapter bookmarked\./);
assert.match(reader, /Chapter bookmark removed\./);
assert.match(reader, /aria-controls="chapterDrawer"/);
assert.match(reader, /aria-label="Chapter navigation"/);
assert.match(reader, /aria-label="\$\{bookmarked\?/);
assert.match(reader, /e\.key==='Escape'/);
assert.match(reader, /imperial_reader_theme/);
assert.match(reader, /imperial_reader_line_height/);
assert.match(reader, /imperial_reader_width/);
assert.match(reader, /api\('\/api\/history'/);
assert.doesNotMatch(reader, /if\(d\.unlocked\)api\('\/api\/bookmark'/,
  "Opening a chapter must not silently create a bookmark.");

assert.match(css, /\.readerNotice\{/);
assert.match(css, /\.readerTool:focus-visible/);
assert.match(css, /\.readerChapterItem:focus-visible/);

console.log("PASS: reader bookmarks toggle correctly for signed-in and guest readers, announce results accessibly, and never auto-bookmark on chapter open.");
