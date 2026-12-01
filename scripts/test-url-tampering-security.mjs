import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
const registry = JSON.parse(readFileSync(new URL("../docs/architecture/API-AUTHORIZATION-REGISTRY-01N.json", import.meta.url), "utf8"));

function route(path, method) {
  const pathLiterals = ['"' + path + '"', "'" + path + "'"];
  const methodLiterals = method ? ['&&m==="' + method + '"', "&&m==='" + method + "'"] : [""];
  const markers = pathLiterals.flatMap(pathLiteral =>
    methodLiterals.map(methodLiteral => "if(p===" + pathLiteral + methodLiteral)
  );
  const starts = markers.map(marker => worker.indexOf(marker)).filter(index => index >= 0);
  const start = starts.length ? Math.min(...starts) : -1;
  assert.ok(start >= 0, "route missing: " + (method || "ANY") + " " + path);
  const next = worker.indexOf("\n if(p===", start + marker.length);
  return worker.slice(start, next < 0 ? start + 6000 : next);
}

// URL/ID tampering must never let a caller choose the identity used for private rows.
for (const path of ["/api/profile", "/api/library", "/api/history", "/api/follows",
  "/api/bookmarks", "/api/notifications", "/api/tickets/ledger", "/api/requests"]) {
  for (const method of registry.policies.userOwned.routes.find(x => x.path === path).methods) {
    const code = route(path, method);
    assert.ok(code.includes("need(u)"), "session guard missing: " + method + " " + path);
    assert.ok(code.includes("u.id"), "session identity missing: " + method + " " + path);
    // Strip SQL/string literals before inspecting request-body property access,
    // so a SQL alias such as `bookmarks b` is not mistaken for the body object.
    const executable = code.replace(/`[^`]*`|"[^"]*"|'[^']*'/gs, "");
    const bodyBinding = executable.match(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*await\s+body\(req\)/);
    if (bodyBinding) {
      const bodyVariable = bodyBinding[1];
      assert.ok(!new RegExp("\\b" + bodyVariable + "\\.user_id\\b").test(executable),
        "client-supplied user_id must not select or mutate private rows: " + method + " " + path);
    }
  }
}

// These account reads must be scoped in SQL, not filtered after returning other users' rows.
for (const [path, method, predicate] of [
  ["/api/profile", "GET", "WHERE user_id=?"],
  ["/api/library", "GET", "WHERE l.user_id=?"],
  ["/api/history", "GET", "WHERE h.user_id=?"],
  ["/api/follows", "GET", "WHERE f.user_id=?"],
  ["/api/bookmarks", "GET", "WHERE b.user_id=?"],
  ["/api/notifications", "GET", "WHERE user_id=?"],
  ["/api/tickets/ledger", "GET", "WHERE user_id=?"],
  ["/api/requests", "GET", "WHERE user_id=?"]
]) {
  const code = route(path, method);
  assert.ok(code.includes(predicate) && /[.]bind[(]u[.]id(?:,|[)])/.test(code),
    "private account query must bind its SQL owner predicate to the authenticated session: " + path);
}

// Object identifiers in author APIs are untrusted. The fetched object's owner must be checked.
for (const [path, marker] of [
  ["/api/author/ai/projects", "owner_user_id"],
  ["/api/author/chapters", "owner_user_id"]
]) {
  const code = route(path, "GET");
  assert.ok(code.includes("author(u)") && code.includes(marker) && code.includes("u.id"),
    "author object lookup must check role and ownership: " + path);
}
const project = worker.slice(worker.indexOf("let aip=p.match("), worker.indexOf("let aip=p.match(") + 5000);
assert.ok(project.includes("owner_user_id") && project.includes("u.id") &&
  (project.includes("!==Number(u.id)") || project.includes("owner_user_id=?")),
  "changing an author project ID must not bypass its owner check");

// Every exact admin route is server-guarded, independent of the admin page's client-side checks.
for (const path of registry.policies.adminOnly.exactPaths) {
  const methods = registry.exactInventory.find(x => x.path === path)?.methods || [];
  for (const method of methods) {
    const code = route(path, method);
    assert.ok(code.includes("admin(u)") || (path === "/api/admin/taxonomy" &&
      method === "POST" && code.includes("adminTaxonomy(req,env")),
      "admin API must enforce server-side role authorization: " + method + " " + path);
  }
}

console.log("PASS: URL/ID-tampering regression checks cover session-owned account reads, author object ownership, and server-side admin API guards.");
