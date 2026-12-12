# Imperial Novel route registry change procedure

The canonical route contract is maintained in two synchronized layers:

- `docs/architecture/IMPERIAL-ROUTE-REGISTRY-01N.json`: reviewable architecture inventory, access policy, canonical policy, locale/RTL policy, navigation exposure, lifecycle and sitemap policy.
- `src/route-registry.mjs`: runtime dispatch metadata consumed by the Worker and sitemap renderer.

## Before adding a route

1. Assign the route to exactly one accountable route-domain owner in `docs/architecture/IMPERIAL-ROUTE-OWNER-CATALOG-01N.json`. Keep this distinct from repository path ownership: `docs/architecture/SHARED-SURFACE-OWNERSHIP.json` is the sole canonical schema-v2 registry for tracked files and import direction.
2. Choose a `pageFamily` and lifecycle state: `implemented`, `planned`, or `disabled`.
3. Define the exact path or anchored dynamic pattern, route shell, renderer, canonical behavior, robots policy, and locale/RTL behavior.
4. Add exactly one access-policy entry and one navigation-exposure entry. A public HTML shell is not authorization for protected data or actions. Enforce those at the API and object-ownership boundary.
5. Add an exact route to both the manifest and runtime registry, or a dynamic pattern to both. Keep both inventories in the same order where order is meaningful.
6. Add sitemap eligibility only for public, canonical, indexable routes. Never include aliases, private/account/admin routes, disabled routes, or routes that are not approved for public indexing. The runtime sitemap is derived from the runtime registry, not a separate hand-maintained list.
7. Add regression tests for dispatch, shell existence, owner, lifecycle, canonical URL, navigation exposure, robots policy, authorization boundary, and sitemap privacy.
8. Run `npm run check:route-registry`, `npm run check:root-ownership`, and the full `npm run build`. Pull-request governance must also validate the complete tracked-path inventory and relative-import direction against `SHARED-SURFACE-OWNERSHIP.json`.

## Lifecycle rules

- `implemented`: source-backed dispatch exists and its shell/redirect is present.
- `planned`: approved contract only. Do not add a runtime dispatch, navigation link, or sitemap entry.
- `disabled`: deliberately unavailable. Keep it out of navigation and sitemap. If a compatibility response is required, test that response and its noindex behavior explicitly.
- Move a route from planned/disabled to implemented only in the same change that adds its runtime implementation and regression coverage.

The manifest's `lifecyclePolicy.plannedRoutes` and `disabledRoutes` arrays are explicit inventories. An empty array means no route in that state is currently registered, not that future product ideas do not exist.

## Change safety

Do not change production deployment or execute D1 migrations as part of route-registry work. Verify the exact commit's CI before proposing release. Do not certify deployed behavior from source tests alone.
