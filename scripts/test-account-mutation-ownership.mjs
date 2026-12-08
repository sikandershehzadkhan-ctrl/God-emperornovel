import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");

function route(path, method) {
  const marker = 'if(p==="' + path + '"' + (method ? '&&m==="' + method + '"' : "");
  const start = worker.indexOf(marker);
  assert.ok(start >= 0, "route missing: " + (method || "ANY") + " " + path);
  const next = worker.indexOf("\n if(p===", start + marker.length);
  return worker.slice(start, next < 0 ? start + 6500 : next);
}

// A request body may choose the target resource, but never the account identity.
const mutations = [
  "/api/bookmark",
  "/api/history",
  "/api/library",
  "/api/follow",
  "/api/notifications/read",
  "/api/report",
  "/api/donations",
  "/api/requests",
  "/api/vote-novels",
  "/api/novel-reactions",
  "/api/comments",
  "/api/comments/like",
  "/api/comments/report",
  "/api/rating"
];

for (const path of mutations) {
  const code = route(path, "POST");
  assert.ok(code.includes("need(u)"), "account mutation must require an authenticated session: " + path);
  assert.ok(code.includes("u.id"), "account mutation must derive owner identity from the session: " + path);
  assert.ok(!/\b(?:b|body)\.user_id\b/.test(code),
    "client-supplied user_id must never control account ownership: " + path);
}

// User-specific recommendations must scope both personalized rows and fallback exclusions.
const recommendations = route("/api/recommendations", "GET");
assert.ok(recommendations.includes("need(u)") && recommendations.includes("r.user_id=?") &&
  recommendations.includes(".bind(u.id,u.id,u.id)"),
  "recommendations must require a session and scope personalized rows to that session");
assert.ok(recommendations.includes("follows WHERE user_id=?") && recommendations.includes("history WHERE user_id=?") &&
  recommendations.includes(".bind(u.id,u.id)"),
  "recommendation fallback must exclude only the authenticated user's follows");

console.log("PASS: account mutation routes derive ownership from the authenticated session; personalized recommendations are user-scoped.");
