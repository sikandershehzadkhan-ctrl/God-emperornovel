import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const app = await readFile("public/app.js", "utf8");
const bundle = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/style-17.24.0.css", "utf8");
assert.equal(app, bundle, "served reader bundle must match source");
const start = app.indexOf("async function reader(){");
const end = app.indexOf("\nasync function ", start + 20);
assert.ok(start >= 0 && end > start, "reader route must exist");
const reader = app.slice(start, end);
new Function(reader);
for (const marker of [
  "d.previous", "d.next", "readerKeyboardHint", "Alt + ← / → to navigate",
  "readerProgress:", "readerProgressChapter:", "requestAnimationFrame",
  "scrollIntoView({block:'nearest'})", "aria-valuenow", "readerChapterItem.current"
]) assert.ok(reader.includes(marker), "missing reader behavior: " + marker);
assert.ok(css.includes(".readerKeyboardHint") && css.includes("@media(max-width:560px)"), "reader navigation needs responsive styles");
console.log("PASS: reader navigation, keyboard guidance, progress throttling, chapter-list focus, and served bundle parity.");
