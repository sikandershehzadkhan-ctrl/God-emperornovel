import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
const servedBundle = await readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8");
const stylesheet = await readFile(new URL("../public/style-17.24.0.css", import.meta.url), "utf8");
assert.equal(servedBundle, app, "served browser bundle must match the editable source");
assert.match(stylesheet, /\.catalogSynopsis\{[^}]*-webkit-line-clamp:3/s, "synopsis preview must be clamped to three lines");
const start = app.indexOf("function catalogCard(n){");
assert.ok(start >= 0, "catalog card renderer must exist");
const end = app.indexOf("\n", start);
assert.ok(end > start, "catalog card renderer must remain a single function declaration line");
const source = app.slice(start, end);
const freshnessStart = app.indexOf("function catalogUpdatedLabel(value,now=Date.now()){");
const freshnessEnd = app.indexOf("\\n", freshnessStart);
assert.ok(freshnessStart >= 0 && freshnessEnd > freshnessStart, "catalogue freshness formatter must exist");
const freshnessSource = app.slice(freshnessStart, freshnessEnd);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const render = new Function(
  "esc", "img", "ratingText", "formatKindLabel",
  freshnessSource + "\\n" + source + "; return catalogCard;"
)(esc, () => "/cover.webp", () => "Not rated", () => "Original novel");

const descriptionCard = render({
  id: 1, title: "A Test Story", author: "Writer",
  description: "A\n  public   synopsis with <script>alert(1)</script> & a promise.",
  genres: [], tags: []
});
assert.match(descriptionCard, /class="catalogSynopsis"/, "public API description must appear as a synopsis preview");
assert.match(descriptionCard, /A public synopsis with &lt;script&gt;alert\(1\)&lt;\/script&gt; &amp; a promise\./, "synopsis whitespace must normalize and HTML must be escaped");

const longCard = render({
  id: 2, title: "Long Story", author: "Writer",
  description: "x".repeat(240), genres: [], tags: []
});
const preview = longCard.match(/<p class="catalogSynopsis">([\s\S]*?)<\/p>/)?.[1] || "";
assert.equal(preview.length, 178, "long synopsis should be capped at 177 characters plus one ellipsis");
assert.ok(preview.endsWith("…"), "truncated synopsis should end with an ellipsis");

const emptyCard = render({ id: 3, title: "No Summary", author: "Writer", genres: [], tags: [] });
assert.doesNotMatch(emptyCard, /catalogSynopsis/, "cards without descriptive text should not render an empty synopsis block");

console.log("PASS: Discover cards render the public description safely, normalize whitespace, truncate long text, and omit empty previews.");
