import { validateReadingHistoryInput } from "../src/reading-history-policy.mjs";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { resolvePageRoute, STATIC_SITEMAP_PATHS } from "../src/route-registry.mjs";

const disabledPath = "/omniportal";
assert.equal(resolvePageRoute(disabledPath), null, "disabled OmniPortal must not resolve to a Worker page shell");
assert.ok(!STATIC_SITEMAP_PATHS.includes(disabledPath), "disabled OmniPortal must not enter the public sitemap");
const assets = { async fetch() { return new Response("<!doctype html><html><head></head><body>Not found</body></html>", { status: 200, headers: { "content-type": "text/html" } }); } };
const page = await worker.fetch(new Request("https://imperial.example/omniportal"), { ASSETS: assets, APP_VERSION: "17.24.0" });
assert.equal(page.status, 404, "disabled OmniPortal page must return HTTP 404");
assert.match(await page.text(), /noindex,nofollow/, "disabled page response must be noindex");
for (const path of ["/api/omni/status", "/api/omni/search?q=story", "/api/omni/resolve?url=https%3A%2F%2Fexample.com", "/api/omni/import", "/api/omni/jobs", "/api/omni/smart-unlock"]) {
  const response = await worker.fetch(new Request("https://imperial.example" + path, { method: path.endsWith("/import") ? "POST" : "GET" }), {});
  assert.equal(response.status, 404, "globally disabled OmniPortal API must return 404: " + path);
  assert.match((await response.json()).error, /disabled pending rights approval/i);
}
const client = (await import("node:fs")).readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
assert.ok(!client.includes('href="/omniportal"'), "client navigation and feature cards must not link to disabled OmniPortal");
assert.ok(!client.includes("p==='/omniportal'"), "client boot must not dispatch disabled OmniPortal");
console.log("PASS: OmniPortal is disabled at route, navigation, sitemap and API boundaries pending rights approval.");


for (const input of [
  null,
  {},
  [],
  { novel_id: 0, chapter_number: 1 },
  { novel_id: -1, chapter_number: 1 },
  { novel_id: 1.5, chapter_number: 1 },
  { novel_id: "1x", chapter_number: 1 },
  { novel_id: 1, chapter_number: 0 },
  { novel_id: 1, chapter_number: -1 },
  { novel_id: 1, chapter_number: 1.5 },
  { novel_id: 1, chapter_number: "2x" },
  { novel_id: true, chapter_number: 1 },
  { novel_id: 1, chapter_number: false },
  { novel_id: Number.MAX_SAFE_INTEGER + 1, chapter_number: 1 },
]) assert.equal(validateReadingHistoryInput(input).ok, false, JSON.stringify(input));

assert.deepEqual(validateReadingHistoryInput({ novel_id: 7, chapter_number: 3 }), {
  ok: true, novelId: 7, chapterNumber: 3
});
assert.deepEqual(validateReadingHistoryInput({ novel_id: "7", chapter_number: "3" }), {
  ok: true, novelId: 7, chapterNumber: 3
});
console.log("PASS: reading history accepts only positive safe-integer novel and chapter identifiers.");
