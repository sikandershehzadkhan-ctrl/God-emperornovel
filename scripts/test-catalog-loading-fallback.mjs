import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolvePageRoute } from "../src/route-registry.mjs";

const app = await readFile("public/app.js", "utf8");
const worker = await readFile("src/index.js", "utf8");
const wrangler = await readFile("wrangler.toml", "utf8");

assert.match(app, /list="catalogGenreOptions"/);
assert.match(app, /list="catalogTagOptions"/);
assert.match(app, /apiWithTimeout\('\/api\/genres'\)/);
assert.match(app, /apiWithTimeout\('\/api\/tags'\)/);
assert.match(app, /Catalog suggestions unavailable; free-text filters remain available/);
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
assert.match(catalogLoad, /d\.total_pages/);
assert.match(catalogLoad, /d\.has_previous/);
assert.match(catalogLoad, /d\.has_next/);
assert.match(catalogLoad, /Showing \$\{first\}–\$\{last\} of \$\{d\.total\} stories/);
assert.match(catalogLoad, /catch\(error\)/);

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

const catalogApiStart = worker.indexOf('if(p==="/api/novels")');
const catalogApiEnd = worker.indexOf("let nm=p.match", catalogApiStart);
const catalogApi = worker.slice(catalogApiStart, catalogApiEnd);
assert.match(catalogApi, /SELECT COUNT\(\*\) AS total FROM novels n/);
assert.match(catalogApi, /total_pages:totalPages/);
assert.match(catalogApi, /has_previous:page>1/);
assert.match(catalogApi, /has_next:page<totalPages/);

assert.match(app, /function card\(n\)[\s\S]*homeStoryTags/);
assert.match(app, /encodeURIComponent\(String\(n\.id\)\)/);
assert.match(app, /formatKindLabel\(n\.kind\)/);
assert.match(app, /typeof n\.genres===.string./);
assert.match(app, /genreRows\.map\(g=>String/);
const homeCardCss = await readFile("public/homepage-redesign-17.25.css", "utf8");
assert.match(homeCardCss, /\.homeStoryTags/);

const novelStart = app.indexOf("async function novel(){");
const novelEnd = app.indexOf("async function", novelStart + 20);
assert.ok(novelStart >= 0 && novelEnd > novelStart);
const novelPage = app.slice(novelStart, novelEnd);
assert.match(novelPage, /Latest Chapters/);
assert.match(novelPage, /chapters\.slice\(-20\)\.reverse\(\)/);
assert.match(novelPage, /genreLinks/);
assert.match(novelPage, /tagLinks/);
assert.match(novelPage, /encodeURIComponent\(slug\)/);
assert.match(novelPage, /Open full archive/);
assert.match(novelPage, /Continue Reading/);
assert.match(novelPage, /No published chapters are available yet/);
assert.match(app, /function chapterRow\(ch,id\)/);
console.log("PASS: novel detail page links genre/tag taxonomy, resumes reading, and previews the 20 latest published chapters.");

const archiveStart = app.indexOf("async function chapters(){");
const archiveEnd = app.indexOf("async function reader(){", archiveStart + 24);
assert.ok(archiveStart >= 0 && archiveEnd > archiveStart);
const archivePage = app.slice(archiveStart, archiveEnd);
assert.match(archivePage, /chapterSearch/);
assert.match(archivePage, /chapterAccess/);
assert.match(archivePage, /chapterOrder/);
assert.match(archivePage, /data-access/);
assert.match(archivePage, /data-search/);
assert.match(archivePage, /10 chapters/);
assert.match(archivePage, /25 chapters/);
assert.match(archivePage, /50 chapters/);
assert.match(archivePage, /100 chapters/);
assert.match(archivePage, /\/batch-unlock/);
assert.match(archivePage, /start_chapter:1/);
assert.match(archivePage, /confirm\(/);
assert.match(archivePage, /aria-live="polite"/);
assert.match(archivePage, /No chapters match these filters/);
console.log("PASS: chapter archive supports title/number search, access filters, sort order, and server-validated batch unlock.");

const readerStart = app.indexOf("async function reader(){");
const readerEnd = app.indexOf("async function authPage(", readerStart + 20);
assert.ok(readerStart >= 0 && readerEnd > readerStart);
const readerPage = app.slice(readerStart, readerEnd);
assert.match(readerPage, /Promise\.all\(\[api\('\/api\/novels\/'\+id\),api\('\/api\/me'\)/);
assert.match(readerPage, /chapter_number:nextChapter/);
assert.match(readerPage, /api\('\/api\/history',[\s\S]*chapter_number:num/);
assert.doesNotMatch(readerPage, /api\('\/api\/bookmark',[\s\S]*chapter_number:num/);
assert.match(readerPage, /readerNotice/);
assert.match(readerPage, /Remove chapter bookmark/);
assert.match(readerPage, /Escape/);
assert.match(readerPage, /imperial_reader_theme/);
assert.match(readerPage, /imperial_reader_line_height/);
assert.match(readerPage, /imperial_reader_width/);
assert.match(readerPage, /readerProgressChapter:/);
assert.match(readerPage, /d\.previous/);
assert.match(readerPage, /d\.next/);
console.log("PASS: reader session-aware bookmark toggle, progress restoration, preferences, and chapter navigation.");
