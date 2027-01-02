import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolvePageRoute } from "../src/route-registry.mjs";

const app = await readFile("public/app.js", "utf8");
const styles = await readFile("public/style.css", "utf8");
const worker = await readFile("src/index.js", "utf8");
const wrangler = await readFile("wrangler.toml", "utf8");

assert.match(app, /async function apiWithTimeout\(path,opt=\{\},timeoutMs=12000\)/);
assert.match(app, /new AbortController\(\)/);
assert.match(app, /clearTimeout\(timer\)/);

const homeStart = app.indexOf("async function home(){");
const catalogStart = app.indexOf("async function catalog(){");
assert.ok(homeStart >= 0 && catalogStart > homeStart);
const home = app.slice(homeStart, catalogStart);
assert.match(home, /apiWithTimeout\('/);
assert.match(home, /catch\(error\)/);
assert.match(home, /Story shelves could not be loaded/);

const loadStart = app.indexOf("async function load(page=1){", catalogStart);
const loadEnd = app.indexOf("form.onsubmit=", loadStart);
assert.ok(loadStart >= 0 && loadEnd > loadStart);
const catalogLoad = app.slice(loadStart, loadEnd);
assert.match(catalogLoad, /apiWithTimeout\('/);
assert.match(catalogLoad, /skeletonCard/);
assert.match(catalogLoad, /catalogRetry/);
assert.match(catalogLoad, /catch\(error\)/);
assert.match(catalogLoad, /let latestCatalogRequest=0/);
assert.ok(catalogLoad.includes("const requestId=++latestCatalogRequest"));
assert.equal((catalogLoad.match(/requestId!==latestCatalogRequest/g)||[]).length, 2, "Stale catalogue successes and failures must both be ignored.");
assert.ok(app.includes("const searchInput=form.elements.q;let searchTimer=null;"), "Catalogue search should react to typed input.");
assert.ok(app.includes("searchTimer=setTimeout(syncCatalogState,350)"), "Catalogue search should debounce requests.");
assert.ok(app.includes("history.replaceState(null,'','/catalog'"), "Live search should keep the URL in sync without a page reload.");
assert.ok(app.includes("renderFilterChips();const rail=$('.catalogSortRail');if(rail)rail.outerHTML=catalogSortRail(vals);load(1)};searchInput.addEventListener"), "A changed search should refresh filter UI and reset to the first result page.");
assert.ok(app.includes("form.querySelectorAll('select').forEach(select=>select.addEventListener('change',syncCatalogState));"), "Catalogue filters should apply immediately when a select changes.");
assert.ok(app.includes("renderFilterChips();const rail=$('.catalogSortRail');if(rail)rail.outerHTML=catalogSortRail(vals);load(1)"), "Immediate filters should refresh active chips, sort state, and first-page results.");
assert.ok(app.includes("for(const key of ['q','author','language'])vals[key]=String(form.elements[key]?.value||'').trim();"), "Immediate filters should preserve text filters already entered by the reader.");
assert.match(styles, /\.catalogPageNumber,\.catalogPageArrow,\.catalogPageGap\{/);
assert.match(styles, /\.catalogPageNumber\.is-current\{/);
assert.match(styles, /@media\(max-width:520px\)\{/);
assert.match(styles, /\.activeFiltersLabel\{flex:0 0 100%/);
assert.match(styles, /\.catalogPageNumber,\.catalogPageArrow\{min-width:38px;min-height:40px/);

assert.match(app, /else if\(p==='\/discover'\|\|p==='\/catalog'\)await catalog\(\)/);
assert.match(app, /x==='\/catalog'&&path==='\/discover'/);
assert.equal(resolvePageRoute("/discover")?.shell, "catalog.html");
assert.ok(wrangler.includes('"/catalog", "/discover", "/formats"'), "Wrangler routes /discover through the Worker");
const catalogTemplate = await readFile("public/catalog.html", "utf8");
assert.match(catalogTemplate, /<title>Catalog \| Imperial Novel<\/title>/);
const fetchDispatch = worker.slice(worker.indexOf("export default"));
assert.match(fetchDispatch, /else if\(!p\.includes\("\."\)\)r=await html\(req,env\)/, "Extensionless public routes, including /discover, must reach the HTML router");
assert.equal(resolvePageRoute("/discover")?.shell, "catalog.html", "The runtime route registry must map direct Discover to the catalog shell");

console.log("PASS: homepage/catalog API requests time out safely, render retry states, and /discover resolves to the catalog.");
