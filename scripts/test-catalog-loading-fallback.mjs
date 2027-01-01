import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolvePageRoute } from "../src/route-registry.mjs";

const app = await readFile("public/app.js", "utf8");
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
assert.match(app, /const searchInput=form\.elements\.q;let searchTimer=null;searchInput\.addEventListener\('input'/, "Catalogue search should react to typed input.");
assert.match(app, /searchTimer=setTimeout\(\(\)=>\{vals\.q=String\(searchInput\.value\|\|'\'\)\.trim\(\);/, "Catalogue search should debounce requests.");
assert.match(app, /history\.replaceState\(null,'','\/catalog'/, "Live search should keep the URL in sync without a page reload.");
assert.match(app, /next\.set\(key,value\);history\.replaceState[\s\S]*?load\(1\)/, "A changed search should reset to the first result page.");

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
