import assert from "node:assert/strict";
import fs from "node:fs";

const workflow = fs.readFileSync(".github/workflows/deploy.yml", "utf8");
assert.match(workflow, /jobs:\s*\n\s+deploy:\s*\n(?:[^\n]*\n)*?\s+timeout-minutes:\s*(?:2[5-9]|[3-9]\d|\d{3,})\b/, "Production deploy must have at least 25 minutes to avoid timing out after remote D1 mutation.");
assert.ok(workflow.includes("workflow_dispatch:"), "Production deploy must remain manual.");
assert.ok(workflow.includes("confirm_production_deploy"), "Production deploy must require an explicit confirmation input.");
assert.ok(workflow.includes("inputs.confirm_production_deploy == 'true'"), "Production job must be gated by the explicit true confirmation.");
assert.ok(!/^\s*push:/m.test(workflow) && !/^\s*pull_request:/m.test(workflow), "Pushes and pull requests must never auto-deploy production.");
assert.ok(workflow.includes("npx --yes wrangler@4 deploy --dry-run"), "Production bundle must be validated before deployment.");
assert.ok(workflow.includes("Verify catalog and author-application D1 migrations after deployment"), "Production deployment must verify additive catalog and creator migrations.");
assert.ok(workflow.includes("Apply and verify additive D1 migrations before Worker deployment"), "Production D1 migrations must run before publishing the Worker.");
for (const migration of ["migrations/0009_catalog_filter_indexes.sql", "migrations/0010_catalog_sort_indexes.sql", "migrations/0011_author_applications.sql"]) {
  assert.ok(workflow.includes("--file=" + migration), "Pre-deploy migration step must apply " + migration);
}
assert.ok(workflow.indexOf("Validate Cloudflare bundle without deploying") < workflow.indexOf("Apply and verify additive D1 migrations before Worker deployment"), "Validate the Worker bundle before mutating production D1.");
assert.ok(workflow.indexOf("Apply and verify additive D1 migrations before Worker deployment") < workflow.indexOf("Deploy Worker and static assets"), "D1 schema must be ready before the Worker is deployed.");
assert.ok(workflow.includes("author_applications exists with an incomplete or unrecognized schema"), "Partial author application schemas must fail closed.");

for (const index of [
  "idx_novel_genres_genre_novel",
  "idx_novel_tags_tag_novel",
  "idx_unlocks_chapter_time",
  "idx_novels_published_views",
  "idx_novels_published_rating",
  "idx_novels_published_created",
  "idx_author_applications_one_pending",
]) assert.ok(workflow.includes(index), "Post-deploy D1 verification must include " + index);
assert.ok(workflow.includes('"$base/discover?verify=$stamp"'), "Post-deploy checks must exercise the direct Discover route.");
assert.ok(workflow.includes('"$base/author?verify=$stamp"'), "Post-deploy checks must exercise Author Studio.");
assert.ok(workflow.includes('"$base/admin?verify=$stamp"'), "Post-deploy checks must exercise the admin shell.");
assert.ok(workflow.includes('"$base/api/author/applications/me?verify=$stamp-$attempt"') && workflow.includes("for attempt in 1 2 3 4 5"), "Creator application API verification must retry transient edge failures before failing the release.");
assert.ok(workflow.includes('echo "Unauthenticated author-application guard check: HTTP $auth_status (attempt $attempt/5)."') && workflow.includes('!= "401"'), "Creator application API must still fail closed unless the unauthenticated response is exactly HTTP 401.");

assert.ok(workflow.includes("Verify rights-gated OmniPortal shutdown after deployment"), "Production deploy must verify the disabled OmniPortal boundary after release.");
assert.ok(workflow.includes('"$base/omniportal?verify=$stamp"') && workflow.includes('!= "404"'), "The disabled OmniPortal page must return HTTP 404 after deployment.");
assert.ok(workflow.includes("noindex[[:space:]]*,[[:space:]]*nofollow"), "The disabled OmniPortal page must remain noindex,nofollow.");
for (const endpoint of [
  '"/api/omni/status?verify=$stamp"',
  '"/api/omni/search?q=release-verification"',
  '"/api/omni/jobs?verify=$stamp"',
  '"/api/omni/resolve?url=https%3A%2F%2Fexample.com"',
  '"/api/omni/smart-unlock?novel_id=1"',
  '"/api/omni/import"',
]) assert.ok(workflow.includes(endpoint), "Post-deploy rights gate must verify " + endpoint);
assert.ok(workflow.includes("OmniPortal is disabled pending rights approval.") && workflow.includes("assert_omni_api_disabled POST"), "Every checked OmniPortal API must fail closed with the explicit disabled response, including POST import.");


assert.ok(workflow.includes("Verify production sitemap index, static sitemap, and robots policy"), "Production deploy must verify live sitemap and robots endpoints.");
assert.ok(workflow.includes("'<sitemapindex'") && workflow.includes('"$base/sitemap-static.xml?verify=$stamp"'), "Production sitemap verification must require the dynamic index and reachable static child.");
assert.ok(workflow.includes('Sitemap: $base/sitemap.xml') && workflow.includes("Disallow: /api/"), "Production robots verification must advertise the canonical sitemap and exclude API crawling.");
assert.ok(workflow.includes('"$base/omniportal"') && workflow.includes('private_path in /admin /account /library /author /login /register'), "Production static sitemap verification must exclude OmniPortal and private account surfaces.");



const provenanceGate = workflow.indexOf("Require reviewed production schema provenance before any D1 mutation");
const firstMutation = workflow.indexOf("Apply and verify additive D1 migrations before Worker deployment");
const workerPublish = workflow.indexOf("Deploy Worker and static assets");
assert.ok(provenanceGate >= 0 && provenanceGate < firstMutation && provenanceGate < workerPublish,
  "Reviewed production schema provenance gate must run before every D1 migration and Worker publication.");
assert.ok(workflow.includes("IMPERIAL_PRODUCTION_SCHEMA_RELEASE_APPROVED") && workflow.includes('!= "true"'),
  "Production release must require an explicit reviewed schema approval variable.");
assert.ok(workflow.includes("IMPERIAL_PRODUCTION_SCHEMA_EVIDENCE_SHA256") && workflow.includes("^[a-fA-F0-9]{64}$"),
  "Production release must require a valid SHA-256 digest for the reviewed evidence bundle.");
assert.ok(workflow.includes('sha256sum "$evidence_file"') && workflow.includes('!= "$PRODUCTION_SCHEMA_EVIDENCE_SHA256"'),
  "Production release must compare the configured digest to the exact committed evidence file.");
assert.ok(workflow.includes('docs/operations/production-schema-release-attestation.json') && workflow.includes('evidence_status" != "approved"'),
  "Production release must require a committed, explicitly approved schema evidence artifact.");
assert.ok(workflow.includes("d.releaseApproval") && workflow.includes("approvedBy") && workflow.includes("approvedAt") && workflow.includes("reviewReference"),
  "Production release must require a traceable approval record with approver, timestamp, and review reference.");
assert.ok(workflow.includes("d.database===\\"god-emperornovel-db\\"") && workflow.includes("audit-production-d1.yml") && workflow.includes('a.mode==="read-only"') && workflow.includes("a.runId") && workflow.includes("a.jobId"),
  "Production release must bind its attestation to the target D1 database and a traceable read-only audit run.");
assert.ok(workflow.includes("d.blockers.length!==0") && workflow.includes("releaseChecks") &&
  ["migrationProvenance","checksumReconciliation","mediaAssetsSchema","productionShapedMigrationRehearsal","backupRestoreRehearsal"].every(k=>workflow.includes(k)),
  "Production release must fail closed until every provenance, checksum, schema, migration rehearsal and restore rehearsal check is verified and no blockers remain.");
assert.ok(workflow.includes("name='d1_migrations'") && workflow.includes("migration_ledger_rows") && workflow.includes("name='media_assets'"),
  "Production release must fail closed when the migration ledger or audited media_assets table is absent.");
assert.ok(workflow.includes("Do not fabricate migration history."), "Missing migration provenance must never be repaired by fabricating history.");

const auditWorkflow = fs.readFileSync(".github/workflows/audit-production-d1.yml", "utf8");
assert.ok(auditWorkflow.includes("workflow_dispatch:"), "Production D1 audit must be manually dispatched.");
assert.ok(!/^\s*push:/m.test(auditWorkflow) && !/^\s*pull_request:/m.test(auditWorkflow) && !/^\s*schedule:/m.test(auditWorkflow),
  "Production D1 audit must never run automatically from pushes, pull requests, or schedules.");
assert.ok(auditWorkflow.includes('default: "no"'), "Production D1 audit confirmation must default to no.");
assert.ok(auditWorkflow.includes("inputs.confirm_read_only_audit == 'yes'"), "Production D1 audit must require an explicit yes confirmation.");
assert.ok(!auditWorkflow.includes("github.event_name == 'push'"), "A repository push must never authorize production database access.");
assert.ok(auditWorkflow.includes("SELECT name FROM sqlite_master") && auditWorkflow.includes("PRAGMA table_info"),
  "Production D1 audit must inspect schema using read-only SQL.");
assert.ok(!auditWorkflow.includes("--file=migrations/"), "Read-only production audit must never apply migration files.");
assert.ok(!/\b(?:INSERT\s+INTO|UPDATE\s+[A-Za-z_]|DELETE\s+FROM|DROP\s+TABLE|ALTER\s+TABLE)\b/i.test(auditWorkflow),
  "Read-only production audit must not contain database mutation statements.");

console.log("Production deploy and read-only audit safety gate tests passed.");
