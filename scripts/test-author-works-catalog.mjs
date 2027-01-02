import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const served = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/style-17.24.0.css", "utf8");
assert.equal(app, served, "editable and served JavaScript must match");
const start = app.indexOf("async function authorPublic()");
const end = app.indexOf("\nasync function authorsDirectory()", start);
assert.ok(start >= 0 && end > start, "author profile must exist");
const profile = app.slice(start, end);
new Function(profile);
for (const field of ["name=\"q\"", "name=\"status\"", "name=\"kind\"", "name=\"sort\""]) {
  assert.ok(profile.includes(field), "missing author works filter: " + field);
}
for (const sort of ["updated", "views", "rating", "chapters", "newest", "trending"]) {
  assert.ok(profile.includes("'" + sort + "'") || profile.includes('"' + sort + '"'), "missing API sort: " + sort);
}
assert.ok(profile.includes("author:slug"), "catalogue request must remain scoped to this author");
assert.ok(profile.includes("new FormData(event.currentTarget)"), "filter form must read submitted values");
assert.ok(profile.includes("params.set('q',search)") || profile.includes("q:search"), "pagination must preserve search state");
assert.ok(css.includes(".authorWorksFilters"), "author works filters need styling");
assert.ok(css.includes("@media(max-width:480px)"), "author works filters need a narrow mobile layout");
console.log("PASS: author works catalogue filters, sorting, state-preserving pagination, responsive styling, and bundle parity.");
