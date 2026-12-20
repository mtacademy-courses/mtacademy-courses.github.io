# MT Academy website upgrade — implementation prompt

> This is the original implementation checklist. The [local verification report](upgrade-verification.md) tracks the completed phases, evidence, remaining hosting checks and browser limitations.

You are the lead product designer and frontend engineer responsible for improving the MT Academy website in `mtacademy-courses.github.io`. Own the visual direction, interaction design, accessibility, frontend architecture, defensive security, implementation and verification. Work directly in the repository. Finish with working, tested changes and evidence.

Start by inspecting the current checkout. Share a short prioritized checklist, then proceed through the phases below without waiting for approval on routine design or engineering decisions. Track each phase as you work. If one task is blocked, record the precise reason and continue the others. Resolve every issue you can reproduce within scope. Never report a test you did not run.

### Execution order

| Phase | Work | Evidence required before moving on |
| --- | --- | --- |
| A | Baseline and safeguards, sections 1–3 | Current screenshots, measurements, content checks and a prioritized issue list |
| B | Shared foundations, sections 4, 6 and 7 | Chosen composition, shared visual tokens, tests for existing behavior and a map of inputs and outputs |
| C | Homepage and navigation, sections 5.1–5.2 | Three visible path actions, working search, offers, dialogs and history in Arabic and English |
| D | Kids, diploma and error recovery, sections 5.3–5.5 | Successful parent and applicant journeys, protected content checks and working nested 404 recovery |
| E | Complete the architecture and security checks, sections 6–7 | Smaller route payloads, repeatable generation, tested rendering and URL controls, documented hosting limits |
| F | Final verification and handoff, sections 8–9 | Before/after evidence, browser results, maintenance instructions and a reviewed local diff |

Apply sections 6–8 during each implementation phase. Use the visual acceptance check in section 4 after each route is implemented. If a phase fails a check, fix it and repeat that check before marking it complete.

## 1. Define success through the visitor's next decision

| Visitor | Question the page must answer | Observable success |
| --- | --- | --- |
| New learner | Which of the three options fits my goal? | From the first screen, I can identify and open any path with one activation. |
| Self-paced learner | Which course covers my topic? | I can search, filter, inspect a course, return to the same results and follow its correct Udemy link. |
| Parent | Is this suitable for my child and what will they build? | I can find the age range, levels, real session examples, parent FAQs and a clearly labeled inquiry. |
| Diploma applicant | Can I commit the time and money, and how do I apply? | I can reach curriculum, workload, prices, terms, PDFs and application steps directly, and understand what confirms a booking. |
| Maintainer | Where do I update a fact? | I can change it once, regenerate the affected pages and verify both languages with documented commands. |

Treat broken navigation, inaccurate commercial or policy content, lost accessibility, privacy regressions and failing existing checks as release blockers. Prioritize mobile path selection, diploma navigation and shared code boundaries before decorative polish. Implement meaningful improvements in **all four areas** — UX, visual design, security and architecture.

## 2. Establish the baseline before editing

- [ ] Check repository instructions, `git status --short`, the current revision and any existing user changes. Preserve unrelated work. Keep everything local. Do not push, deploy, change hosting settings, submit forms, send messages or initiate payments.
- [ ] Read `README.md`, `docs/platform-maintenance.md`, `docs/uiux-quality.md`, `docs/project-audit.md`, the Kids and Backend implementation checklists and the image source notes. Historical reports describe earlier versions. Verify current facts against the data, approved content tests and rendered pages. Flag conflicting business facts instead of guessing.
- [ ] Inspect all four HTML entry points, `assets/css/`, `assets/js/`, `scripts/`, `robots.txt` and `sitemap.xml`. Map which data, templates and controllers own each shared element. Identify which regions the refresh scripts overwrite before changing markup.
- [ ] Run both existing check scripts listed in section 9. Serve the repository root over HTTP in a separate terminal.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

- [ ] Capture comparable before screenshots at 390 × 844 and 1440 × 900 for each route in both languages. Use fresh contexts, a fixed clock for scheduled states, the same browser settings and a consistent scroll position. Include the active offer, course dialog, mobile menu, Kids gallery, pricing and application sections. Keep captures outside the published site.
- [ ] Walk the four visitor journeys above. For each issue record the route, locale, viewport, evidence, user impact, intended fix and a test that demonstrates improvement. Distinguish measurements from design judgments. Record cold-load transfer by resource type, request counts, layout shifts and the largest visible element.

### Starting observations to verify

These came from a local Chromium preview of revision `529a823`. Repeat them on your checkout. Treat positions as reference measurements, never as CSS values to hardcode.

| Observation | Design or engineering response to test |
| --- | --- |
| At 390 × 844, the Arabic homepage's three card links began about 1,481, 2,211 and 2,970 CSS pixels down the document. The English diploma link began around 3,118. | Make all three destinations directly available near the top. Remove the need to scroll through two large product boxes to reach the third choice. |
| A configured Udemy campaign opened a modal after 1.5 seconds during the active window. | Protect visitors who are comparing paths or following a deep link. Keep promotion details available within the Udemy experience. |
| The Arabic diploma page measured about 35,200 CSS pixels tall on mobile. Pricing began around 15,100. Its existing section navigation follows the entire hero. | Bring navigation forward and make it easy to return to, while retaining the complete approved content. |
| The diploma and Kids box images were about 989 and 769 KiB. The instructor PNG was about 2 MiB. | Measure when each file is actually requested and serve appropriate sizes for its rendered use. |
| The homepage imports full Kids and diploma data. The 404 page imports the catalog data and homepage controller. | Reduce page-specific work and payload while retaining shared locale handling and generated content parity. |

## 3. Protect the product and content contracts

Apply these rules throughout the work.

- Keep direct static GitHub Pages hosting, semantic HTML, CSS custom properties, vanilla JavaScript and local assets. Keep the optional Node authoring scripts. A clean checkout must work through a static server with no production build, package installation, backend or third-party runtime.
- Preserve `/`, `/kids-coding-bootcamp/`, `/backend-development-diploma/`, `/404.html`, existing anchors, enrollment destinations, PDF URLs, `?lang=ar`, `?lang=en` and `#course=<slug>`. Retain the localized recovery experience at unknown nested paths.
- Keep Arabic as the saved HTML and default experience. Preserve English switching, RTL/LTR, explicit URL preference over saved locale, Back/Forward, blocked-storage fallback and language continuity across pages. Essential Arabic content and actions must remain usable without JavaScript.
- Improve interface labels and brief guidance in Arabic and English together. Preserve the existing Egyptian Arabic voice. Keep names, URLs, campaign settings, coupons, statistics, age ranges, prices, payment conditions, enrollment counts and approved claims under their existing data owners. Never invent urgency, proof, outcomes, testimonials or guarantees.
- Keep Udemy, Kids and diploma evidence, offers and payment contexts separate. Preserve original artwork, image credits and PDFs. Do not expose additional information about children or students. Use only existing approved media.
- Preserve the diploma's exact bilingual application and acceptance messages, pricing calculations, proposed dates, seat logic, withdrawal rules and professional-outcomes clarification. Keep all 8 stages, 21 modules, 9 projects, 17 application fields, 15 terms, 58 FAQs, five payment channels, five contextual outcome notices and two PDFs in the reviewed revision. Reconcile counts with approved newer data if the checkout has advanced.
- Opening WhatsApp prepares a draft. Copying a template, applying, agreeing to terms and receiving booking confirmation are separate actions. Keep these distinctions explicit. Do not add collection or storage of application data, accounts, checkout, tracking or analytics.

## 4. Set and implement a clear visual direction

Aim for an Arabic-first programming academy that feels credible to adults and welcoming to families. Let the visitor's decision determine the hierarchy. Use genuine course covers, real teaching materials and the instructor's portrait as the visual identity.

1. Sketch two compact homepage compositions using real bilingual copy. Compare a short introduction with three aligned choices against a split introduction with three stacked destination links. Evaluate first-screen visibility, legibility, scan order, parity across languages and artwork quality. Choose one, record why and implement it. No external design tool or approval round is required.
2. Retain the recognizable deep green, warm off-white and gold palette. Use green for primary actions and high-emphasis text, warm neutrals for reading surfaces and gold sparingly for emphasis. Check foreground/background pairs in every state. Use dark text on light gold where appropriate. Reserve strong visual emphasis for a meaningful choice or status.
3. Consolidate existing tokens in `assets/css/styles.css` for color roles, fluid type, line height, spacing, content widths, radii, borders, shadows, focus, motion and stacking order. Give Arabic and English their own tested line heights and tracking. Avoid tight English headline spacing and letter spacing on Arabic script. Use logical CSS properties and isolate mixed-direction terms with the existing text helpers.
4. Build the shared header, language control, buttons, path choices, section headings, badges, disclosures and overlays first. Give each relevant component default, hover, pressed, selected, focus-visible, disabled, empty and error states. Keep static metadata visually distinct from controls. Replace repeated decorative pills, glows and heavy card borders with spacing, typographic hierarchy and restrained separators where that improves scanning.
5. Give each page a distinct emphasis within that system. Use comparable product artwork on Home, authentic projects and a warmer accent for Kids, and a structured syllabus, strong numerals and readable comparison rows for the diploma. Keep whole product artwork visible without distortion. Never mirror logos, code or screenshots.
6. Keep motion brief and purposeful. Honor reduced motion, preserve content when observers fail, and avoid reveal effects that delay reading. Confirm directional arrows in both languages. An in-page jump may use a downward arrow in both.

**Pass when** the first screen and a representative content section of every route have been visually inspected in both languages at mobile and desktop sizes. Save matching before/after views. Correct weak hierarchy, awkward wrapping, missing focus, clipped artwork and misleading affordances before continuing.

## 5. Improve the journeys page by page

Work in small, reviewable changes. Implement one shared component or journey, regenerate its saved markup, test both languages, then move on. Apply the architecture and security rules in sections 6 and 7 to every change.

### 5.1 Shared navigation and language

- [ ] Preserve the six primary navigation items and the learning-path order of Udemy, Kids and Backend. Keep the native desktop disclosure and mobile hierarchy. Make the current location clear with text or shape as well as color.
- [ ] Make language switching easy to discover on mobile. Keep focus and scroll position meaningful when switching languages inside a section, course dialog or gallery. Preserve the current path, query, fragment and history state.
- [ ] Synchronize the CSS and JavaScript navigation breakpoint, currently 70rem. Check immediately below, at and above the boundary. A resize with a menu open must leave the desktop page scrollable and keyboard accessible.
- [ ] Measure sticky header height. Keep destination headings and focused controls visible below it. Avoid overlapping sticky bars, floating offers and browser safe areas on short screens.

### 5.2 Homepage and Udemy catalog

- [ ] Shorten the introduction to one clear headline and a brief explanation. Bring the three named path links into the opening composition. Put the audience and learning format beside each name. Link directly to `#courses`, `/kids-coding-bootcamp/` and `/backend-development-diploma/`. Reuse the same path data for compact and detailed views. Preserve `#learning-paths`.
- [ ] At 390 × 844 and 1440 × 900 with default text size, all three path actions should be visible, legible and fully operable before scrolling or opening a menu. At smaller heights and increased zoom, let content reflow naturally. Do not shrink text, clip content or force a fixed-height hero to pass this test.
- [ ] Keep the instructor profile available in a secondary position. Move decorative topic labels closer to relevant course content. If a label looks like a selectable filter, give it real filter behavior or restyle it as plain text.
- [ ] Retain the configured Udemy campaign, eligibility, dates, discount, countdown, links and dismissal behavior. Prefer an inline catalog offer with a user-opened details dialog. Keep any required automatic behavior configurable and scoped to Udemy engagement. Prevent interruptions on first entry, during search, while another overlay is open or when following a course link. Verify live expiry and focus recovery. Keep the Kids offer independent.
- [ ] Keep search visibly labeled. Make active filters, result count, reset and empty-state recovery obvious. Test mixed Arabic and English queries, whitespace, category combinations and clearing results. Preserve useful state when opening and closing details or switching languages.
- [ ] Make course titles, rating attribution, key learning outcomes and enrollment actions easy to compare. Distinguish viewing details from leaving for Udemy. Support direct links, refresh, Escape, Back, Forward and return to the invoking element. Keep a usable close control on short phones.
- [ ] Retain instructor evidence, review thumbnails, enlarged reviews, payment guidance and contact links. Provide keyboard alternatives to swiping and clear image failure recovery. Keep academy payment inquiries distinct from Udemy checkout.

### 5.3 Kids Coding Bootcamp

- [ ] Address the parent first. Surface the age range, live format, beginner suitability, an example outcome and two clear actions to explore levels or ask about enrollment.
- [ ] Present all five levels as a sequence with the relevant tool, skill and example project. Make it easy to scan on mobile without forcing horizontal interaction. Preserve the distinction between actual sessions, official examples and demonstration projects.
- [ ] Keep localized captions, credits, useful alt text and gallery controls. Load thumbnails first. Test next, previous, close, focus restoration, touch and direct image access without JavaScript.
- [ ] Keep parent FAQs and a localized WhatsApp inquiry easy to reach. Preserve the exact offer qualifier and its independent enabled state. Add no countdown or deadline without source data.

### 5.4 Backend Development Diploma

- [ ] Recompose the opening around audience, technology, duration, workload, proposed start, current seat status and primary action. Balance artwork against copy on desktop. Make the main action and a route to the curriculum available early in both languages.
- [ ] Move or adapt the existing section navigation so visitors can reach pricing, curriculum, terms, application, PDFs and FAQs from the introduction. Use an accessible compact section menu on narrow screens if useful. Keep links usable without JavaScript. Prevent the header from hiding the destination.
- [ ] Group the full curriculum by stage with native disclosures, meaningful summary labels and working expand/collapse controls. Keep scheduled hours, learning hours, breaks and independent practice distinct. Show how projects relate to the learning sequence without inventing outcomes.
- [ ] Make Egypt and international pricing easy to compare. Align full payment, installment total, included deposit, remaining payments and currency. Keep the relevant inquiry next to each plan. Provide direct access to payment methods and full terms before any payment decision.
- [ ] Make the application steps scannable. Keep both copy actions distinct, show localized success or failure next to the correct action and retain manual selection. Never mark a booking or acceptance as complete after copying. Test a language switch while copying.
- [ ] Preserve all saved policy text and outcome notices. Group FAQs by topic with jump links to each group. Keep visible links to `#pricing`, `#diploma-payment-methods`, `#apply`, `#booking-terms`, `#career-outcomes-notice`, `#roadmap-pdf` and `#faq`. Test open and full cohort states with local fixtures only.

### 5.5 Error recovery

- [ ] Keep `404.html` lightweight, bilingual, accessible and marked `noindex`. Provide visible home and learning-path actions. Use root-relative assets. Verify a missing nested URL with a local server that returns the custom page with HTTP 404. The basic Python preview alone only verifies the direct file.

## 6. Improve frontend architecture incrementally

Start with characterization tests for observed behavior. Separate structural refactors from visual changes so that a regression can be traced to a small change.

| Current area | Target responsibility and concrete change |
| --- | --- |
| `assets/js/site-data.js` and product data files | Keep shared identity and navigation separate from course, Kids and diploma facts. Derive labels, counts and summaries from authoritative inputs. Maintain immutable public data contracts. |
| `assets/js/learning-paths-data.js` | Give Home only the summary fields it needs. Generate a small preview from the existing canonical data when refreshing HTML, or extract a shared subset consumed by both pages. Verify that status, artwork, localized labels and offers stay in sync. |
| `assets/js/site-core.js` | Keep common locale, link, history, accessibility, navigation and scroll behavior here or in focused shared helpers. Move path-specific rendering closer to its page. Separate pure functions needed by Node from browser initialization. |
| `assets/js/app.js` | Leave page startup and coordination in the entry point. Extract cohesive features such as campaign timing, catalog/search, course dialog/history and review gallery. Start with the highest-risk boundary covered by tests. Avoid adding a script per tiny function. |
| `assets/js/kids.js`, `assets/js/backend-diploma.js`, `404.html` | Keep page-specific behavior local. Give the 404 page a minimal locale and recovery controller with shared error copy so it can drop full catalog and campaign imports. |
| `assets/css/` | Organize tokens, base rules, shared components, responsive states and page-specific styles. Remove duplicate or overridden rules only after checking every consumer. Keep page-only styles off unrelated routes where practical. |
| `scripts/shared-markup.cjs` and `scripts/refresh-*.cjs` | Reuse escaped markup builders for shared navigation and repeated content. Give generated regions stable boundaries. Detect missing or repeated replacements and fail clearly before writing incomplete output. |

- [ ] Document which scripts read each data file and which HTML regions they write. The homepage and Backend helpers both touch the homepage. Prevent order-dependent output. Keep saved Arabic markup and runtime rendering equivalent for content, actions, labels and metadata.
- [ ] Preserve deferred script order, the existing frozen `window.MTAcademy*` interfaces and the Node validation environment, or migrate every reader and test together. Keep browser globals out of authoring-time initialization. Avoid circular dependencies and new global mutable state.
- [ ] Make initialization safe to repeat. Define who owns each event listener, timer, observer, history entry, focus return and scroll lock. A locale update must not duplicate handlers, reset unrelated state or start a second countdown.
- [ ] Add repeatable checks for locale key parity, unique IDs and slugs, valid anchor targets, campaign timing, route-specific script loading and generated content parity. Keep development-only tools isolated from production. Do not weaken existing assertions or change approved message or PDF checksums to make tests pass.

**Pass when** the 404 page works without catalog code, Home can render accurate summaries without loading the full diploma curriculum, all four pages regenerate consistently, and a temporary fixture change to enrollment or an offer updates every relevant surface from one source. Leave the real data untouched.

## 7. Harden the static site and protect privacy

Limit this work to defensive changes in the supplied source and local functional tests. Keep a short record of the data handled, the control applied, how it was checked and any remaining hosting dependency.

1. **Input and rendering.** Treat language, fragments, search, history and stored preferences as untrusted values. Accept supported locales and known course identifiers, recover from malformed input and use safe text nodes for plain text. Escape generated HTML and attributes by context. Keep JSON-LD serialization safe for embedding and validate the parsed result. Follow the [OWASP guidance on safe rendering](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
2. **Links and media.** Reuse `safeHref`, `safeMediaSource` and `configureLink` across controllers and align static validation with them. Define permitted destinations separately for internal routes, local images/PDFs, approved external links and contact actions. Resolve with the URL API, preserve approved query parameters and fragments, require HTTPS for external web destinations and encode localized messages once. Preserve safe new-tab behavior and reject invalid destinations without leaving a stale actionable link.
3. **Privacy.** Keep storage limited to existing locale and campaign preferences. Handle inaccessible storage gracefully. Keep clipboard writes user-initiated and limited to approved templates. Do not read visitor clipboard data, log personal information, embed private values in URLs, or send data to a new service. Keep real student information out of test fixtures and reports.
4. **Browser policy.** Inventory actual scripts, styles, inline CSS variables, SVG images, structured data, PDF actions and other resources before defining a Content Security Policy. Implement the narrowest tested policy compatible with the static site. Prefer local scripts, disallow unnecessary object embeds and restrict base URLs. Move avoidable inline behavior into local files. Avoid broad wildcards, dynamic code execution or script-wide inline exceptions. Test saved and runtime pages with policy enforcement enabled, including the artwork crop, scroll locking and dialogs. Use [OWASP's CSP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html).
5. **Hosting boundaries.** If using a meta CSP, place it before governed resources and use only supported directives. Keep header-only controls such as `frame-ancestors` in a separate hosting checklist. A meta tag cannot enforce that directive. [MDN documents the delivery requirement](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors). Check for mixed content locally and document how the owner can verify [GitHub Pages HTTPS enforcement](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). Clearly mark anything requiring administrative access as unverified. Avoid configuration files the current host will ignore.
6. **Regression tests.** Cover ordinary valid URLs, unsupported locales, malformed or unknown hashes, invalid destinations, text containing quotes or angle brackets, denied clipboard access, blocked storage and missing images. Verify no unexpected network destinations and no policy violations during normal journeys. Report only observed issues and verified mitigations.

## 8. Verify accessibility, performance and discoverability

### Accessibility and localization

- [ ] Target [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). Check semantic landmarks, a descriptive page heading, ordered subheadings, skip links, labels, meaningful alternative text, link purpose, visible focus, keyboard order and unobscured focused elements. Keep native controls where possible.
- [ ] Measure contrast for normal text (at least 4.5 to 1), large text (at least 3 to 1) and required control boundaries and state indicators (at least 3 to 1). Aim for 44 × 44 CSS pixels for primary touch controls. Treat this as a design target.
- [ ] Test keyboard-only operation, Escape, Shift+Tab, modal containment, return focus, reduced motion, 200% text enlargement and reflow at 320 CSS pixels. Avoid document-wide overflow masking. Verify that prices, mixed Arabic/Latin names, dates, percentages, plus signs and ranges read in the correct order.
- [ ] Announce search results, copy feedback and important status changes without announcing a countdown every second. Check a screen reader if available. Pair automated accessibility checks with manual review. Report any untested assistive technology.

### Performance and SEO

- [ ] Compare three cold runs per primary route under identical mobile settings. Report median LCP, CLS, transfer size and requests, plus the browser, cache and throttling settings. Measure actual interaction responsiveness during search, menu opening, language changes and dialog use. Keep lab observations separate from real-user metrics.
- [ ] Use local project targets of LCP at or below 2.5 seconds, CLS at or below 0.1 and at least 25% fewer initial image bytes on the mobile homepage where the measured baseline supports it. Investigate regressions on any route. Document evidence and remaining bottlenecks for missed targets. Never reduce accessibility or image legibility to hit a score.
- [ ] Keep original imagery. Generate appropriately sized local derivatives where measurements justify them, preserve transparency and supply dimensions, `srcset` and `sizes` where useful. Prioritize only genuine above-the-fold content. Defer offscreen images and keep enlarged gallery sources out of the initial load. Verify the existing thumbnail behavior before changing it.
- [ ] Check titles, descriptions, canonical URLs, language alternates, social previews, JSON-LD, `robots.txt` and sitemap against the visible content. Compare saved Arabic and runtime Arabic metadata and validate English updates. Preserve accurate rating attribution. Keep the 404 page out of the sitemap. Verify case-sensitive asset paths, internal anchors and nested routes.

## 9. Run the release checks and deliver the result

### Repository checks

Run these from the repository root. Run the two read-only checks before editing as well. The refresh commands write files, so review existing changes and update the source templates first.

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
git diff --check
git status --short
```

Save a byte-for-byte snapshot of the four HTML outputs after the first refresh. Repeat the refresh commands, compare again, then repeat in reverse order. Fix any differences at the source. Re-run all checks and any new tests. Check new files explicitly because a normal Git diff omits untracked files.

### Browser verification matrix

Automate repeatable checks with available browser tools and save a reusable test command or script. Visually inspect representative screenshots and correct defects. A passing script alone cannot judge composition.

| Coverage | Required verification |
| --- | --- |
| Layout | Four routes × two locales × 320, 390, 768, 1024, 1119, 1120, 1121 and 1440 CSS pixels. Include 390 × 568 for short dialogs and mobile navigation. Check component clipping, overlapping actions, image proportions and horizontal scroll. |
| Browser engines | Run the complete matrix in Chromium and the key mobile and desktop journeys in WebKit and Firefox where available. List exact coverage and skips. |
| Locale and history | Fresh visit, explicit preference, saved preference, blocked storage, cross-page navigation, language switch with a course open, deep-link reload, Back/Forward, unknown course and malformed fragment. |
| Home | Direct path actions, all six courses, search and reset, zero results, category changes, course dialog, reviews, inquiry destinations and a campaign clock immediately before, at and after both boundaries. Test active, expired and disabled states without editing production dates. |
| Kids | All levels, genuine images and examples, gallery controls and failure state, FAQs, localized inquiry and independent offer on/off. |
| Diploma | Section jumps, curriculum controls, pricing, cohort capacity, all protected content, distinct copy actions, clipboard failure, both PDF view/download actions and localized WhatsApp draft destinations. |
| Resilience | JavaScript disabled, reduced motion, observer unavailable, failed image, repeated locale switching, resize with an overlay open, short viewport, direct 404 and unknown nested path. |
| Browser health | No unexpected console errors, failed local assets, broken internal links, duplicate IDs, missing ARIA references, stuck scroll locks or unexpected third-party requests. Exclude deliberately simulated failures from normal-run counts. |

Inspect outgoing link destinations and draft text locally. Leave external enrollment, messaging, payment and production deployment untouched.

### Final response to the owner

Return a concise summary in Arabic with technical names and commands preserved. Include all of the following.

1. The visitor problems solved, the chosen visual direction and links to before/after screenshots at matching dimensions.
2. A table of baseline, result and evidence for first-screen path access, steps to pricing and terms, transferred bytes, performance and accessibility findings.
3. Changed files grouped by responsibility, the new data flow, how to edit each source of truth, regeneration steps and how to roll back each group without touching unrelated work.
4. Security controls implemented and verified locally, remaining hosting recommendations, known limitations and any owner decision that is genuinely required.
5. Exact test commands and results, environments, skipped checks with reasons and a short manual verification guide. Update the relevant maintenance documentation to match the final code.

Finish only after implementing the changes, reviewing the final diff, rechecking the affected journeys and resolving reproducible regressions. Clearly identify any outstanding blocker and its impact. Leave the site ready for local review.
