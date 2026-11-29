import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");

const dynamicAdminRoutes = [
  ["let au=p.match(", "/api/admin/users/42", "PATCH"],
  ["let apn=p.match(", "/api/admin/publishing/novels/42", "PATCH"],
  ["let ach=p.match(", "/api/admin/publishing/chapters/42", "GET/PATCH"],
  ["let acm=p.match(", "/api/admin/publishing/chapters/42", "PATCH"],
  ["let ad=p.match(", "/api/admin/donations/42", "PATCH"],
  ["let ar=p.match(", "/api/admin/reports/42", "PATCH"],
  ["let car=p.match(", "/api/admin/connector-authorization-requests/42", "PATCH"],
  ["authorApplicationReviewId=p.startsWith(", "/api/admin/author-applications/42", "PATCH"],
  ['if(p.startsWith("/api/admin/requests/")', "/api/admin/requests/42", "PATCH"]
];

for (const [marker, sample, method] of dynamicAdminRoutes) {
  const start = source.indexOf(marker);
  assert.ok(start >= 0, "dynamic admin handler missing: " + sample);
  const snippet = source.slice(start, start + 1800);
  assert.ok(snippet.includes("admin(u)"),
    "dynamic object route must check the authenticated administrator role before acting: " + method + " " + sample);
}

// Admin authority must come from the server-loaded session role, never request input.
const helper = source.slice(source.indexOf("const admin=u=>"), source.indexOf("const author=u=>"));
assert.ok(helper.includes('u?.role==="admin"'), "admin guard must inspect the authenticated user role");
assert.ok(!helper.includes("req") && !helper.includes("body") && !helper.includes("headers"),
  "admin guard must not derive privilege from client-controlled request data");

console.log("PASS: dynamic admin object routes enforce the session-derived administrator role.");
