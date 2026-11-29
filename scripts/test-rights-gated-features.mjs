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
