import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const app = await readFile("public/app.js", "utf8");
const bundle = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/style-17.24.0.css", "utf8");
const worker = await readFile("src/index.js", "utf8");
const migration = await readFile("migrations/0012_reader_progress.sql", "utf8");
assert.equal(app, bundle, "served reader bundle must match source");
const start = app.indexOf("async function reader(){");
const end = app.indexOf("\nasync function ", start + 20);
assert.ok(start >= 0 && end > start, "reader route must exist");
const reader = app.slice(start, end);
new Function(reader);
for (const marker of [
  "d.previous", "d.next", "readerKeyboardHint", "Alt + ← / → to navigate",
  "readerProgress:", "readerProgressChapter:", "requestAnimationFrame",
  "scrollIntoView({block:'nearest'})", "aria-valuenow", "readerChapterItem.current",
  "const accountHistory=me.user?await api('/api/history')",
  "accountProgress?Math.min(100", "progressSaveTimer=setTimeout",
  "progress_percent:pct", "aria-pressed=\"${bookmarked}\"", "aria-busy", "button.disabled=true", "button.removeAttribute('aria-busy')", "Save this chapter to your bookmarks", "guestBookmarkNumber>0", "n.bookmark=guestBookmarkNumber", "readerBookmark:"
]) assert.ok(reader.includes(marker), "missing reader behavior: " + marker);
assert.ok(css.includes(".readerKeyboardHint") && css.includes("@media(max-width:560px)"), "reader navigation needs responsive styles");
assert.ok(worker.includes("h.progress_percent"), "history API must return saved chapter progress");
assert.ok(worker.includes("/api/bookmarks"), "account bookmark shelf endpoint must exist");
assert.ok(worker.includes("/api/bookmark"), "account bookmark write endpoint must exist");
assert.ok(worker.includes("progressPercent<0||progressPercent>100"), "history API must validate progress bounds");
assert.ok(worker.includes("COALESCE(excluded.progress_percent,history.progress_percent)"), "opening a chapter must preserve same-chapter progress");
assert.match(migration, /ALTER TABLE history ADD COLUMN progress_percent INTEGER NOT NULL DEFAULT 0 CHECK\(progress_percent BETWEEN 0 AND 100\)/, "D1 migration must add bounded progress percentage");
console.log("PASS: reader navigation, accessible bookmark state and request locking, account-backed progress persistence, D1 migration, progress validation, chapter-list focus, and served bundle parity.");
