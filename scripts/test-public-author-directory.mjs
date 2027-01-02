import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const served = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/style-17.24.0.css", "utf8");
assert.equal(app, served, "editable and served application bundles must match");
const start = app.indexOf("async function authorsDirectory()");
const end = app.indexOf("\nasync function ", start + 20);
assert.ok(start >= 0 && end > start, "public author directory must exist");
const directory = app.slice(start, end);
new Function(directory);
for (const value of ["Most published stories", "Most readership", "Highest average rating", "Recently updated", "Name, A to Z"]) {
  assert.ok(directory.includes(value), "missing author sort option: " + value);
}
assert.ok(directory.includes("authors.sort((a,b)=>"), "author sorting must be applied to returned records");
assert.ok(directory.includes("mode==='views'"));
assert.ok(directory.includes("mode==='rating'"));
assert.ok(directory.includes("mode==='recent'"));
assert.ok(directory.includes("mode==='name'"));
assert.ok(directory.includes('maxlength="120"'));
assert.ok(directory.includes("query.length>=2?query:''"), "search should wait for two characters");
assert.ok(directory.includes("sort.addEventListener('change'"), "changing sort should update the directory");
assert.ok(css.includes(".authorDirectoryTools"));
assert.ok(css.includes("@media(max-width:620px)"));
console.log("PASS: public author directory supports five sort modes, bounded live search, mobile layout, and synchronized served assets.");
