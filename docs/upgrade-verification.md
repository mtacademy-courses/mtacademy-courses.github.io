# MT Academy upgrade and local verification

The comparison is against `529a823` on `main`. The implementation and QA outputs are local. The [original plan](mt-academy-upgrade-plan.md) records the scope. The figures here describe the measured working tree. They do not describe the deployed site.

## Decisions and evidence

| Priority | What the visitor encountered | Change and acceptance check |
| --- | --- | --- |
| 1 | All three Home actions were below the first viewport in both languages. An active Udemy campaign could interrupt the comparison. | Show all three choices together and make the entire surface of each link actionable. Check their lower edges and click targets before scrolling. Offer details open from the catalog by default. |
| 1 | Pricing and policy links followed a long diploma introduction. | Put both links in the persistent section navigation, with a native menu for the other sections. Check headings after jumps and preserve native navigation without scripts. |
| 1 | Switching language moved content and could leave controls hard to reach at larger font sizes. | Resolve locale before rendering where supported. Keep language switching available in the compact header and media dialogs. Test return focus, history, 200% text size and attempted switches during copying. |
| 1 | The HTML writers overlapped. Status, offer and link edits could drift. | Home has one writer. Read product configuration once at authoring time. Check repeated and reversed generation, the full-cohort fixture, an independent disabled offer, template equality and PDF bytes. |
| 2 | The Home and error routes loaded data for other pages. Oversized art accounted for most of the mobile homepage transfer. | Generate a compact preview, split page-specific styles and use 13 local responsive image variants. Verify actual downloaded sizes, image decoding and route-specific scripts. |
| 2 | Kids text contrast and a desktop language control failed automated checks. Enlarged reviews needed a keyboard-accessible scroll region. | Adjust text contrast, match accessible names to visible text, and give the enlarged review an explicitly labelled, focusable region. Test both directions of Tab and dismissal. |

### Visual composition

Two layouts were considered with the same content. A split layout puts the introduction beside a vertical list of three links on desktop. It uses less horizontal space for the choices and makes the longest English program name wrap beside the artwork. The selected layout puts the short headline above three equal choices, giving each cover a comparable area. At phone widths each becomes a horizontal row with a compact illustration. The tradeoff is a taller English third row. The lower edge still fits without a fixed hero height.

| Reading order | Arabic | English |
| --- | --- | --- |
| Introduction | اختر مسارك في البرمجة | Choose your coding path |
| Self-paced | كورسات Udemy | Udemy courses |
| Parent and child | برمجة الأطفال | Kids Coding Bootcamp |
| Live training | دبلومة تطوير Backend | Backend Development Diploma |

Green anchors the navigation and actions. Warm surfaces separate the parent journey. Gold marks a small number of offers and highlights. Original art, approved examples, attribution, pricing, dates and policies remain in their respective contexts. The diploma uses a separate numeric hierarchy for duration, seat counts, payment options and total installments.

### Comparison

The gallery is external to the published tree. It includes 50 matching screenshot pairs with Arabic and English views, the mobile menu, offer, catalog, course details, Kids gallery and levels, diploma pricing, application and curriculum, and the error route. The offer uses a fixed active date. Click either image in `comparison.html` for its native size.

| Measured item in CSS pixels | Before AR / EN | After AR / EN |
| --- | --- | --- |
| Bottom of third action at 390 × 844 | 3,018 / 3,166 | 741 / 750 |
| Bottom of third action at 1440 × 900 | 1,651 / 1,729 | 756 / 804 |
| First pricing link at 390 | 1,820 / 1,886 | 68 / 68 |
| First booking terms link at 390 | 1,347 / 1,413 | 68 / 68 |
| First pricing link at 1440 | 1,340 / 1,459 | 79 / 79 |
| First terms link at 1440 | 1,231 / 1,350 | 79 / 79 |

Previously, locating either link required scrolling before one activation. Each is now one activation from the initial diploma viewport. Content remains scrollable with larger text and on shorter screens.

### Cold mobile measurements

Chromium 151.0.7922.34, new context for each run, 390 × 844, DPR 1, local HTTP without network or CPU throttling. The median is taken separately for each metric across three runs. The desktop capture uses one 1440 × 900 run per language and route. The wall clock for the campaign was fixed at 2026-12-15 12:00 UTC. Performance timers ran normally. Observations were sampled 990 ms after load, before opening dialogs. The transfer column includes the initial document and loaded resources with browser-reported transfer overhead. The browser metrics files retain the HTML, CSS, JS, images and largest element separately.

| Route | Transfer bytes | Image bytes | Requests | LCP ms | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home AR | 2,716,502 → 490,191 | 2,232,875 → 158,839 | 21 → 23 | 80 → 72 | 0 → 0 |
| Home EN | 4,823,646 → 490,191 | 4,340,019 → 158,839 | 22 → 23 | 52 → 72 | 0.1464 → 0 |
| Kids AR | 397,107 → 344,603 | 175,506 → 175,506 | 10 → 10 | 56 → 72 | 0 → 0 |
| Kids EN | 397,107 → 344,603 | 175,506 → 175,506 | 10 → 10 | 60 → 60 | 0.0267 → 0 |
| Diploma AR | 1,477,335 → 446,700 | 1,036,994 → 52,150 | 9 → 9 | 56 → 88 | 0 → 0 |
| Diploma EN | 1,477,335 → 446,700 | 1,036,994 → 52,150 | 9 → 9 | 52 → 80 | 0.0165 → 0 |
| 404 AR | 306,272 → 105,613 | 23,950 → 23,950 | 7 → 6 | 20 → 24 | 0 → 0 |
| 404 EN | 306,272 → 105,613 | 23,950 → 23,950 | 7 → 6 | 20 → 24 | 0.0784 → 0 |

The Home image transfer fell by 92.9% in Arabic and 96.3% in English. Desktop Home transfer changed from 5,198,290 to 593,045 bytes in either language. English desktop Home CLS fell from 0.7977 to 0. Across the 16 route, locale and viewport samples the final measured CLS was zero.

For interaction timing, the test observes the input or click, waits for the expected DOM change, then samples the following animation frame. With normal motion at 390px the three-run medians in Arabic / English were 31 / 30 ms for the menu, 16 / 26 ms for switching language, 164 / 164 ms for filtered search and 20 / 20 ms for details. Search includes its short intentional transition. These measurements are specific to the tested controls and do not measure field INP.

Timing is a local lab observation. It does not predict field Core Web Vitals. Image derivatives and removing unrelated scripts account for most of the byte reduction. The extra small Home requests pay for independent features and initial art. Waiting for the last deferred controller can delay the first paint while preventing large language shifts. LCP also changed from introductory text to imagery on several routes. Review this tradeoff again on real network and CPU profiles.

## Maintenance and rollback

| Responsibility | Edit here | What to regenerate or revert together |
| --- | --- | --- |
| Shared identity, navigation, contact and error wording | `assets/js/site-data.js`, `assets/js/site-core.js`, `assets/css/styles.css`, `scripts/shared-markup.cjs` | All three refresh commands and all four HTML files. The shared writer owns navigation, HTML escaping, policy markup, language controls and portrait sources. |
| Home content and architecture | `assets/js/courses-data.js`, `assets/js/learning-paths-data.js`, `scripts/path-preview.cjs`, `scripts/refresh-homepage.cjs` and the static shell in `index.html` | The Home writer refreshes the path region, bindings, instructor, payment cards, metadata, structured data and no-script enrollment links. It also writes `assets/js/path-preview.js` and the shared bindings in `404.html`. Restore the generated files and writer together. |
| Home interaction and styles | `assets/js/app.js`, `promotion.js`, `reviews.js`, `assets/css/home.css` | Keep the Home script order and styles in sync. The catalog and course history stay together in the page controller. The campaign owns its timer. Reviews own their controls and lightbox. The shared core manages named scroll locks, locale preferences and navigation. |
| Parent journey | `assets/js/kids-data.js`, `kids.js`, `assets/css/kids-coding-bootcamp.css`, `scripts/refresh-kids-page.cjs` | Regenerate `kids-coding-bootcamp/index.html`. The writer calls the same Home writer to synchronize the independent offer. Preserve image credits. |
| Diploma | `assets/js/backend-diploma-data.js`, `backend-diploma.js`, `assets/css/backend-diploma.css`, `scripts/refresh-backend-page.cjs` | Regenerate `backend-development-diploma/index.html` and its Home status via the diploma writer. Keep the canonical data, approved PDFs and checks together. |
| Error recovery | `404.html`, `assets/js/not-found.js`, shared error wording | Refresh Home. Keep root-relative assets and noindex. Test a nested missing path with the browser harness. |
| Media | Original portrait, course and program art in `assets/images`, `scripts/generate-images.cjs` | Run the optional helper when art changes. Revert consumers and srcsets before removing their generated files. Leave the originals intact. |
| Verification | `scripts/check-site.cjs`, `scripts/check-browser.cjs`, `scripts/measure-browser.cjs`, README and maintenance notes | These are development files. They can be set aside independently of the deployed runtime. |

For a selective rollback, first save the current changes including untracked files somewhere outside the site. Compare each affected file with `git diff 529a823 -- path/to/file`. Use `git show 529a823:path/to/file` to inspect the prior source, then restore only the intended hunks and their dependent templates. Regenerate and rerun checks. For the original Home architecture, return the old CSS and controller imports along with the old markup before moving new feature files aside. Avoid resetting the whole working tree. Do not delete files still referenced by another group.

## Defensive checks and hosting boundary

| Data or behavior | Control and local evidence |
| --- | --- |
| Locale, fragments, search and history | Supported locale and known course matching, safe text rendering and guarded storage access. The browser suite exercises quoted input, mixed languages, malformed identifiers, Back/Forward and unavailable storage. |
| Saved content and runtime links | Escape generated text and attributes. Encode embedded JSON-LD and parse it during checks. Validate local images, local documents and approved HTTPS destinations. Verify that rejected replacements clear stale links. Preserve encoded query parameters, contact drafts and safe new-tab attributes. |
| Browser resource loading | A common meta CSP precedes resources on each route. Local scripts, styles and images are permitted. Other resources default to denied. Embedded objects, base changes and form submissions are disabled. The tests run with policy enforcement and fail on unexpected requests, page errors and HTTP failures. |
| Visitor privacy | Keep preference handling local. Clipboard tests use an isolated write mock, including denial and language changes. WhatsApp targets are inspected as drafts. No applicant details are collected, no clipboard data is read and no enrollment, payment or message is sent. |
| Publication controls | Hosting settings and live response headers were outside this local run. In GitHub Pages settings, check [Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). When response headers are configurable, verify CSP delivery and choose a framing policy such as `frame-ancestors 'none'` if no embedding is needed. [Framing policy needs an HTTP header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors). Review MIME types, `X-Content-Type-Options` and referrer behavior on the real host. No host changes were made. |

## Repeat the checks

Use Node 25.5.0 or a compatible modern Node release. Run from the repository root. The first block requires no third-party package. The three authoring commands rewrite the saved pages.

```sh
set -e
for file in assets/js/*.js scripts/*.cjs
do
  node --check "$file"
done
node scripts/refresh-homepage.cjs
node scripts/refresh-kids-page.cjs
node scripts/refresh-backend-page.cjs
node scripts/check-backend-content.cjs
node scripts/check-asset-paths.cjs
node scripts/check-site.cjs
git diff --check
git status --short
```

The optional QA dependencies belong outside the site. The browser runner owns an ephemeral loopback server with custom 404 responses. Its layout and journey subsets can be run by appending `layout` or `journeys` to an engine command.

```sh
QA="$(mktemp -d)"
npm install --prefix "$QA" --no-save playwright-core@1.62.1 axe-core@4.14.1 sharp@0.35.3
npm install --prefix "$QA/webkit" --no-save playwright-core@1.58.2
node "$QA/node_modules/playwright-core/cli.js" install chromium
node "$QA/webkit/node_modules/playwright-core/cli.js" install webkit
NODE_PATH="$QA/node_modules" node scripts/check-browser.cjs chromium
NODE_PATH="$QA/webkit/node_modules" node scripts/check-browser.cjs webkit
```

Use `NODE_PATH="$QA/node_modules" node scripts/generate-images.cjs` only when regenerating responsive variants. The site itself requires no install. For measurements, serve the current checkout in another terminal with `python3 -m http.server 8166 --bind 127.0.0.1`. Serve an isolated archive of revision `529a823` on port 8165 with the same server settings.

```sh
NODE_PATH="$QA/node_modules" node scripts/measure-browser.cjs http://127.0.0.1:8165 "$QA/baseline"
NODE_PATH="$QA/node_modules" node scripts/measure-browser.cjs http://127.0.0.1:8166 "$QA/final" --interactions --overlays
```

The comparison uses the December 2026 campaign dates in this revision. Revisit the fixed date, fixture values and catalog counts after an approved content change.

### Observed results

| Check | Result and scope |
| --- | --- |
| Chromium 151.0.7922.34 | 114 passed, 0 failed. 64 layout checks across four routes, both languages and widths 320, 390, 768, 1024, 1119, 1120, 1121 and 1440. Another 50 cover journeys and edge cases. |
| WebKit 26.0 | 66 passed, 0 failed. 16 layout checks at 390 and 1440 with the same 50 journey and edge cases. |
| Touch and rotation | Pixel 5 profile on Chromium, 393 × 727 at DPR 2.75. iPhone 13 profile on WebKit, 390 × 664 at DPR 3. Portrait and landscape included. A 25px footer overflow in the rotated Pixel profile was fixed by switching the intermediate layout to two columns. The profile tests are included in the browser totals. |
| Extra responsive sweep | 400 checks across 50 widths from 320 to 1920, four routes and both languages. No horizontal document overflow after two frames. The supplementary sweep is separate from the 180 browser cases. |
| Keyboard and accessibility | axe-core 4.14.1 with WCAG A and AA rules tagged through 2.2. The original 16 samples had 14 affected node occurrences across six page samples. The final 16 samples had zero reported violations. The additional 24 open menus, dialogs and galleries also returned zero after the enlarged review fix. Automated testing does not certify WCAG conformance. |
| Content and generation | 200 case-sensitive asset references passed. All saved outputs matched repeated and reversed refreshes byte for byte. Sitemap XML contained six localized entries and excluded the 404 route. Arabic metadata matched the saved pages. English updates were exercised. |
| Diploma contract | 8 stages, 21 modules, 9 projects, 17 fields, 15 clauses, 58 FAQs, 5 payment channels and 5 contextual outcome notices passed. Both approved bilingual templates and both original PDF fingerprints passed. PDF targets, local response type, suggested download names and downloaded bytes were checked. |
| Firefox | No passing result claimed. The cached installation and an isolated Firefox 153.0 build could not launch reliably. The macOS helper reported a sandbox extension operation was denied. Retest on a supported machine using `NODE_PATH="$QA/node_modules" node scripts/check-browser.cjs firefox` after installing its Playwright browser. |

Browser cases cover the 390 × 568 short view, the six catalog dialogs, mixed text and filter recovery, active and expired offers, independent disabled settings, live expiry, enrollment status, copy success and denial, route history, stored locale precedence, blocked storage, failed image recovery, disabled scripts, keyboard focus, 200% text, motion preferences and a missing nested path returning HTTP 404. Boundary checks exercise the millisecond before, at and after each campaign endpoint.

No physical handset, assistive screen reader or production network was used. WebKit coverage is engine-level emulation. Actual third-party checkout, message delivery, real coupon redemption and hosting headers remain unverified. All tests and screenshots use local content. No commit, push or publication is part of the verification.

## Manual review

1. Switch between `/?lang=ar` and `/?lang=en` at 390 × 844 and 1440 × 900. Open each path from the initial screen. Repeat at 320 pixels and 200% text with normal scrolling.
2. Search for `إتقان Oracle SQL`, clear, filter, try an empty result and reset. Open a course, change language, use Back, Forward and Escape. Follow the focus ring through the mobile menu and enlarged reviews. Confirm that the active offer stays in the catalog unless requested.
3. Open the Kids levels, session thumbnails, next/previous controls and parent FAQ. Inspect the inquiry draft without sending it.
4. Jump to pricing and terms from the diploma header. Compare both markets and installment totals. Expand the curriculum. Check each PDF. Try both copy buttons with and without permission. Copying must never indicate acceptance or booking.
5. Disable scripts and confirm Arabic paths, six course links, Kids images and diploma disclosures. Check recovery at `/404.html` and a nested missing route with the custom 404 server.
