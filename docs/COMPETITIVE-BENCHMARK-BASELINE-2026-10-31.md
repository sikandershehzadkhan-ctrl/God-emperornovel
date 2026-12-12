# Imperial Novel: Continuous Competitive Benchmark

**Baseline date:** 2026-10-31  
**Production inspected:** https://god-emperornovel.sikandershehzadkhan.workers.dev/  
**Source inspected:** `main`, release `17.21.0`; **live production:** `17.20.0`  
**Purpose:** Keep Imperial Novel in a recurring, evidence-based comparison with relevant reading, publishing, comics, translation and story-community products. This is a living audit, not a marketing scorecard.

## Rules of evidence

1. Compare live production with live competitor products, not mockups or roadmap promises.
2. A visible button, navigation item, database table or marketing claim is not proof that a feature works end to end.
3. Mark each capability **Verified**, **Partial**, **Catalog-only**, **Not verified**, or **Not available**. Record the exact test and date.
4. Competitor homepage claims are leads for testing, not independently verified functionality. Login-gated flows require a legitimate test account and must not be bypassed.
5. Never copy proprietary content, private APIs, protected artwork, or another platform's copyrighted material. Learn from product patterns and compete through authorized content and original implementation.
6. Never inflate catalog counts, ratings, traffic, translation quality, revenue or performance. Separate measured results from provider marketing claims.
7. Every finding needs severity, impact, reproduction steps, owner, fix, regression test and retest result.
8. Do not deploy financial, schema or security changes to production without their required preflight, backup/recovery plan and explicit production release gate.

## Live Imperial Novel baseline (2026-10-31)

| Area | Observation | Evidence status |
|---|---|---|
| Service health | `/api/health` returned `ok:true`, database `true`, version `17.20.0` | Verified live response |
| Published catalog | `/api/novels?limit=50&page=1` returned one published title, **The Imperial Ascendant**, with two published chapters | Verified live response; this is the result count returned by this query |
| Content formats | `/api/formats` advertises 15 formats | Verified live response |
| Text/comics | Four text formats and six illustrated-comics formats are described with text/panel/vertical readers | API capability declarations; end-to-end format QA still required |
| Screen/audio/game | Anime, cartoons, audiobooks, dramas and games explicitly say catalog-only / playback or integration not enabled | Verified live capability declaration |
| Comic reader | Source contains vertical-scroll and single-page controls, lazy image loading and a page cap | Source verified; live user-flow QA pending |
| Homepage | Live page presents Discover, Trend Factory, World Forge, Reader Constellation, OmniPortal, Creator Studio and Crown Vault | Verified live rendered copy; each destination still needs functional testing |
| AI authoring | Author Studio states provider generation requires a configured provider key; manual drafting remains available | Source/page verified; provider availability and generation quality not certified |
| Operational response | TinyFish fetches of health/formats/catalog returned tool-observed latencies of roughly 7.0s/7.5s/12.2s in this sample | Warning signal only, not a controlled browser benchmark or stable SLO |
| Production rollout | Current live API reports 17.20.0; recent source changes are not assumed deployed | Verified live version |

**Immediate strategic reality:** the strongest gap is not a missing decorative feature. The live catalog query returned one published novel and two chapters. Large competitors advertise extensive libraries and mature creator ecosystems. Imperial Novel must solve content supply, creator acquisition, retention and reliability, not just add menu items.

## Competitor snapshot

This is a first-pass public-site reconnaissance. It is not a full authenticated workflow audit.

### WTR-LAB — https://wtr-lab.com/

Public homepage/FAQ describes:
- Machine-translated web/light novels and multiple translation options (AI plus Google/Bing/Yandex).
- Community novel requests, votes and ticket-based priority/fast releases.
- Reading progress, bookmarks and update notifications for accounts.
- Ratings, reviews, discussions and a Discord community.
- Free reading and mobile browser access.

**Imperial Novel implications:** a real, lawful, quality-controlled translation experience; request voting; transparent release queues; reading continuity; bookmarks/notifications; reviews and community. We must not ingest unauthorized source chapters or reproduce WTR-LAB's content pipeline. Translation needs rights checks, source attribution and quality controls.

### FictionZone — https://fictionzone.net/

Live homepage showed:
- Top recommendations and hidden gems.
- Recent reviews with substantive reader text and timestamps.
- Discord community invitation.
Search results for its public pages surfaced browse filters, curated collections, author application, OmniPortal source discovery and a most-completed ranking. The homepage also displayed a notice that rankings were still being calculated.

**Imperial Novel implications:** high-quality review surfaces, useful editorial/algorithmic discovery, collections, author onboarding and transparent ranking states. Do not display empty or fabricated ranking data as if computed.

### WebNovel — https://www.webnovel.com/

Live homepage showed:
- Weekly featured content.
- Separate fanfiction and general fiction ranking families.
- Power, collection and active rankings.
- Fanfiction tags, rising fictions, new arrivals and editor selections.
- Author onboarding and author-guide entry points.

**Imperial Novel implications:** fanfiction deserves a first-class taxonomy and dedicated discovery, not a generic genre label. Build rankings with explicit definitions, anti-manipulation rules and real data. Build author onboarding, education, analytics and retention loops.

### TomatoMTL — https://tomatomtl.com/

A direct public fetch succeeded. The homepage identifies TomatoMTL as a Chinese MTL reading-assistance tool and exposes Most Viewed and Garden discovery shelves, category navigation, community topic posts with reply/save counts, language selection in Settings, and published reading-rate limits (the page text displayed 121 chapters/hour and 676/day in one notice, with a different hourly threshold in a repeated notice). The live reader translation workflow, provider details, rights status of individual source texts and actual output quality were not tested.

**Imperial Novel implications:** investigate reader-side bilingual/MTL assistance as a possible differentiator, but only after rights, provider cost, privacy, caching and translation-quality economics are solved.

### Faloo — https://www.faloo.com/

Live Chinese homepage showed:
- Male/female reading channels and broad genre navigation.
- Click, monthly-ticket and collection rankings.
- Audio-book channel and client/app promotion.
- Author portal and creator recruitment.
- Public positioning around comics, audio, animation, film/TV adaptations and IP development.

These are visible product surfaces and company claims, not independently audited backend capabilities.

**Imperial Novel implications:** strong localized genre navigation, creator pipelines, multiple ranking signals and a lawful long-term IP adaptation ecosystem. Audio/video require licensed media and real playback, not catalog labels.

### Qidian — https://www.qidian.com/

A direct public homepage fetch succeeded in Chinese. Visible surfaces include account login/registration, synced bookshelf and reading progress messaging, personalized recommendation messaging, category browsing, rankings, completed/free shelves, a dedicated author area, and multiple editorial/ranking shelves (including monthly-ticket, reading-follow, collection, potential and new-book rankings). The desktop homepage also advertises app downloads. Login-gated sync, recommendation quality, author publishing, paid reading and app behavior were not tested.


### Fanqie Novel (番茄小说) — https://fanqienovel.com/

A direct public homepage fetch succeeded in Chinese. It identifies Fanqie as a free-reading product associated with Douyin and exposes:
- Male- and female-oriented ranking entry points.
- A recent-updates table with category, title, latest chapter, author and update time.
- A writer-benefits area and author portal for creating works and viewing work data/earnings.
- A copyright/rights showcase area and references to original/IP works.
- Marketing copy for listening/read-aloud, reader community/book-circle features and a large authorized catalog.

These are visible page surfaces and product/company descriptions. Actual audio playback, payout eligibility, author contract workflow, recommendation personalization and the legal status of any individual title were not independently tested.

**Imperial Novel implications:** creator analytics and earnings visibility, separate reader/author experiences, update freshness, accessible audio controls and rights-aware catalog metadata are important benchmarks. We must not imply payouts or audio playback until provider, rights and payment workflows work end to end.

## 100-point competitive scorecard

The weights total 100. A score is assigned only after repeatable tests on Imperial Novel and the competitor baseline. **No overall percentage is assigned in this first reconnaissance.**

| Domain | Weight | What must be tested |
|---|---:|---|
| Catalog depth, rights and quality | 10 | Published volume, freshness, completeness, metadata quality, deduplication, lawful provenance, editorial quality |
| Discovery and search | 9 | Full-text/title/author/alias search, filters, sorting, tags, personalized discovery, recommendations, trending and ranking integrity |
| Reading experience | 12 | First-content latency, chapter transitions, typography, themes, progress sync, offline/PWA, bookmarks, history, accessibility, reader stability |
| Comics and media formats | 10 | Manga/manhwa/manhua/webtoon image pipelines, panel/vertical modes, zoom, preloading, RTL/reading direction, audio/video playback and licensing |
| Creator and publishing tools | 10 | Onboarding, drafts, editor, autosave, scheduling, revisions, analytics, collaboration, moderation, rights workflows, author support |
| Translation and localization | 8 | UI locales, translated metadata, bilingual reader, translation quality, language switching, RTL, locale-aware search and accessibility |
| Community and fandom | 8 | Reviews, ratings, comments, reactions, discussions, collections, fandom hubs, moderation, reporting, creator-reader interaction |
| Monetization and creator economics | 7 | Transparent pricing, payments, refunds, creator payouts, tax/fees, anti-fraud, purchase history, free access fairness |
| Trust, safety, privacy and IP | 10 | Authentication, authorization, abuse controls, copyright/takedown, age/content controls, privacy, data export/deletion, audit trails |
| Performance, reliability and accessibility | 8 | Core Web Vitals, low-end Android, mobile data, uptime, error rates, caching, bundle weight, keyboard/screen-reader/reduced-motion QA |
| SEO, distribution and growth | 4 | Crawlability, structured metadata, share cards, sitemap, deep links, installability, referral and acquisition loops |
| Operations and extensibility | 4 | Admin tools, observability, backups, recovery, API contracts, migrations, integrations, release/rollback automation |

### Score method

For each test case:
- **0%:** absent, broken, unsafe or misleading.
- **25%:** visible prototype or severely limited partial flow.
- **50%:** core happy path works but meaningful edge cases/quality controls are missing.
- **75%:** complete and reliable for normal users, with tested edge cases.
- **100%:** production-grade, accessible, measurable and at least competitive with the strongest relevant benchmark.

Domain score = average of its test cases. Weighted total = sum(domain score × domain weight). Also publish confidence and sample size. A missing test is **Not assessed**, never silently scored as zero or 100.

## Initial gap register

| Priority | Finding | Severity | Required next action |
|---|---|---|---|
| P0 | Live query returned one published novel and two chapters | Critical business/retention gap | Audit catalog rights/status and author acquisition; establish a sustainable authorized publishing pipeline and real release cadence |
| P0 | Five advertised formats are explicitly catalog-only (anime, cartoons, audiobook, drama, game) | High product-truth gap | Keep labels honest; prioritize licensed audio playback before expanding further, and do not promise streaming without rights/hosting |
| P0 | Live API sample showed high response times | High reliability warning | Run controlled repeated browser/network tests on low-end Android and mobile data; profile Worker, D1, assets, cold starts and client boot separately |
| P1 | Competitors visibly provide deeper ranking/review/collection/request loops | High discovery/community gap | Map current Imperial Novel APIs and flows against each one; implement only where data and moderation are real |
| P1 | WTR-LAB's public product description includes multiple translation engines and community request voting | High differentiation gap | Design rights-first translation and a transparent reader request/voting queue; verify costs before provider integration |
| P1 | Faloo surfaces audio and broader IP adaptation channels | Medium/high ecosystem gap | Build lawful rights metadata and adaptation permissions first; audio requires an actual player and licensed files |
| P1 | Fanfiction ranking/tag discovery is prominent on WebNovel | High audience-fit gap | Test Imperial Novel fanfiction taxonomy, fandom pages, tag search, rankings and copyright reporting |
| P1 | AI Author Studio depends on an externally configured provider key | High capability/dependency gap | Keep manual workflow complete; show honest provider status; benchmark low-cost/free providers only when terms and budget permit |
| P2 | Qidian and TomatoMTL were not fully inspected | Research gap | Revisit official accessible pages/apps and record the exact flows tested |
| P2 | No controlled cross-platform mobile benchmark has been run in this pass | Research gap | Establish a repeatable low-end Android test protocol and collect same-device measurements |

## Repeatable audit protocol

For each platform, test the same scenarios with a clean browser session and record date, device, viewport, network, account state and exact route:

1. First visit: homepage render, first content, layout shifts, image loading, navigation, consent/privacy and error handling.
2. Find a title: search exact title, partial title, alternate title, author, genre, tag and language; test empty/no-result states.
3. Choose a story: inspect metadata, rights/official status, cover, rating/review integrity, chapter count and update freshness.
4. Read: open first/middle/latest chapter, switch themes/font/spacing, navigate next/previous, refresh, resume, bookmark, history and report content.
5. Comics: open a real authorized comic chapter; test vertical and page modes, image failure, zoom, direction, preload and low-bandwidth behavior.
6. Create: register author, create draft, edit, autosave, preview, submit, receive review feedback, publish and update.
7. Community: review, rate, comment, react, follow, collection, report, block/mute and moderation.
8. Translation: switch UI locale, translate metadata, read bilingual content, compare quality and verify attribution/rights.
9. Payments: inspect prices, make no real purchase during benchmark, test sandbox only, verify refunds/receipts and ledger invariants.
10. Account/data: session expiry, logout, account settings, data export/deletion, privacy and notification controls.
11. Security: test only Imperial Novel or explicitly authorized test environments; use role matrices, IDOR, CSRF, XSS, injection, rate limits, abuse, webhook replay and SSRF tests. Never attack competitor infrastructure.
12. Accessibility/performance: keyboard, screen reader, contrast, reduced motion, zoom, small viewport, slow 3G simulation, CPU throttling and repeated cold/warm runs.

## Release gate

A competitor-inspired feature is not complete until:
- its product requirement and lawful source/rights are documented;
- server authorization and abuse controls are tested;
- loading, empty, error, offline and success states exist;
- mobile and accessibility checks pass;
- automated regression tests cover critical logic;
- production data and migrations are safely handled;
- live deployment is independently verified;
- the competitor comparison is repeated and the gap is retested.

## Next benchmark wave

1. Finish the production D1 donation-reference audit and close the duplicate-credit risk before touching payment uniqueness.
2. Audit the complete Imperial Novel route/API inventory and map each menu destination to a real working end-to-end flow.
3. Run controlled performance measurements on the homepage, search, novel detail, reader and comic reader.
4. Complete same-scenario comparisons for WTR-LAB, FictionZone, WebNovel, TomatoMTL, Faloo and Qidian.
5. Convert verified gaps into small, independently testable engineering workstreams. Fix critical correctness/security/reliability gaps before cosmetic parity.
6. Repeat the scorecard on every meaningful release. Keep the public site honest about what is live versus planned.

---
**Status:** Baseline reconnaissance recorded. Full competitor workflow testing, weighted score and overall percentage remain pending. This document does not certify that Imperial Novel is complete or competitive yet.


## Production browser smoke-test and latency addendum (2026-10-31)

Read-only browser checks were repeated. The second catalog test deliberately waited 10 seconds before classifying the page.

| Flow | Result | Finding |
|---|---|---|
| Homepage | Partial | Hero/navigation render; story shelves showed skeletons in the first browser session |
| Discover `/catalog` | Pass after wait | After approximately 10 seconds, the Imperial Ascendant card appeared; no loading indicator or visible error remained |
| Catalog API | Pass | HTTP 200; one published result, The Imperial Ascendant |
| Novel `/novel/1` | Pass | Cover, author, rating and two chapters displayed |
| Reader `/read/1/1` | Pass (render only) | Chapter text, font-size controls, bookmark, theme toggle, progress and chapter navigation displayed |
| Locked chapter | Presentation only | Chapter 2 showed as locked for 1 Imperial Crown; purchase/settlement was not tested |
| Community | Surface only | Leaderboard, tier list, vote and random-novel entry points rendered; trending story displayed |
| Trend Factory | Surface only | Rights-first metadata discovery page rendered |

### Corrected catalog diagnosis

The earlier claim that the catalog failed to render was premature. The second browser run confirms that the card eventually appears. The catalog is therefore **not currently classified as broken**. It is classified as **slow to become useful**: the test observed about 10 seconds before the story card appeared.

Repeated external fetch observations for the catalog API were approximately 4.5s and 7.4s, with one health fetch around 6.6s; another request was unreachable. These are tool-observed end-to-end fetch timings, not isolated Worker execution time or a controlled TTFB benchmark. They justify a controlled performance investigation, but they do not prove the Worker or D1 is solely responsible.

### Confirmed content and product gaps

- **Extremely sparse public catalog:** one published title and two chapters in the inspected API response. This is a severe audience-retention and competitive-positioning gap.
- **Test-quality content:** the only published first chapter currently displays “Test it / Test 2”. Replace it with a properly edited, authorized production chapter before public acquisition campaigns. Do not inflate chapter count with filler.
- **Homepage shelf delay:** the first browser run saw loading skeletons. Retest after controlled wait and trace shelf API timings and client hydration.
- **Paywall flow not certified:** only the locked presentation was observed. No purchase, unlock, refund, balance or ledger flow was executed.
- **Media formats:** five formats still declare catalog-only/playback or integration unavailable in the live formats response.

### Donation reference audit status

The read-only production D1 audit workflow run #25 for commit `850c6b8b760ac19e95b98b921bfe35f18f0a5ca7` completed successfully in 1m 1s. Its database inventory step includes the aggregate-only donation reference audit, which counts total donation rows, blank references, distinct normalized references, duplicate groups and extra duplicate rows. The actual SQL output is behind GitHub Actions authentication and was not accessible in the public browser session.

**Important:** a successful workflow run proves the audit job completed, not that duplicate count is zero. The production duplicate count remains **unknown** until an authorized operator can inspect the log output. Do not add a production uniqueness constraint or mutate donation records based on an assumed clean result.

### Next technical investigation

1. Use controlled browser instrumentation to measure navigation start, HTML response, JavaScript boot, catalog API start/end, format registry start/end, and first story-card paint separately.
2. Repeat at least five cold and warm samples on the same low-end Android device/network profile; report median and p75, not one fetch latency.
3. Inspect Worker initialization, D1 query plan/indexes, static asset caching, and client-side concurrent requests only after timings isolate the bottleneck.
4. Keep catalog loading, empty, and error states distinct. A slow response must not be mistaken for an empty catalog or an indefinite skeleton.
5. Retrieve the donation audit aggregate output through authorized GitHub Actions access before deciding whether a unique normalized-reference index is safe.

### Interpretation

A route returning HTML is not enough to pass. The catalog eventually renders its one result, but the observed delay is unacceptable as an uninvestigated experience. Reader rendering passed for one sample chapter, but content quality and payment workflows remain unverified. No production code or data was changed by these read-only tests.


### Third catalog inspection: hydration and timing evidence

A direct HTML extraction of `/catalog` showed the initial client shell text **“Loading catalog…”** and did not contain the story card. The browser smoke test later observed the card after waiting; a separate browser run reported it visible on its initial observation and gave only a rough ~3-second estimate. These observations are not a controlled, consistent timing series.

The browser automation interface explicitly could not expose Navigation Timing or Resource Timing APIs. Therefore we still do not have reliable `responseEnd`, API duration, or first-card paint measurements. Direct external fetch samples also include tool/network overhead and must not be treated as Worker TTFB.

**Current classification:** client-side catalog hydration is eventually successful, but first-content timing is not yet measured reliably. Keep this as a performance investigation, not a confirmed functional defect. Do not add indexes or alter Worker logic until controlled measurements isolate the bottleneck.


## Public discovery and creator-surface audit (2026-10-31)

A separate read-only browser session inspected Search, Formats, Genres, Author Studio and Account.

| Surface | Observed result | What remains unproven |
|---|---|---|
| Search `/search` | Public search works; searching “fantasy” returned The Imperial Ascendant | Ranking relevance, typo tolerance, synonyms, multilingual search and large-catalog performance |
| Formats `/formats` | Five format groups and format subtypes render; catalog-only constraints are disclosed | Actual comic/audio/video/game end-to-end experiences and format-specific metadata quality |
| Genres `/genres` | Browser displayed 158 genre cards with active catalog links | Taxonomy quality, duplicates, empty genre usefulness and search/filter consistency |
| Author Studio `/author` | Story creation form, format/language/status and rights fields render; unauthenticated “Your Works” is properly gated | Authenticated draft creation, autosave, edit, upload, preview, moderation feedback, publishing and analytics |
| Account `/account` | Correct sign-in/register landing state | Authenticated profile, privacy, notification, security and account deletion workflows |

### Interpretation

Public discovery is broader than the published catalog: 158 genre links and multiple format families exist, but only one published story appeared in the live catalog query. This is taxonomy breadth, not catalog depth. A visible Author Studio form is not proof that the full author publishing lifecycle works; that requires an authorized test account and end-to-end tests.


## Second live public-page comparison: WebNovel and WTR-LAB (2026-10-31)

A separate TinyFish browser session inspected Imperial Novel, WebNovel and WTR-LAB public surfaces in one read-only session. No sign-in, registration, form submission, purchases or data changes were performed. This is a small public-page sample, not a full competitor audit.

### Observed comparison

| Area | Imperial Novel | WebNovel | WTR-LAB |
|---|---|---|---|
| Homepage | Imperial brand hero, search, genre chips, two primary story shelves and feature deck | Featured carousel, awards/author-benefit section and multiple editorial shelves | Minimal search-first landing page |
| Navigation | Discover, Formats, Genres, Community, Rankings, OmniPortal, Library; 14 language choices and theme toggle | Browse, Rankings, Create; genre trees for male/female/comic/fanfiction and social links | Library, Novels, Ranking, Leaderboard; Discord/Patreon links |
| Discovery | Catalog filters/sorts, but one published novel returned | Weekly featured, reader picks, rising, new arrivals, editor picks, fanfiction and completed shelves | Novel list and search; limited homepage curation visible |
| Novel detail | Metadata, synopsis, start reading, library/follow/share, chapter list, rating/reaction/comment surfaces | Rich details, tags, chapter counts, reviews and read CTAs | Basic novel pages and translation/community notes |
| Reader | Sample text chapter rendered; locked chapter showed 1 Crown | Reader and chapter navigation visible | Translation-focused reader surfaced in public product description/sample |
| Creator | Author Studio route and form visible; authenticated lifecycle not tested | Dedicated Inkstone creator portal and author onboarding links | No creator tooling verified in this public sample |
| Community/ranking | Leaderboard, tier list, vote and random-novel entry points; detail page had no visible discussion activity in this sample | Multiple ranking families and reviews/social channels | Ranking/leaderboard and Discord/community voting surfaces |
| Formats/localization | 18 sub-formats across 5 groups; 14 locale choices; five media families still catalog-only | Novel/comic/fanfiction categories | Primarily novel/MTL positioning |

### High-priority competitive gaps

1. **Content depth and editorial quality:** live public catalog exposed one novel and two chapters. The sampled chapter content was test-quality, not launch-quality. This is a critical supply and trust issue.
2. **Discovery depth:** WebNovel exposes substantially more curated shelves and ranking families. Imperial Novel's discovery controls are a useful base, but need enough authorized works and meaningful signals to make them useful.
3. **Community activity and creator lifecycle:** Imperial Novel exposes community/creator entry points, but the browser did not verify authenticated publishing or a lively discussion ecosystem. Build complete, moderated workflows before marketing these as mature features.

### Limits and confidence

- Browser-native performance timing was unavailable; no LCP, TTFB or controlled time-to-content claims are made.
- Mobile quality was not assessed; the session used a desktop viewport.
- Login-gated creator, payment, personalized recommendation and moderation actions were not tested.
- Competitor features are observations of public surfaces, not proof of backend behavior or service quality.
- The 14 visible locale choices and 18 format subtypes are taxonomy/UI breadth, not proof of complete translation coverage or working playback for every format.

### Follow-up actions

1. Prioritize a rights-cleared, editorially reviewed content acquisition and author onboarding pipeline.
2. Audit every ranking and recommendation query for real signals, anti-manipulation and honest empty states.
3. Complete authenticated author, review, discussion, report and moderation flows with role-based regression tests.
4. Run same-device mobile testing and controlled performance measurements before changing Worker/D1 architecture.
5. Revisit WTR-LAB's actual reader translation flow and WebNovel's ranking/creator flows only through public or authorized test access.


## Follow-up production evidence and engineering changes (2026-10-31)

### Authenticated read-only production D1 results

The detailed output from audit workflow run #25 (commit \`850c6b8b760ac19e95b98b921bfe35f18f0a5ca7\`) was subsequently retrieved through the authenticated GitHub Actions connector. This supersedes the earlier statement that the counts were unknown.

| Audit | Actual production result |
|---|---:|
| Donation rows | 0 |
| Blank donation references | 0 |
| Distinct nonblank donation references | 0 |
| Duplicate normalized reference groups | 0 |
| Extra duplicate reference rows | 0 |
| Published novels | 1 |
| Published novels with unusual rights status | 0 |
| Published novels missing rights evidence | 0 |
| Published novels missing owner | 0 |
| Published chapters | 2 |
| Published chapters without a novel | 0 |

The audit used SELECT/PRAGMA statements only. It did not change data or deploy code. The D1 SQL timing reported by the audit for the aggregate rights and chapter checks was below 1 ms; these are individual SQL execution timings, not end-to-end page timings.

The same workflow reported the production Worker at version **17.20.0**, matching the repository's pre-follow-up target at that time. The public homepage returned HTTP 200 in approximately 0.087 seconds from the GitHub runner. Neither result certifies mobile performance or reader/API response time.

### Source changes merged to main, not yet deployed

- **PR #64 — catalog relationship pre-aggregation:** replaced the genre × tag × chapter join fan-out with separate correlated aggregates. Added SQLite parity tests for all sort modes and representative filters. Pull-request validation passed. A separate in-memory synthetic test (300 novels, 100 chapters, 5 genres and 20 tags per novel) measured a median of 752.8 ms for the previous query and 3.16 ms for the pre-aggregated query. This is a synthetic query-shape benchmark, not a Cloudflare production measurement.
- **PR #65 — donation reference uniqueness:** validates whole-number PKR amounts and bounded transaction references, creates a unique normalized-reference index on first donation submission, and adds a duplicate guard with conflict handling. The index was supported by the clean production audit above. CI passed. The automated payment webhook remains disabled.
- **PR #66 — runtime schema bootstrap:** consolidates auth-rate-limit, community and discovery runtime DDL behind one schema-version marker. Initialized Worker isolates now need one marker SELECT instead of repeatedly issuing the full DDL/cleanup sequence. Added a mocked-D1 fast-path regression test. CI passed.

All three PRs were merged to \`main\`. **None of these source changes has been deployed to the live Worker in this follow-up.** No production schema mutation was made by these PRs. Production performance improvements remain unverified until the code is deliberately deployed and measured.

### Current status

The immediate catalog, donation-integrity and cold-isolate schema-bootstrap source changes have passed CI. The platform is still not certified as competitive or launch-ready: the live catalog remains critically sparse, content quality needs editorial remediation, authenticated author/community/payment flows remain incompletely tested, and mobile/performance QA remains pending.


## Second direct-fetch competitor recheck (2026-10-31)

This pass used public homepage fetches only. It did not create accounts, submit forms, purchase, bypass access controls or test private APIs. Homepage claims are not treated as verified backend capability.

| Platform | Newly observed public surfaces | Important unverified areas |
|---|---|---|
| WTR-LAB | Translation options, request/vote/priority queue positioning, rankings, library and community links | Actual translation quality, rights/provenance of each title, chapter reader, ticket mechanics |
| FictionZone | Recommendations, hidden gems, recent user reviews, browse, collections, OmniPortal links, Discord; rankings page disclosed a calculating state | Ranking calculations, OmniPortal rights gates, author application lifecycle, authenticated community |
| TomatoMTL | MTL reader-assistance positioning, Most Viewed/Garden shelves, community topic counters, language settings and rate-limit notices | Actual translation UI/output, source licensing, translator providers, reader reliability |
| WebNovel | Weekly featured, top fanfiction books/tags, distinct fanfic and general Power/Collection/Active ranking groups, original-story and author onboarding sections | Authenticated Inkstone publishing, creator payouts, full reader/account behavior |
| Fanqie | Male/female rankings, fresh-update table, writer portal and earnings/data messaging, rights showcase, audio/community positioning | Audio playback, contract/payout flow, author analytics and recommendation behavior |
| Faloo | Male/female channels, genre taxonomy, click/monthly-ticket/collection rankings, author portal, audio and IP adaptation business surfaces | Actual audio playback, creator contract/payment process, IP rights and app workflows |
| Qidian | Category/search, rankings, completed/free shelves, author zone, synced bookshelf/progress and personalized-recommendation messaging, many editorial shelves | Login-gated sync, personalization quality, author lifecycle, purchase/payment and mobile app workflows |

### Updated strategic implications

1. **Content supply remains the dominant gap.** Imperial Novel's live catalog API still returns one published novel and two chapters. No feature-count comparison offsets this supply deficit.
2. **Discovery must be signal-backed.** Competitors expose differentiated rankings (power, collection, activity, monthly tickets, reading-follow, clicks and completion). Imperial Novel should define transparent metrics and anti-manipulation controls before expanding ranking labels.
3. **Creator economics are a full workflow.** Fanqie, Qidian, Faloo and WebNovel visibly market author portals, benefits, analytics, earnings or author education. Imperial Novel must build drafts, review, publishing, analytics, rights and payment ledgers as one tested lifecycle, not a form plus a dashboard label.
4. **Translation is a distinct product strategy.** WTR-LAB and TomatoMTL position translation as a core reading capability. Any Imperial Novel translation system must require source rights, attribution, provider terms, cost controls, privacy protections and quality evaluation.
5. **Audio/IP adaptation is not a format checkbox.** Fanqie/Faloo advertise listening or broader adaptation ecosystems. Imperial Novel's current audiobook format remains explicitly catalog-only; no live playback claim is justified.
6. **Localized product depth matters.** Chinese platforms expose different male/female audience paths, update tables and large genre/ranking taxonomies. Localization requires native editorial, metadata and moderation quality, not only translated navigation labels.

No overall competitive score is assigned. The sample is public-homepage reconnaissance, not a complete product or security audit.


## Production smoke-test correction (31 October 2026, 09:31 UTC)

A follow-up Fish browser session independently repeated the health and catalog API requests after the earlier browser audit reported a 502.

| Request | Attempt/result |
|---|---|
| \`GET /api/health\` | HTTP 200, \`ok:true\`, database \`true\`, version \`17.20.0\` |
| \`GET /api/health\` retry after 3 seconds | HTTP 200, \`ok:true\`, database \`true\`, version \`17.20.0\` |
| \`GET /api/novels?limit=10&page=1\` | HTTP 200, one published result |

This means the previous 502 was transient or specific to that browser run. It is **not evidence of a sustained health-endpoint outage**. Two successful retries are also not a full uptime or resilience test.

The latest mobile-first audit again observed the catalog's "Loading catalog…" state during its limited visit window, while an earlier follow-up had observed the title card render after waiting approximately 10 seconds. Taken together, the evidence points to **intermittent or excessive catalog hydration delay**, not a permanently empty catalog. The API returns one result; the UI wait behavior still needs controlled cold/warm testing on real mobile networks.

The live catalog contains one novel and two published chapters. The platform is healthy at the time of the repeat API checks, but content supply remains the most severe competitive gap.

### Route clarification

The visible Discover navigation points to \`/catalog\`. The application also maps \`/discover\` to the catalog template and dispatches it through the Worker. Therefore the earlier report that \`/discover\` is a broken navigation link was too strong; the direct path is supported by the application route map. No navigation defect is confirmed from that observation.

### Verification boundaries

These were public, read-only requests. The browser did not authenticate, submit forms, unlock paid chapters, or alter data. The returned HTTP status and JSON body are verified; response-time measurements were not exposed by this run.


## Fish browser competitive review (31 October 2026)

Read-only public-page comparison of Imperial Novel, WebNovel and WTR-LAB. No sign-in, purchases, form submissions, or data changes.

### Imperial Novel observations
- Public navigation exposes Discover, Formats, Genres, Community, Rankings, OmniPortal and Library, with language, theme, search, notifications and profile controls.
- Hero positioning and search are visible; catalog filters include sort, status, type, rating, genre, tag and language.
- Creator Studio, World Forge and Trend Factory entry points are visible.
- Language selector exposes 14 choices in this browser session. This establishes interface language options only; it does not prove chapter translation quality or RTL correctness.
- The public health URL returned HTTP 200 in this browser session. This run did not expose a version string or detailed JSON payload; earlier direct API tests did return version 17.20.0. Treat health body/version presentation as inconsistent across observations and retest with a direct HTTP client.
- Homepage first-view content density was sparse compared with WebNovel. Some shelves may hydrate after initial load; the browser did not certify their complete load behavior.
- Rankings exist, but public inspection did not establish the depth of time-windowed rankings or separate ranking families for novels, fanfiction and comics.
- The comic/manhwa catalog population and actual creator upload/publishing journey remain unverified.

### Competitor observations
- WebNovel public pages showed dense content shelves, distinct novel/comic/fanfiction discovery, extensive ranking families (including trending, collection, popularity, update, active and fandom), and a separate Inkstone creator entry point.
- WTR-LAB public pages showed a focused novel list, daily ranking, leaderboard, public statistics, changelog, Discord and Patreon links.
- This is a public-surface comparison only. It does not certify competitors' backend, security, payment systems or logged-in workflows.

### Prioritized product gaps
1. Increase useful first-screen content density without sacrificing load performance.
2. Expand rankings only where metrics are real and auditable: trending, update activity, collection/favorites, reader activity, and separate eligible content formats.
3. Add a clear author onboarding/benefits/help journey and explain Creator Studio vs World Forge.
4. Build a public transparency/statistics and help center surface with privacy-safe, real counts.
5. Verify localization end to end, including persistence, translated UI coverage, Arabic/Persian RTL and accessible language switching.
6. Implement and test a genuine comic creator workflow: authorized image upload/storage, ordering, validation, preview, draft/publish, reader rendering, and takedown/rights controls. Do not present catalog format labels as a complete comics publishing system.
7. Keep external community integrations optional and do not add fake Discord/social links before official channels exist.

### Confidence
High confidence for the elements directly visible in the browser; medium/low for dynamically loaded sections; not assessed for authenticated, transactional, administrative, backend and competitor-only account features. No comparative numerical score is assigned until equivalent test scenarios and sample sizes are established.


## FictionZone focused audit integration (2026-12-05)

**Target correction:** This addendum concerns **https://fictionzone.net/**, not `fanfictionszone.net`. The latter was the incorrect domain in the earlier research prompt.

**Evidence provenance:** The detailed findings below were supplied in a user-provided public-site audit on 2026-12-05. They have been integrated as *reported observations*, not independently re-fetched or re-tested by this repository change. Public-page observations, third-party estimates, public developer discussions, and inferences must remain separate. No private source code, admin account, database, authenticated-only content, or competitor system was accessed by this change.

### Reported public surfaces

The supplied audit reports the following routes and page behavior:

| Surface | Reported observation | Evidence boundary |
|---|---|---|
| Homepage | Seasonal hero/banner, featured novel cards, substantive reader reviews, Discord invitation | Public page observation reported by auditor |
| Browse | `/browse?sort=bookmarks`, numeric genre filters, numeric tag filters; cards show status, rating, chapter count and Saved count | Public page observation reported by auditor |
| Novel hub | `/novel/{slug}`, synopsis, bookmark count and chapter list on pages that load | Partial; some slugs reportedly return Not Found or Sign In Required |
| Gated route | `/omniportal/fq/{numeric-id}` shows Sign In Required | The reason for the gate is unknown; do not infer premium, licensing or anti-bot semantics |
| Chapter list | Reportedly paginated in batches of 100 | Public developer discussion, not direct source-code inspection |
| API gateway | Public developer discussion describes POST requests to `/api/__api_party/api-v1` with a path/query/method envelope | Third-party parser discussion; not a verified official API contract and not an integration target |
| Reviews | Reader Reviews on novel pages and long-form review excerpts on homepage | Public page observation reported by auditor |
| Community | Discord invitation is a prominent public community path | Does not prove the existence or absence of authenticated on-site community tools |
| Advertising | Third-party technology reports identify Google AdSense / Google analytics tooling; chapter-ad insertion is reported by a public parser issue | Third-party evidence; exact placement and current behavior require direct verification |

### Reported strengths worth studying

1. **Catalog scanability:** novel cards expose completion status, rating, chapter count and saved count together.
2. **Review editorial surface:** long-form reader reviews appear on the homepage, giving reader opinion a prominent discovery role.
3. **Familiar discovery primitives:** genre/tag filtering and saved-count sorting provide understandable starting points.
4. **Community invitation:** Discord is presented as a low-friction place to connect readers and writers.
5. **Long-form serial content:** the reported chapter pagination indicates the product is designed around novels with large chapter counts.

These are product patterns to evaluate, not designs or assets to reproduce.

### Reported weaknesses and confidence

| Finding | Confidence classification | Imperial Novel response |
|---|---|---|
| Some indexed novel pages return Not Found | Reported public observation | Provide durable removed-work states, correct HTTP status, canonical/redirect policy where a legitimate replacement exists, and sitemap cleanup |
| Some routes show an unexplained Sign In Required wall | Reported public observation; gate purpose unknown | State the exact reason for access: account-required, paid, age-restricted, rights-restricted or unavailable |
| Chapter lists are limited to 100 links per request | Reported public parser discussion | Support scalable TOC pagination, jump-to-chapter, and search without imposing a small total-chapter ceiling |
| Chapter advertisements may be mixed into text | Reported public parser issue | Keep ads outside chapter prose; preserve clear separation between editorial content and advertising |
| Tags appear inconsistent/free-text in sampled surfaces | Reported partial observation | Use controlled, structured taxonomy with aliases, autocomplete, validation and include/exclude filters |
| No public author dashboard or payout workflow was verified | Absence in the auditor's public sample, not proof of nonexistence | Verify Imperial Novel's own author lifecycle end to end; do not claim competitor absence as a fact |
| No dedicated ranking families were verified beyond saved sorting | Absence in the auditor's public sample, not proof of nonexistence | Provide transparent rankings only when their underlying data and anti-abuse controls exist |
| No Terms/Privacy/DMCA pages were found in the audit | Search/index absence, not proof of legal-page absence | Verify Imperial Novel's own legal pages directly and keep rights/report/appeal workflows public |
| Traffic estimates vary materially across third-party sources | Conflicting third-party estimates | Treat traffic claims as directional only; do not use them for revenue forecasts or competitor scoring |

### Product decisions for Imperial Novel

**P0 — Build on the existing architecture, do not duplicate it**

- Keep the canonical route registry and use readable, stable slugs for public genre, tag, fandom, author, novel and chapter pages.
- Audit existing browse, search, novel detail, reader, library, author and ranking flows before proposing new routes or tables.
- Maintain server-side authorization and resource ownership for every private reader, author and administrator resource.
- Make public novel pages crawlable and ensure private, draft, unpublished and rights-ineligible content is excluded from public sitemap output.
- Provide a deliberate removed/unavailable work page and appropriate HTTP status. Never silently recycle a deleted slug for unrelated content.
- Keep reader chapter prose free from injected advertisements.
- Provide explicit access labels for account-required, paid, age-restricted, rights-restricted and unavailable states.

**P1 — Improve discovery and community**

- Structured genres, tags, aliases, fandoms and content warnings with validated relationships.
- Search across title, alternate title, author, synopsis, genre, tags, fandom and language.
- Reviews with read-progress eligibility, verified-reader context, moderation, author response and transparent rating counts.
- Threaded chapter discussions with spoiler controls, reporting, blocking, moderation and notification preferences.
- Rankings for rising, trending, best-rated, popular-this-week, new releases and latest updates only when each has a documented formula, minimum sample rules, anti-manipulation checks and honest empty states.
- Large-table-of-contents support: pagination or incremental loading, jump-to-chapter, chapter search and clear progress.

**P1 — Make the creator promise real**

- Verify the existing Author Studio from draft creation through save, preview, submission, moderation, publication and revision.
- Record rights declaration and evidence before public publication.
- Provide accurate analytics only from measured events and explain metric definitions.
- Do not expose earnings, payout dates or payment promises until the server-side ledger, provider, eligibility, refund and payout workflows are complete and approved.

**P2 — Monetization and offline**

- Keep monetization staged behind rights, accounting, payment-provider and refund readiness.
- Any paid chapter model must be limited to content for which Imperial Novel has the relevant commercial rights.
- Offline downloads must honor author permissions, user entitlements, storage limits, revocation and deletion rules.
- No bulk scraping, unauthorized mirroring, or third-party catalog ingestion.

### Rights and safety policy reaffirmed

A public novel, translation, cover, fandom universe, illustration or chapter is not free for Imperial Novel to copy or monetize merely because it can be viewed or downloaded elsewhere. Fanfiction may involve third-party intellectual property and must not be assumed commercially licensable. Require a documented content-rights classification, permissions and restrictions, attribution, takedown/report path, review and appeal process. Do not build an ingestion connector for FictionZone or any other competitor from this audit.

### Architecture implications

The supplied audit's proposed API observations are not a reason to adopt FictionZone's endpoint design. Imperial Novel remains on its existing Cloudflare Workers + D1 architecture, Worker-controlled APIs, vanilla-JS application and React islands. Any route, schema, API or shared ownership change must follow the repository's existing route registry, authorization registry, migration governance, ownership rules and ADR requirements.

SEO requirements to test against our own source and production:
- One canonical URL for each public novel and chapter.
- Stable slugs and safe redirects on legitimate slug changes.
- Sitemap partitions for eligible novels, chapters, authors, genres, tags and fandoms.
- Accurate title, description, canonical and structured metadata derived from real records.
- Noindex for private, draft, account, admin and rights-ineligible surfaces.
- Useful not-found and removed-content handling that does not leak private information.

Performance requirements:
- Measure real browser LCP, INP and CLS on representative Android devices and constrained networks.
- Separate Worker response time, D1 query time, asset delivery, client boot and first useful content.
- Lazy-load below-the-fold covers, reserve image dimensions and avoid blocking third-party scripts.
- Do not adopt competitor performance claims or third-party traffic estimates as our own measurements.

### Implementation sequence and gates

1. **Repository reconciliation:** map each proposed capability to current source, API, route, D1 schema, open PR and production evidence. Mark it existing, partial, missing, blocked or not verified.
2. **Foundation safety:** resolve the canonical D1 migration branch and release evidence before production schema work. Do not merge a large draft stack merely because its title sounds foundational.
3. **Critical product truth:** verify current production catalog, rights eligibility, route behavior and real user flows. Do not fabricate content or activity.
4. **Reader and catalog:** prioritize first useful content, low-glare reader preferences, large TOC navigation, structured taxonomy and accurate access states.
5. **Creator lifecycle:** verify author draft/review/publish and safe structured chapter rendering, then analytics and earnings readiness.
6. **Community and rankings:** build only against real, permissioned data with moderation and published formulas.
7. **Legal and monetization:** publish and test policies, reporting, takedown, appeals and payment controls before monetization.
8. **Release verification:** passing CI, merged source, successful deployment and verified live behavior are separate milestones.

### Explicit non-goals

- Do not copy FictionZone's branding, layouts pixel-for-pixel, covers, story text, translations, illustrations or private implementation.
- Do not scrape or mirror its catalog.
- Do not call its reported API gateway.
- Do not infer backend language, database, source code, internal ranking formulas or security posture from public observations.
- Do not treat the absence of a page in search results as proof that the page does not exist.
- Do not treat estimated traffic as verified visits.
- Do not expand the roadmap with duplicate versions of features already present in Imperial Novel.

**Status:** FictionZone's supplied audit has been integrated as a competitive research input. It is not an independent re-audit, a source-code review of FictionZone, or proof that any proposed Imperial Novel feature is implemented. The next engineering task is source-backed reconciliation against current `main`, open pull requests and production evidence.


## Imperial Novel source-backed feature reconciliation (2026-12-05)

**Source baseline:** `main` at `a265bd7c9708bb6d076c5cd71d95ee0590a4f6b0`, release `17.24.0`. This is a repository-source inspection, not a production browser test. The findings below describe what the current mainline source declares or implements; they do not certify live deployment or end-to-end behavior.

### Existing foundations confirmed in current source

| Capability | Current-main evidence | Classification |
|---|---|---|
| Public catalog and search | `GET /api/novels` supports query, genre, tag, status, kind, language, author, minimum rating, sort, page and bounded limit; query filters published and rights-eligible works | Source-backed implementation; live scale/performance not assessed |
| Structured genres/tags | `GET /api/genres`, `GET /api/tags`; catalog joins novel_genres and novel_tags | Existing foundation; taxonomy governance and completeness require further review |
| Author directory data | `GET /api/public-authors` returns aggregates from published, rights-eligible works; public author profile route exists | Source-backed implementation; current production population not rechecked |
| Author Studio APIs | `/api/author/applications`, `/api/author/applications/me`, `/api/author/novels`, `/api/author/chapters`, and author AI project/status routes are present | Partial creator platform; complete draft-to-publish and analytics lifecycle needs end-to-end QA |
| Reader/account foundations | Library, history, bookmarks, follows, notifications, recommendations and ticket-ledger endpoints are present | Source-backed endpoints; authenticated multi-account/mobile QA remains necessary |
| Community foundations | Comments, discussion feed, comment likes/reports, novel reactions, ratings and taxonomy submission endpoints are present | Partial community implementation; moderation, abuse and author-response workflows need verification |
| Novel/author leaderboard | `GET /api/leaderboard` queries eligible novels and authors with weekly/monthly/all-time period selection | Existing novel/author leaderboard; not evidence of a member XP ranking system |
| Sitemap generation | Source exports static sitemap, novel sitemap and chapter sitemap renderers; route registry marks indexable routes and noindex account/admin/author-studio paths | Existing SEO foundation; inspect emitted production XML and canonical behavior before claiming complete SEO |
| Safe chapter format | Current main imports and uses a versioned rich-text chapter validation policy and comic chapter policy | Structured-content safety foundation; author/editor/reader round-trip QA remains important |
| Rights eligibility | Public novel projection and catalog queries restrict public exposure to published works with eligible rights statuses | Existing rights-first foundation; verify every public and recommendation path consistently |

### Confirmed gaps or mismatches against the FictionZone-inspired roadmap

1. **Fandom hubs are not implemented as real hubs in current main.** The route registry's `/fandom/{slug}` pattern is explicitly a compatibility redirect to a catalog tag query, marked `noindex`. It does not render a dedicated fandom page with canon metadata, works, characters, creators or reading collections. Do not count this as a completed fandom feature.
2. **Public novel/chapter routes are numeric-ID based.** Current dynamic patterns are `/novel/{numeric-id}`, `/novel/{numeric-id}/chapters` and `/read/{numeric-novel-id}/{numeric-chapter-id}`. The FictionZone audit's readable-slug proposal is a potential SEO improvement, not an existing current-main route contract. Any slug work must preserve stable identity, canonicalization, redirects, private content boundaries and legacy links.
3. **No dedicated author analytics/earnings API was found in the current Worker route inventory.** Author novel/chapter management and application endpoints exist, but they do not prove per-chapter read-through analytics, drop-off dashboards, payable balances or payout processing. Treat analytics and earnings as missing/unverified until implemented and tested.
4. **Member XP/rank integration is not on current main.** Open draft PR #399 proposes 49 earned ranks and a founder-only 50th rank plus a private-by-default member leaderboard. It depends on migration 0050 in draft PR #384. Do not present the PR proposal as live or merge it ahead of its schema and release prerequisites.
5. **Server-backed reading-session/completion evidence is not on current main.** Open draft PR #400 proposes migration 0051 and depends on PR #384 / migration 0050. Its own scope explicitly does not add reader APIs or UI. Treat it as a schema proposal, not a completed reader progress-sync or XP feature.
6. **Reader preferences require a separate current-main verification.** The current application has reader controls and a reader-settings integration branch exists in the open PR stack, but this source pass does not certify cross-device server persistence, all six theme behavior, low-glare comfort or scroll-position synchronization.
7. **Fandoms, content warnings and age classification are not established by the simple genre/tag endpoints.** A taxonomy submission queue is not the same as an approved controlled fandom registry or an enforceable age/warning policy.

### Route and API implications

The current route registry includes first-class static routes for home, catalog, formats, genres, tags, search, library, history, following, tickets, requests, community, leaderboard, tier list, random, made-for-you, trending, vote, notifications, settings, legal pages, account, login, registration, admin and Author Studio. Dynamic routes include format landing pages, novel detail, chapter archive, reader, compatibility fandom redirect and public author profile.

This means the FictionZone-inspired sitemap must be reconciled with the canonical registry rather than pasted in as a parallel router. In particular:
- Current discovery is `/catalog`, not a new `/browse` implementation.
- Current creator entry is `/author`; public author profiles use `/author/{username}`.
- Current rankings surface includes `/leaderboard`; novel/author ranking APIs already exist.
- `/fandom/{slug}` is currently a redirect compatibility surface, not a full content hub.
- Current legal paths include `/privacy`, `/terms` and `/copyright`; verify the actual page copy and reporting workflow before asserting legal completeness.

### Open-PR sequencing and release safety

The current open PR stack contains substantial overlapping work. The most relevant dependencies found during this reconciliation are:

| PR | Work | Current state | Dependency / next gate |
|---|---|---|---|
| #384 | Canonical D1 migrations and data-integrity foundation, including migration 0050 | Draft; branch is 46 commits behind and 117 ahead of current main; GitHub reports mergeable=false | Rebase/reconcile the 158-file diff onto current main and rerun exact-head CI before review; complete remote read-only schema inventory, applied-migration/checksum reconciliation, backup and restore rehearsal, production-shaped rehearsal and explicit release approval before production D1 changes |
| #399 | Protected Imperial member ranks and leaderboard | Draft; branch is 45 commits behind and 38 ahead of current main; GitHub reports mergeable=false | Depends on migration 0050 in #384; rebase/reconcile after foundation sequencing; founder environment identity remains intentionally unconfigured pending verified owner account ID |
| #400 | Server-backed reading-session/completion schema, migration 0051 | Draft, based on #384 branch; 4 commits behind and 17 ahead of #384 head | Must follow the reconciled #384 and migration 0050; still needs a separately reviewed Worker/API and reader integration |
| #391 | Tiptap dependency remediation on current main | Draft; branch is 45 commits behind and 4 ahead of current main | Reconcile with the already merged 17.24.0 rich-text editor work and verify the exact current package versions before selecting a dependency PR |
| #405 | FictionZone competitive-audit integration | Draft documentation PR | CI and review pending; no runtime or production change |

**Critical release rule:** PR state, branch contents and draft descriptions are not production evidence. Do not merge an entire large stack merely to unlock one feature. Reconcile file-level overlap and dependency order, run checks on the exact candidate head, and preserve the production D1 backup/restore and approval gates.

### Next engineering workstream selected

**Workstream 1 — Canonical foundation and route/feature reconciliation.**

Before adding a new fandom schema or new author analytics UI:
1. Review the exact current-main diff and tests in PR #384.
2. Inventory the current production D1 migration state using read-only methods and compare it with the repository's canonical migration registry.
3. Review the open rank and reader-session branches for dependency correctness and overlap.
4. Produce a route-to-renderer-to-API-to-authorization-to-schema matrix for the public catalog, fandom compatibility path, novel, chapter archive, reader, author studio, public author profile, leaderboard and legal pages.
5. Convert confirmed gaps into small, separately testable PRs. The first likely product gap after foundation reconciliation is a real, rights-aware fandom hub, not another tag alias.

**No production D1 query, migration, Worker deployment, payment action or user-data mutation was performed during this source reconciliation.**


### Branch-drift correction and current-main comparison (2026-12-05)

A commit-graph comparison was run after inspecting the open pull-request metadata. The earlier descriptions that the foundation and rank branches were simply "based on current main" are too generous: those branches were created from older mainline commits and have since diverged.

| Candidate | Ahead of comparison base | Behind comparison base | GitHub mergeable |
|---|---:|---:|---|
| #384 compared with current main | 117 | 46 | false |
| #399 compared with current main | 38 | 45 | false |
| #400 compared with #384 head | 17 | 4 | true |
| #391 compared with current main | 4 | 45 | true |

PR #384 changes 158 files, including `src/index.js`, `package.json`, `public/admin.html`, API authorization and route registries, shared ownership, workflows, migrations and production audit tooling. This is a broad foundation stack, not a narrow migration-only patch. GitHub's `mergeable=false` result is a hard stop for merge; the exact conflict set must be inspected after a fresh update/rebase.

**Revised decision:** do not merge #384, #399, #400 or #391 as-is. First reconcile the foundation branch against the current main head, isolate essential changes, resolve source/registry/build conflicts, and run the full validation suite on the resulting exact head. Then rebase dependent rank and reader-session work in dependency order. The current comparison does not prove any PR is safe to merge, and no merge or production operation was attempted.


## Fresh live production drift recheck (2026-12-05)

**Method:** Read-only Firecrawl fetches with `maxAge=0` against the public production Worker. No sign-in, POST, mutation, D1 write, deployment or secret change was performed. This recheck supersedes the 2026-12-04 live-drift observation only for the endpoints and values listed here.

| Endpoint | Live observation on 2026-12-05 | Current mainline expectation |
|---|---|---|
| `/api/health` | HTTP 200; `ok:true`, database=true, version **17.23.0** | Source main is release **17.24.0** |
| `/sitemap.xml` | HTTP 200; legacy `<urlset>` with five URLs: `/`, `/catalog`, `/omniportal`, `/community`, `/leaderboard` | Sitemap index referencing static and rights-filtered dynamic sitemaps |
| `/sitemap-static.xml` | HTTP 404 | HTTP 200 |
| `/robots.txt` | HTTP 200; `User-agent: * Allow: /` and points to legacy `/sitemap.xml` | Canonical sitemap reference and crawl exclusions |
| `/omniportal` | HTTP 200; page title "OmniPortal"; metadata `robots=index,follow` | Explicit disabled 404 and noindex/nofollow |
| `/api/omni/status` | HTTP 200; returns OmniPortal registry metadata | Explicit disabled 404 |
| `/api/omni/search?q=release-verification` | HTTP 200; returns a search envelope with `searched_connectors:1` | Explicit disabled 404 |
| `/api/omni/jobs` | HTTP 401 Authentication required | Explicit disabled 404 |
| `/api/omni/resolve?source=101KKS&url=...` | HTTP 400 Unsupported or invalid source URL | Explicit disabled 404 |

### Interpretation

- The live Worker still runs **17.23.0**, while current main is **17.24.0**. A successful health check proves service/database reachability, not source/deployment parity.
- The public sitemap remains the legacy five-URL document and includes the rights-gated `/omniportal` route. The current static sitemap endpoint is missing from production.
- The OmniPortal page remains publicly indexable. Its status and search APIs still answer requests; the jobs API is merely authentication-gated, and the resolve API rejects the tested input. Neither 401 nor 400 is equivalent to the required disabled 404.
- These responses confirm a live source/runtime release drift and an unresolved rights-boundary issue. They do **not** prove that any unauthorized third-party chapter was imported or copied.
- The source's explicit disabled boundary must remain in force. Do not enable or expand OmniPortal, and do not use this discovery as permission to access or import third-party content.

### Required release gate

1. Reconcile the exact current deployment workflow and required manual inputs.
2. Complete the documented remote read-only D1 inventory, migration/checksum reconciliation, backup and restore rehearsal, and production-shaped preflight required for the candidate release.
3. Obtain the explicit production release approval required by the workflow. This is a separate authorization; a generic request to "start development" is not deployment approval.
4. If and only if authorized, deploy the exact reviewed candidate, then run the existing post-deploy smoke checks.
5. Re-fetch the sitemap, robots, OmniPortal page and all OmniPortal APIs. The release passes only when sitemap index/static/dynamic outputs match source and every disabled OmniPortal surface returns the expected 404 without indexing or exposing connector metadata.

**Status:** Production release blocker reproduced on 2026-12-05. No production deployment or D1 mutation was attempted.


### Deployment workflow and migration-set reconciliation (2026-12-05)

Current-main source inspection after the live recheck found an additional release-safety dependency:

- Main package version: `17.24.0`.
- Main `migrations/` contains SQL migrations `0001` through `0011` only.
- Draft PR #384 carries the proposed canonical migration stack `0012` through `0050` and extensive associated governance/tests/tooling; it is not merged.
- The current manual `.github/workflows/deploy.yml` requires `confirm_production_deploy == 'true'`, recognizes production schema marker `16.64.0` (plus a narrowly checked legacy `16.12.1` compatibility case), and applies only migrations `0009`–`0011`.
- The separate `production-schema-preflight.yml` is read-only and inventories live schema/tables/columns. It does not reconcile or apply the unmerged 0012–0050 stack.

**Release decision:** do not dispatch the production deployment workflow for the current candidate. The workflow's schema baseline/migration set and the proposed canonical migration stack must be reconciled into one reviewed release plan. Do not merge or execute the 158-file PR #384 as-is. No deployment workflow was dispatched and no D1 query, mutation or migration was executed during this inspection.

Safe order:
1. Run the existing explicitly read-only production schema preflight and retain its artifact.
2. Reconcile the actual production applied migration state and checksums with current main and the candidate migration set.
3. Update the deployment and post-deploy workflows on a reviewed branch so source version, schema marker, migrations, sitemap and OmniPortal shutdown checks describe one coherent release.
4. Run exact-head CI, production-shaped migration tests, and backup/restore rehearsal.
5. Obtain the separate explicit production release approval only after every required gate passes.

The fact that production currently serves an older Worker is not permission to bypass these gates.
