# Imperial Novel Constitution

**Product:** Imperial Novel  
**Motto:** Read • Create • Conquer

This constitution governs changes to the existing Imperial Novel repository. It does not authorize a rewrite, a parallel prototype, or replacement of working production systems.

## 1. Ship working product behavior
- Build complete, user-visible functionality in the existing application.
- A feature is not complete because its plan, specification, UI mockup, task list, or branch exists.
- Implement the real user flow across frontend, API/Worker, persistence, authorization, and operational behavior wherever those layers are required.
- Do not substitute dead buttons, placeholder screens, hard-coded success states, fake catalogue data, or demo metrics for functioning features.
- Prefer completing one coherent feature slice over starting several unfinished features.

## 2. Preserve and understand the existing system
- Audit the relevant routes, components, APIs, D1 schema, migrations, tests, and deployment workflow before changing them.
- Extend existing implementations and reuse established patterns where sound.
- Do not duplicate routes, components, API contracts, tables, indexes, or business rules.
- Do not rewrite the application or change its framework, runtime, database, or deployment model without a demonstrated technical need and an explicit migration plan.
- Keep the production main branch protected by reviewable changes. Use focused branches and pull requests; never force-push or make speculative direct production edits.

## 3. Security, privacy, and ownership first
- Enforce authentication, authorization, resource ownership, and server-side validation at trusted boundaries.
- Never trust client-supplied user IDs, roles, prices, balances, permissions, unlock state, or administrative status.
- Keep private account, creator, moderation, and administrative data inaccessible to unauthorized users.
- Use safe parameterized database access, validate untrusted input, and protect state-changing endpoints against abuse.
- Do not expose secrets, credentials, payment details, or personal data in source, logs, fixtures, or public responses.
- Payment, payouts, and paid content access must remain disabled unless the required legitimate provider, server-side controls, and approvals exist.

## 4. Rights-respecting publishing
- Publish only works and assets Imperial Novel is authorized to host and distribute.
- Record provenance, licence, attribution, and relevant restrictions for third-party content.
- Do not scrape, mirror, translate, hotlink, or republish another platform's content merely because it is publicly accessible.
- Rights eligibility must be enforced by trusted server-side rules, not only hidden in the interface.

## 5. Product experience and accessibility
- Build mobile-first for real phones, constrained networks, and touch interaction.
- Maintain the Imperial Novel identity: restrained imperial luxury, purple-led accents, sapphire, obsidian, and comfortable warm light surfaces. Avoid blinding white pages and avoid turning every surface gold or purple.
- Keep reading surfaces independently configurable and visually calmer than discovery and account surfaces. Reader theme preferences must not accidentally become the global site theme.
- Support keyboard use, semantic structure, accessible names, visible focus, sufficient contrast, and practical touch targets.
- Treat Urdu, Arabic, and Persian as right-to-left reading languages. Direction must be determined per content and interface context, not assumed globally.

## 6. Architecture and operating constraints
- Production target remains Cloudflare Workers with D1 unless an approved architecture decision changes it.
- Preserve the existing vanilla JavaScript Worker-served application and React-island approach; avoid unnecessary framework migrations and runtime CDNs.
- Keep dependencies lean, licensed, maintained, and compatible with the zero-budget operating constraint.
- Design for performance, resilient loading, safe failure states, and constrained mobile devices.
- Database changes require forward-safe migrations, appropriate indexes and constraints, and tests for upgrade and runtime behavior.

## 7. Specification-driven implementation
For each material feature:
1. Inspect the current implementation and identify reusable code and constraints.
2. Write a testable specification describing user-visible behavior, permissions, edge cases, and acceptance criteria.
3. Clarify consequential ambiguity before implementation; do not invent product policy.
4. Plan changes against the actual repository architecture and existing D1 schema.
5. Generate small, dependency-ordered implementation tasks.
6. Implement the feature in the existing codebase.
7. Run focused tests, relevant regression tests, security checks, and required repository build/readiness checks.
8. Compare the delivered behavior against every acceptance criterion; add and complete corrective tasks for gaps.
9. Open a reviewable pull request with evidence and deployment considerations.

Use the full Spec Kit workflow for production-critical or cross-layer features. Use a shorter workflow only for genuinely small, low-risk changes. Specifications and checklists guide implementation; they do not count as implementation evidence.

## 8. Verification and truthful completion
A feature may be reported at distinct stages only:
- **Specified:** requirements and acceptance criteria exist.
- **Implemented:** code changes exist.
- **CI verified:** relevant automated checks passed on the exact commit.
- **Merged:** the reviewed change is on the production branch.
- **Deployed:** the intended production deployment completed.
- **Production verified:** the actual live user flow was checked and evidence recorded.

Never collapse these stages into a single completion claim. Report failed, skipped, or unavailable checks honestly. Do not claim live behavior from a green build alone.

## 9. Progress discipline
- Keep one active delivery target at a time, with explicit acceptance criteria and a visible blocker if work cannot proceed.
- Do not restart planning or create a new initiative while the current target remains incomplete unless a real dependency or safety issue requires it.
- Every work session should produce a concrete repository change, a verified test result, or a specific evidence-backed blocker.
- Avoid status inflation, speculative percentages, and repeated roadmap documents.
- Do not mark tasks complete without inspecting the resulting code and verification evidence.

## 10. Governance
This constitution applies to all future specifications, plans, tasks, code reviews, and releases. Any amendment must explain the reason, scope, migration or compatibility impact, and the principles affected. Security, rights, privacy, and truthful production reporting cannot be waived for convenience.
