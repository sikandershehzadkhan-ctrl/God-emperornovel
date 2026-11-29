import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const registry = JSON.parse(fs.readFileSync("docs/architecture/IMPERIAL-ROOT-OWNERSHIP-REGISTRY-01N.json", "utf8"));
const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\\0").filter(Boolean);
const directoryOwners = new Map(registry.rootDirectories.map(entry => [entry.path, entry]));
const fileRules = registry.rootFileRules.map(rule => ({ ...rule, regex: new RegExp(rule.pattern) }));
const failures = [];
const seenRootFileRule = new Map();

assert.equal(registry.schemaVersion, 1, "unsupported root ownership registry schema");
assert.equal(registry.rules.exactlyOneOwnerPerTrackedPath, true);
assert.equal(registry.rules.unregisteredTrackedPaths, "fail");
assert.ok(directoryOwners.size > 0, "root directory owners are missing");
assert.equal(directoryOwners.size, registry.rootDirectories.length, "duplicate root directory ownership entries");

for (const entry of registry.rootDirectories) {
  assert.ok(entry.owner && entry.purpose && entry.changePolicy, "incomplete ownership metadata: " + entry.path);
  assert.ok(Array.isArray(entry.allowedContents) && entry.allowedContents.length, "allowed contents missing: " + entry.path);
  assert.ok(Array.isArray(entry.mayDependOn), "dependency policy missing: " + entry.path);
}
for (const rule of fileRules) {
  assert.ok(rule.owner && rule.purpose, "incomplete root file rule: " + rule.pattern);
}

for (const file of tracked) {
  const slash = file.indexOf("/");
  const root = slash < 0 ? file : file.slice(0, slash);
  if (slash >= 0) {
    if (!directoryOwners.has(root)) failures.push("unregistered root directory: " + root + " (from " + file + ")");
    continue;
  }
  const matches = fileRules.filter(rule => rule.regex.test(file));
  if (matches.length !== 1) {
    failures.push((matches.length ? "overlapping root file rules" : "unregistered root file") + ": " + file +
      " (matched " + matches.length + " rules)");
    continue;
  }
  const rule = matches[0];
  seenRootFileRule.set(rule.pattern, (seenRootFileRule.get(rule.pattern) || 0) + 1);
}

for (const entry of registry.rootDirectories) {
  if (!tracked.some(file => file === entry.path || file.startsWith(entry.path + "/"))) {
    failures.push("registered root directory has no tracked content: " + entry.path);
  }
}
if (failures.length) {
  console.error("[root-ownership] FAIL");
  for (const failure of failures) console.error(" - " + failure);
  process.exit(1);
}
console.log("[root-ownership] PASS: " + tracked.length + " tracked paths; " +
  registry.rootDirectories.length + " owned root directories; " +
  [...seenRootFileRule.values()].reduce((sum, count) => sum + count, 0) +
  " root files assigned exactly one owner.");
