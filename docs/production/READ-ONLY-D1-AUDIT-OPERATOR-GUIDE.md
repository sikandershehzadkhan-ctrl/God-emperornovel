# Read-only production D1 audit

## Purpose

This workflow collects a production schema inventory and a small set of aggregate health signals. It is not a migration, repair, restore, deployment, or release approval.

## Trigger and approval boundary

- The workflow is manual-only: `.github/workflows/audit-production-d1.yml`.
- Its confirmation input defaults to `no`.
- A run proceeds only when the operator explicitly selects `yes`.
- Pull requests, pushes, and schedules must never trigger production database access.
- The workflow requires the repository's Cloudflare API token and account ID secrets. It never prints the token.

## What it reads

The workflow reads the public Worker health endpoint, Cloudflare D1 Time Travel bookmark metadata, SQLite table/index metadata, the D1 migration history when present, schema version markers, column metadata, and aggregate counts. It does not select novel chapter bodies, user profile rows, credentials, session tokens, or payment references.

Database statements must remain limited to `SELECT` and `PRAGMA`. Do not add DML, DDL, migration-file execution, restore, or deploy commands to this workflow.

## Operator procedure

1. Review the current workflow source and the target database identity in `wrangler.toml`.
2. Confirm that a read-only audit is intended and that no release/deployment is being authorized.
3. Open GitHub Actions and select **Imperial Novel Read-Only Production D1 Audit**.
4. Choose **Run workflow**, select the intended branch, and explicitly change `confirm_read_only_audit` from `no` to `yes`.
5. Review the run output. Treat missing migration history, unknown schema markers, incomplete recovery evidence, and version drift as unresolved findings.
6. Save the run URL and evidence with the release review. A Time Travel bookmark is not a restore rehearsal.

## Safety boundary

This workflow does not deploy the Worker or change D1. A successful audit does not authorize migrations or deployment. Production release still requires separate schema reconciliation, backup/restore rehearsal, production-shaped migration rehearsal, CI validation, and explicit release approval.
