# Shared platform maintenance

See [the latest verification and handoff](upgrade-verification.md) for the current script map, rebuild order, browser matrix and hosting boundaries. Older measurements below refer to the October 2026 revision.

## Instructor evidence

Maintain `MTAcademySite.instructorProfile` in `assets/js/site-data.js`. The current owner-supplied figures take precedence over older figures on external pages. The website requires no live profile feed.

| Fields under `statistics` | Approved value | Consumer |
| --- | --- | --- |
| `professionalYearsOver`, `elsewedyYears`, `udemyTeachingYearsOver` | 8+, 3, 4+ | Home summary and full bio, engineering experience on Backend |
| `mentorshipTraineesOver`, `mentorshipCountriesOver` | 160+, 14+ | Home and Backend mentorship evidence |
| `menteeRating` | 5 displayed as 5.0 | Home mentorship row only |
| `udemyLearnersOver`, `udemyReviewCount` | 21,707+, 750 | Home and Backend. The exact review count uses `udemyRatingsUrl` with its fragment. |
| `linkedinFollowersOver`, `facebookFollowersOver` | 37,000+, 46,000+ | Home social statistics |
| `participantReviewsAtLeast` | 160+ | Separate feedback count in the extended biography. Its relationship to the mentee rating sample is unknown. |

Use the profile’s `organizations` for MT Software Solutions and MT Academy, and `ociCertificationYears` for 2023 and 2025. The completed Computer Science postgraduate diploma and ITIL® v4 are in the localized Home biography. Keep that personal qualification separate from the Backend program for sale. The rating must keep one decimal place. Only mark lower-bound counters with `data-count-up`. Preserve LTR number isolation in Arabic and the trailing plus for lower bounds.

- Home uses `assets/js/courses-data.js` for both languages, including summary, biography, credentials, community work and the separate stats labels. `scripts/refresh-homepage.cjs` regenerates the paragraphs from both arrays using the saved Arabic strings and indexed bindings. Maintain matching locale keys and lengths.
- Kids uses `assets/js/kids-data.js` for parent-facing teaching context. Backend uses `assets/js/backend-diploma-data.js` for professional experience and attribution. Do not attach mentoring outcomes to new programs or individual courses.
- The portrait remains the main visual. The owner supplied the [MT Software Solutions](https://mtacademy-mentor.github.io/assets/images/preview/MT-Software-Solutions.webp) and [MT Academy](https://mtacademy-mentor.github.io/assets/images/preview/MT-Academy.webp) artwork. The original 192 × 192 WebP files are local in `assets/images/brand`. Their accessible names come from the founder statement adjacent to them. The logos are decorative, unlinked and lazy-loaded.
- After approved changes run the [synchronization commands](#synchronize-saved-arabic-content) and the [browser suite](upgrade-verification.md#repeat-the-checks). Update the profile expectations only when a new figure is explicitly approved. The check uses a temporary copy to verify that follower and mentee edits propagate independently of participant reviews. Open `/?lang=ar#instructor` and `/?lang=en#instructor`, expand the biography and toggle the language while reading the education paragraph. Verify rating precision with motion enabled and at 200% text.

## Global navigation

Shared Arabic/English `primaryNavigation`, `learningNavigation` and `learningOverviewLabel` in `site-data.js` own the global hierarchy:

1. Home.
2. Learning paths: Udemy, Kids, Backend.
3. Instructor.
4. Udemy reviews.
5. Payment.
6. Contact.

Desktop uses a native `details`/`summary` disclosure with an overview link and the three path links. It works with keyboard and without JavaScript. Shared JavaScript adds Escape, outside-click and focus-out closing. Mobile presents the same ordered group expanded within the existing menu. It remains scrollable on short screens. Choosing a language closes the mobile menu and restores focus, following the existing behavior.

`sharedNavigationConfig` in `site-core.js` converts homepage destinations into local hashes only on the homepage; inner routes use root destinations. English cross-route links explicitly carry `?lang=en`. Current route links use `aria-current="page"`; current homepage/local sections use `location`. A normal CSS active background replaces the previous position-dependent navigation pill. Active sections are tracked with a passive requestAnimationFrame-throttled scroll handler using the measured header height and a document-bottom correction.

The shared breakpoint remains 70rem (1120px) in CSS and JavaScript. Resizing to desktop closes the mobile menu, clears scroll lock and restores focus to visible content, even when CSS has already blurred the hidden mobile controls. Switching back returns disclosure focus to the mobile toggle. The Udemy offer is inline in the catalog. Its details open on request by default. `initHeaderMotion` measures header height and sets `--header-height` for menu positioning and anchor scroll padding.

Kids Levels, Our sessions and FAQs remain available in a separate localized page-local shortcut bar. Footer destinations share the same site hierarchy.

`scripts/shared-markup.cjs` generates static navbar/footer markup for all three routes. It is an authoring helper only, not a production dependency.

## Motion

All three controllers use `initMotionSystem` and `initHeaderMotion` from `site-core.js`. A singleton reveal observer prevents duplicate ownership; a WeakSet prevents repeat registration. Reveal timing, interaction timing, counter timing, easing, distance and stagger are owned by CSS tokens in `styles.css`.

Current defaults: micro 150ms, component 240ms, reveal 420ms, counter 620ms, reveal distance .65rem, stagger 35ms capped at three steps. Relevant JavaScript cleanup delays read the same duration tokens through `motionDuration`.

Content is visible by default; the reveal animates from partial opacity with a small vertical shift when observed. No observer or JavaScript failure can leave reveal targets hidden. Page-specific Kids/Backend entrance animations and homepage ambient loops/extra nested staging were removed. `prefers-reduced-motion` disables shared reveals and gives final counter values immediately. Switching the preference while the page is open reveals all registered content and finishes counters.

Promotional timing and campaign dates are not animation durations and remain unchanged.

## Payment information

`MTAcademyData.siteConfig.paymentMethods` in `courses-data.js` now contains six methods, preserving the previous four in their original order and adding Western Union and bank transfer.

The two added cards describe academy payment arrangements and have localized inquiry actions through the existing WhatsApp contact. Each message names the requested method; opening a link does not send the message automatically. Existing manual-method cards also have inquiry links. Direct Udemy purchases still use Udemy checkout and course links.

Bank account, beneficiary, recipient, IBAN/SWIFT, country, fees, currencies and processing-time details were not supplied and are not invented. Contact is used to obtain transfer instructions. The Backend page uses WhatsApp to arrange booking/payment and publishes its separately owned program prices. There is no automated checkout or transfer processor.

The new 720 × 420 SVG assets are simple original transfer/bank illustrations, not official payment-provider logos. They live under `assets/images/payment/` with lowercase filenames.

## Synchronize saved Arabic content

After editing shared facts/navigation, localized content or payment methods, run:

```bash
node scripts/refresh-homepage.cjs
node scripts/refresh-kids-page.cjs
node scripts/refresh-backend-page.cjs
node scripts/check-backend-content.cjs
node scripts/check-asset-paths.cjs
node scripts/check-site.cjs
```

The homepage helper owns the saved Home and 404 bindings, path cards, instructor facts, payment cards, metadata and generated path summary. Both program helpers invoke it after regenerating their own pages. The optional image helper and browser tests use development packages outside the site. GitHub Pages serves the saved files directly.

Verify idempotence, both locales, widths around 1120px, keyboard/focus behavior, reduced motion, no-JavaScript content, course dialogs/history, Kids gallery and image paths before publishing. Source changes do not publish the site automatically.

## Historical verification from October 2026

- 48 browser check groups passed: 42 responsive route/locale combinations (three routes × two languages × 320, 390, 768, 1024, 1119, 1120 and 1440px), plus breakpoint focus/scroll-lock handling, section navigation, saved Arabic without JavaScript, normal/reduced motion, missing-observer fallback and existing course/gallery/FAQ/404 interactions.
- No uncaught JavaScript errors, failed HTTP asset responses, broken images or horizontal/header overflow were observed in these checks. Desktop/mobile screenshots of navigation, statistics, instructor evidence and payments were inspected.
- A separate check using October 9, 2026 verified the active Udemy promotion popup, normal-motion menu overlap handling and instructor biography disclosure with normal/reduced motion.
- Translation field parity passed. The six original course objects, Udemy campaign, Kids facts/levels/sessions/promotion, Backend plan/visual/status and four original payment definitions match the pre-update snapshot. Instructor statistics intentionally changed.
- All 14 JS/CJS files passed syntax checks; all three authoring helpers were idempotent; 165 asset references matched exact tracked Git paths; sitemap XML parsing and `git diff --check` passed.

These are local implementation checks, not a deployment or an external payment transaction.

## UI/UX maintenance

See `uiux-quality.md` for the subsequent layout and usability refinement, baseline observations and additional verification. Shared FAQ styling and heading/focus tokens live in `styles.css`. `technicalTextParts` in `site-core.js` is also used by static authoring helpers to preserve readable technical names in Arabic text. `refresh-homepage.cjs` now synchronizes the 404 recovery copy as well as the homepage.

The original Udemy campaign panel appears inside its catalog section; the shared header's existing throttled update hides the floating flag while the homepage hero is in view. Campaign dates and promotion behavior remain separately owned by the campaign data/controller.


## Audit fixes: locale history and saved metadata

`site-core.js` now preserves the visible language on public route links, including learning-path cards, brand links and instructor evidence links. This works when localStorage is blocked. Hash-only links keep their original section/course behavior. `saveLocale` records `__mtAcademyLocale` in the existing history state without removing the course dialog state; `initLanguageSwitching` restores the URL/history language on Back and Forward.

`buildOrganizationSchema` owns the shared organization identity for runtime and saved HTML on all three learning routes. `buildCatalogSchema` owns homepage course structured data; individual course ratings remain independent of instructor totals. `refresh-homepage.cjs` synchronizes Arabic title, descriptions, social metadata and JSON-LD, plus 404 title/description. The Kids and Backend generators use the shared organization builder too.

After editing relevant content, run all three refresh helpers, asset validation and syntax checks. A second run must leave all four saved HTML files unchanged. See `docs/project-audit.md` for the latest verified fixes.

## Backend registration update — 2026-10-19

The complete Backend landing page now publishes the supplied roadmap, projects, workload, graduation expectations and both pricing markets. Registration is open; February 2027 is a proposed start. `backend-diploma-data.js` owns program facts and translations; instructor evidence and contact identity remain shared. Native links serve both PDFs in `assets/documents/`. See `backend-implementation-checklist.md` for source coverage and current verification. Earlier verification snapshots above describe the October 9 baseline.

## Application and full terms

`backend-diploma-data.js` now owns a 17-field application template, 15 approved policy clauses, a separate acceptance message and 58 grouped FAQs in both languages. `bookingPolicy.refund` defines seven calendar days from receipt and the sending-date settlement cutoff; `bookingPolicy.latePayment` separately defines the seven-day due-date grace and written-notice condition. The complete terms are saved in HTML at `#booking-terms`; application instructions are at `#apply`.

Application submission alone reserves no place. Completed information, agreement, required payment and academy confirmation are all required for booking confirmation. Generic WhatsApp drafts contain no acceptance statement. The optional clipboard controls copy static templates only on click and give localized feedback; unsupported/denied clipboard access leaves the full text available for manual copying. There is no application form, personal-data persistence or automated message submission. Both original PDFs remain unchanged. The resources section links to the current instructions and terms.


## Career-outcomes clarification — 2026-10-20

`careerOutcomesNotice` in Backend diploma data owns the six approved bilingual paragraphs and contextual summaries. Clause 13 incorporates those paragraphs with the existing participation requirement; other clauses and the total of 15 remain intact. The full text is available at `#career-outcomes-notice`, with the original `#terms-participation` link preserved.

The Backend authoring helper reuses one callout renderer at five decision points (hero, instructor/reviews, graduation/career preparation, shared pricing and application). Five unique label IDs and ordinary links make the static notices accessible without JavaScript. They are not alerts, dialogs or overlays. Nine career-outcome FAQs reuse central summaries/paragraphs; the rights answer also links to withdrawal/refund terms. There are now 55 FAQs across five groups.

The existing controller already localizes the new bindings; no shared/controller changes are required. No acceptance wording, application message, payment rule or original PDF content changes. The homepage, Udemy and Kids content remain outside this update.

## Backend payment methods — 2026-10-20

The Backend pricing section now contains `#diploma-payment-methods`, after the shared career-outcomes notice and before the existing payment notes. `buildPaymentMethods` owns the five IDs and localized names, and derives the related FAQ answer from that list. The page has 56 FAQs. No provider accounts, payment links, fees, currencies or method-specific eligibility are asserted.

The authoring helper renders a semantic list of non-interactive tiles with decorative neutral SVGs. The Backend controller resolves the payment contact's `data-inquiry-key` through the existing content lookup and shared WhatsApp URL, preserving generic and pricing-plan drafts. A page-scoped initial-fragment correction waits for load/fonts/layout and cancels on visitor input; this addresses an existing first-English-visit heading offset without changing shared navigation. No new dependencies, checkout, form or production build step are required.

## Revised application and suitability review — 2026-10-23

The application now has 17 fields and five closing paragraphs in both languages. Existing field IDs are retained where their meaning still applies (`goal` and `commitment` included); five new IDs cover age, used technologies, actual experience, independent projects and professional links. A prompt may contain newline-separated options. The saved template and runtime text preserve them through safe text rendering and `white-space: pre-line`; clipboard content derives directly from the same prompts and paragraph properties.

The approved messages have exact SHA-256 checks, including numbering and line breaks, in the Backend content helper. The suitability and actual-experience FAQs reuse central application text; the information FAQ derives its count from the field array. Beginner and data-use answers are updated, with 58 FAQs total. The existing controller, WhatsApp drafts, separate acceptance message and all policy/payment/outcomes content remain unchanged.

Private mentorship is only a conditional suitability discussion for applicants with actual experience and specific goals. No age restriction, mandatory professional profile/project, new application form, automated screening, acceptance or service transfer is added. Current details are in the latest dated section of the implementation checklist; earlier verification records describe the versions tested at those dates.

## Backend enrollment and PDFs

Edit `plan.registeredStudents` in `assets/js/backend-diploma-data.js` when the academy updates enrollment. Use an integer from zero through `plan.cohortCapacity.max`. Visitors, downloads, applications and WhatsApp clicks never change this value. Remaining seats equal the planned maximum minus the registered count. Occupancy is the rounded percentage of that maximum. The 15–20 range is a planning estimate, so the page qualifies the number of remaining places. At capacity the badges show a full cohort and application calls to action switch to inquiries.

The `documents` object in the same file stores URLs, download filenames, page counts and byte counts. The two source files are:

- `assets/documents/mt-academy-backend-diploma-overview-roadmap.pdf`
- `assets/documents/mt-academy-backend-diploma-detailed-curriculum-36-weeks.pdf`

To replace a document, copy the approved PDF unchanged and update its metadata. For an additional file, add a new key in `documents` and matching bilingual `resources` entries for the title, short label, description and metadata. The generator builds a hero link and a card for each entry. Check the page count with `pdfinfo`, byte count with `wc -c` and checksum with `shasum -a 256`. Update the expected page count and SHA-256 in `scripts/check-backend-content.cjs` after verifying the source. The current page dictionary check assumes uncompressed page dictionaries.

Regenerate the saved Arabic page and check the result after either change.

```sh
node scripts/refresh-backend-page.cjs
node scripts/check-backend-content.cjs
node scripts/check-backend-content.cjs
node scripts/check-asset-paths.cjs
node scripts/check-site.cjs
git diff --check
```

Review both languages at `/backend-development-diploma/` and `/backend-development-diploma/?lang=en` before publishing. Check the hero, cohort, FAQ and `#roadmap-pdf` on narrow and wide screens. Verify that each download matches its source.
