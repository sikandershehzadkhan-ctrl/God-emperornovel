import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { normalizeCatalogFilter, normalizeCatalogMinRating, normalizeCatalogPagination } from "../src/catalog-query-policy.mjs";

assert.equal(normalizeCatalogFilter("  fantasy  "), "fantasy");
assert.equal(normalizeCatalogFilter("x".repeat(130), 120).length, 120);
assert.equal(normalizeCatalogFilter(null), "");
assert.equal(normalizeCatalogFilter("  "), "");
assert.equal(normalizeCatalogFilter("x".repeat(100), 0).length, 80);

assert.equal(normalizeCatalogMinRating("8"), 8);
assert.equal(normalizeCatalogMinRating(10), 10);
assert.equal(normalizeCatalogMinRating(99), 10);
assert.equal(normalizeCatalogMinRating(-3), 0);
assert.equal(normalizeCatalogMinRating("not-a-number"), 0);

assert.deepEqual(normalizeCatalogPagination("1", "24", 0), {
  page: 1, limit: 24, total: 0, total_pages: 0,
  has_previous: false, has_next: false, offset: 0
});
assert.deepEqual(normalizeCatalogPagination("1", "24", 51), {
  page: 1, limit: 24, total: 51, total_pages: 3,
  has_previous: false, has_next: true, offset: 0
});
assert.deepEqual(normalizeCatalogPagination("2", "24", 51), {
  page: 2, limit: 24, total: 51, total_pages: 3,
  has_previous: true, has_next: true, offset: 24
});
assert.deepEqual(normalizeCatalogPagination("3", "24", 51), {
  page: 3, limit: 24, total: 51, total_pages: 3,
  has_previous: true, has_next: false, offset: 48
});
assert.equal(normalizeCatalogPagination("999", "24", 51).page, 3);
assert.equal(normalizeCatalogPagination("bad", "bad", 51).page, 1);
assert.equal(normalizeCatalogPagination("1", "500", 51).limit, 50);
assert.equal(normalizeCatalogPagination(null, null, 51).limit, 24);
assert.equal(normalizeCatalogPagination("1", "0", 51).limit, 1);

const worker = await readFile("src/index.js", "utf8");
const browser = await readFile("public/app.js", "utf8");
const served = await readFile("public/app-17.24.0.js", "utf8");
assert.equal(browser, served, "The served versioned browser bundle must match the editable source.");
assert.match(browser, /Showing \$\{first\}–\$\{last\} of \$\{total\} stories/);
assert.match(browser, /d\.has_previous/);
assert.match(browser, /d\.has_next/);
assert.match(browser, /setAttribute\('aria-label','Catalog pagination'\)/);
assert.match(browser, /type="search" name="q" aria-label="Search titles, authors, and tropes"/, "Catalog search must expose a programmatic accessible name.");
assert.match(browser, /name="author" aria-label="Filter by author name"/, "Catalog author filter must expose an explicit accessible name.");
assert.ok(browser.includes("async function authorsDirectory()"), "A public author directory must be available as a first-class discovery page.");
assert.ok(browser.includes("api('/api/public-authors'+(query?'?q='+encodeURIComponent(query):''))"), "The author directory must use live public-author data and pass search terms to the API.");
assert.ok(browser.includes('href="/author/${encodeURIComponent(name)}"'), "Author directory entries must link to encoded public author profiles.");
assert.ok(browser.includes("else if(p==='/authors')await authorsDirectory();"), "The public author directory route must be wired into application boot.");
assert.ok(browser.includes("'/api/public-authors?q='+encodeURIComponent(slug)"), "Public author profiles must resolve aggregate data from the public-author API.");
assert.ok(browser.includes("Showing up to ${rows.length} of ${novelCount} published works."), "Author profiles must distinguish the visible story sample from the total published story count.");
assert.ok(browser.includes("href=\"/authors\""), "Author discovery must provide a route back to the directory.");
assert.ok(browser.includes("href=\"/authors\">Browse Authors</a>"), "The catalogue must link readers to the public author directory.");
assert.match(browser, /aria-autocomplete="list" aria-controls="catalogAuthorOptions" list="catalogAuthorOptions"/, "Author filter must expose its accessible suggestion list.");
assert.match(browser, /const authorInput=form\.elements\.author,authorList=\$\('#catalogAuthorOptions'\)/, "Author suggestions must attach to the catalogue author field.");
assert.match(browser, /'\/api\/public-authors\?q='\+encodeURIComponent\(query\)/, "Author suggestions must use the public-author API rather than invented client-side names.");
assert.match(browser, /authors\.filter\(x=>x&&typeof x\.author==='string'&&x\.author\.trim\(\)\)\.slice\(0,20\)/, "Author suggestions must discard malformed names and remain bounded.");
assert.match(browser, /if\(requestId!==authorSuggestRequest\)return/, "Stale author suggestion responses must not replace newer suggestions.");
assert.match(browser, /\},250\)\}\);const formatsPromise=/, "Author suggestions must debounce requests while the user types.");
assert.match(browser, /<select name="genre" aria-label="Filter by genre"><option value="">All genres<\/option><\/select>/, "Genre filters must use the live taxonomy rather than requiring users to know slugs.");
assert.match(browser, /<select name="tag" aria-label="Filter by tag"><option value="">All tags<\/option><\/select>/, "Tag filters must use the live taxonomy rather than requiring users to know slugs.");
assert.match(browser, /\['genre','\/api\/genres','All genres'\],\['tag','\/api\/tags','All tags'\]/, "Genre and tag options must load from the D1-backed taxonomy APIs.");
assert.match(browser, /selectedLabel=\(k===\'genre\'\|\|k===\'tag\'\)\?form\.elements\[k\]\?\.selectedOptions\?\.\[0\]\?\.textContent:\'\'/, "Active genre and tag chips must use the human-readable taxonomy label.");
assert.match(browser, /taxonomyPromise\.then\(renderFilterChips\)/, "Initial active filter chips must refresh after taxonomy labels load.");
assert.match(browser, /options\.map\(x=>'<option value="/, "Taxonomy labels and slugs must be rendered as selectable options.");
assert.match(browser, /await Promise\.all\(\[formatsPromise,taxonomyPromise,load\(/, "The catalog must finish loading its filter taxonomy before it is considered ready.");
for (const [name, label] of [
  ["sort", "Sort catalog results"],
  ["status", "Filter by publication status"],
  ["kind", "Filter by work format"],
  ["min_rating", "Filter by minimum rating"],
  ["genre", "Filter by genre"],
  ["tag", "Filter by tag"],
  ["language", "Filter by language"]
]) {
  assert.match(browser, new RegExp(name + '[^>]*aria-label="' + label + '"'), name + " catalog filter must expose a programmatic accessible name.");
}
assert.ok(browser.includes('aria-label="View ${esc(n.title)} by ${esc(n.author||"Unknown author")}"'), "Catalog story links must have concise, descriptive accessible names.");
assert.match(worker, /if\\(p==="\\/api\\/public-authors"\\) \\{\\s*const q=normalizeCatalogFilter\\(url\\.searchParams\\.get\\("q"\\),120\\)\\.toLowerCase\\(\\)/, "Public author search must cap user-controlled query input before SQL matching.");
const start = worker.indexOf('if(p==="/api/novels"){');
const end = worker.indexOf("let nm=p.match", start);
assert.ok(start >= 0 && end > start, "Catalog API handler must exist");
const handler = worker.slice(start, end);
assert.match(handler, /searchTerm=readFilter\("q",120\),term=searchTerm\.toLowerCase\(\)/, "Catalogue API must define the bounded raw and normalized search terms before returning filter metadata.");
assert.match(handler, /readFilter=\(name,max=80\)=>normalizeCatalogFilter\(q\.get\(name\),max\)/, "All free-text catalogue filters must use the tested bounded query normalizer.");
assert.match(handler, /genre=readFilter\("genre"\),tag=readFilter\("tag"\),status=readFilter\("status"\),kind=readFilter\("kind"\),language=readFilter\("language"\),author=readFilter\("author"\)/, "Every catalogue filter must use the bounded query reader.");
assert.match(handler, /sort=readFilter\("sort",24\)\|\|"updated"/, "Catalogue sort input must be bounded before selecting an order.");
assert.match(handler, /filters:\{q:searchTerm,/, "Catalogue filter metadata must use the locally defined search term.");
assert.match(handler, /normalizeCatalogMinRating\(q\.get\("min_rating"\)\)/);
assert.match(handler, /SELECT COUNT\(\*\) AS total"\+where/);
assert.match(handler, /normalizeCatalogPagination\(q\.get\("page"\),q\.get\("limit"\),total\)/);
assert.match(handler, /total_pages,has_previous,has_next/);
assert.match(handler, /\+where\+.*GROUP BY n\.id ORDER BY/s);
console.log("PASS: catalog rating thresholds use the full 1–10 scale and pagination reports exact filtered totals and valid page bounds.");
