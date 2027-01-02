import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("public/app.js", "utf8");
const served = await readFile("public/app-17.24.0.js", "utf8");
const css = await readFile("public/style-17.24.0.css", "utf8");
assert.equal(app, served, "editable and served application bundles must match");
const start = app.indexOf("async function authorsDirectory()");
const end = app.indexOf("\\nasync function ", start + 20);
assert.ok(start >= 0 && end > start, "public author directory must exist");
const directory = app.slice(start, end);
new Function(directory);
for (const value of ["Most published stories", "Most readership", "Highest average rating", "Recently updated", "Name, A to Z"]) {
  assert.ok(directory.includes(value), "missing author sort option: " + value);
}
assert.match(directory, /authors\\.sort\\(\\(a,b\\)=>/);
assert.match(directory, /mode==='views'/);
assert.match(directory, /mode==='rating'/);
assert.match(directory, /mode==='recent'/);
assert.match(directory, /mode==='name'/);
assert.match(directory, /maxlength="120"/);
assert.match(directory, /query\\.length>=2\\?query:''/);
assert.match(directory, /sort\\.addEventListener\\('change'/);
assert.ok(css.includes(".authorDirectoryTools"));
assert.ok(css.includes("@media(max-width:620px)"));
console.log("PASS: public author directory supports five sort modes, bounded live search, mobile layout, and synchronized served assets.");
