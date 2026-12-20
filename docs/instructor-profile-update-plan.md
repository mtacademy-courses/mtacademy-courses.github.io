# MT Academy | Bilingual instructor profile update

## Assignment for the implementation agent

You are the frontend engineer and bilingual content designer working in `mtacademy-courses.github.io`. Update Mohamed Tamer’s instructor profile throughout the existing MT Academy courses website. Implement the changes, regenerate the saved pages, test the results and provide local evidence. Start with a short checklist and continue through every phase. Do not stop after producing a proposal.

A prospective learner should immediately understand who Mohamed is, what he teaches and which figures refer to his teaching or mentorship. A parent should quickly find his experience teaching children. A Backend applicant should understand his engineering and mentoring background without confusing past achievements with results for this diploma.

Keep the work local. **Do not stage, commit, push, deploy, edit the mentorship website, send messages or submit forms.** Preserve all pre-existing tracked and untracked work, including the current UI, architecture and security improvements. Do not reset the repository, switch branches or replace the working tree with HEAD.

## Phase 1 — Establish the baseline and scope

- [ ] Read repository instructions, `README.md`, `docs/platform-maintenance.md` and `docs/upgrade-verification.md`. Run `git status --short` and `git diff --stat`. Record the starting state and preserve a working-copy snapshot of files you intend to change, including untracked files, outside the published site.
- [ ] Serve that snapshot locally. Capture the current instructor sections in Arabic and English at 390 × 844 and 1440 × 900. Include the expanded Home biography. Use the working copy as the baseline because it contains local improvements.
- [ ] Find references to the instructor in the data, templates, controllers, saved Arabic markup, accessible names, metadata, JSON-LD, current documentation and tests. Search for raw numbers, comma-formatted values, Arabic and English labels and references to the diploma being in progress. Classify each match before editing.
- [ ] Run the available content and generation checks before changing anything. Record unrelated baseline failures separately.

**Source priority.** The owner-provided facts below are authoritative. The [mentorship website](https://mtacademy-mentor.github.io/) is a secondary reference for the profile, naming and supplied assets. If it returns older follower counts, use the values below. Read it only as reference material. Do not import its booking flows, campaign, rankings, pricing, scripts or tracking. No scraping or live data fetches should run on the courses site.

## Phase 2 — Lock the approved facts

Use the following facts in both languages. Preserve the difference between exact counts, lower bounds and a decimal rating.

| Fact | Approved value | Presentation rule |
| --- | --- | --- |
| Name | Mohamed Tamer / محمد تامر | Keep the existing portrait and personal LinkedIn destination. |
| Professional role | Software Engineer, Software Engineering Consultant & Mentor | Include consulting explicitly in the professional headline. |
| Software development | More than 8 years | Use `8+` for compact displays. |
| Previous employer | 3 years as a Software Engineer at Elsewedy Electric | Clearly describe a former position. |
| Leadership | Founder & CEO of MT Software Solutions and MT Academy | Use both brand names in full. |
| Udemy teaching | More than 4 years | Keep this separate from total engineering experience. |
| Udemy students worldwide | `21,707+` | Preserve the thousands separator and trailing plus. |
| Udemy reviews | `750` | Exact count. Link to the approved ratings page below. |
| Education | Holds a postgraduate diploma in Computer Science | Use completed language everywhere. Do not infer a graduation date or a higher degree. |
| Certifications | Oracle Cloud Infrastructure (OCI) in 2023 and 2025, and ITIL® v4 | Keep both OCI years and the registered mark. Do not invent credential levels or IDs. |
| Mentorship | Helped more than 160 mentees make real progress in their careers across 14+ countries | Use `160+` and `14+`. Do not promise employment, promotion, salaries or guaranteed results. |
| Mentee rating | `5.0` | Label it “Mentee rating” / “تقييم المشاركين في الإرشاد التقني”. Preserve the trailing zero. No plus suffix, invented review count or assumed denominator. |
| LinkedIn followers | `37,000+` | Supersedes `35,000+`. |
| Facebook followers | `46,000+` | Supersedes `43,000+`. |
| Children’s education | Kids Coding Bootcamp Instructor and Trainer | Mention this explicitly on the Kids page and in the full profile. |
| AI training | Software Engineer for AI Training | Do not infer an employer or a particular AI product. |
| Community | Founder of Giza Kotlin User Group | Preserve the group’s exact name. |
| Technical publishing | Technical content creator on YouTube and technical articles writer | Keep both formats visible in the full profile. |

The approved review URL is [Mohamed Tamer’s Udemy reviews](https://www.udemy.com/user/mohamed-tamer-15/#ratings). Preserve the `#ratings` fragment.

### Evidence boundaries

- The current site also has a separately maintained `participantReviewsAtLeast` field. Its value happens to match the mentee count. Keep it independent. Never use it as the sample size for the 5.0 rating. Preserve existing evidence under its own unambiguous label when displayed.
- A mentee rating belongs only to the mentorship experience. Never use it as an academy, Udemy, Kids, Backend or individual course rating. Do not add `AggregateRating` or fictitious review markup.
- Keep existing individual course ratings, learner reviews, enrollment figures and program-specific claims intact. Respect previous approved background details that remain compatible with this update. Do not infer the diploma’s awarding institution from an older in-progress sentence.
- Preserve the date and context of historical reports. Update current maintenance instructions and live text that still describe old facts.

**Exit check.** Create a short mapping from each fact above to its data owner, visible placement and verification method. Confirm that every fact has a place without requiring every page to repeat the full profile.

## Phase 3 — Centralize the data before changing the layout

1. Inspect `assets/js/site-data.js` and keep `window.MTAcademySite.instructorProfile` as the shared source. Preserve its frozen interface, existing URLs and field names used by other pages. Use the current naming conventions for new fields.
2. Set `statistics.linkedinFollowersOver` to `37000` and `statistics.facebookFollowersOver` to `46000`. Retain `professionalYearsOver = 8`, `udemyLearnersOver = 21707`, `udemyReviewCount = 750`, `mentorshipTraineesOver = 160` and `mentorshipCountriesOver = 14`.
3. Add explicit fields for the three years at Elsewedy Electric, the four-plus years teaching on Udemy, and the mentee rating. Store numeric facts as numbers. Format the rating with exactly one decimal place, for example `Number(value).toFixed(1)`. Keep lower-bound formatting separate from exact counts.
4. Keep shared credentials and organization names in the shared profile where reused. Keep page-specific descriptions in the appropriate localized data files. Derive repeated numbers and years from the same facts. Avoid adding long biographies to the tiny 404 controller or the path preview.
5. Inspect `assets/js/courses-data.js` for formatted totals, `instructor.headline`, summary paragraphs, biography and labels. Update Arabic and English together. Keep the same keys and matching array lengths for the two languages.
6. Inspect `initInstructorStats` in `assets/js/app.js`. It currently selects direct `strong` children and uses integer formatting. Opt only genuine counters into integer animation. Keep `5.0` static and accessible throughout loading, scrolling, reduced motion and repeated locale changes. Do not animate an exact rating through invented intermediate values.
7. Inspect the Home template and `scripts/refresh-homepage.cjs`. The biography uses numbered `data-config-text` bindings. Adding an item to a data array alone may leave it invisible. Generate the relevant paragraphs from the arrays or synchronize every binding and test the counts. Ensure old paragraphs disappear when copy is shortened.
8. Use the project’s existing text rendering, HTML escaping, safe URL checks and bidirectional text helpers. Keep the site static and dependency-free at runtime. No new remote scripts, libraries, persistent storage or build requirements.

**Exit check.** In a temporary copy only, change one follower count and one mentorship value, regenerate the pages and confirm every intended display follows its source in both languages. Leave the real values unchanged.

## Phase 4 — Write and present the profile

### 4.1 Homepage — `/#instructor`

Keep the academy’s green, gold and warm neutral palette, original portrait, personal LinkedIn link and the current three-path introduction. Limit the visual changes to the instructor area. Place the name first, then a short professional identity, a concise impact statement, the evidence and an accessible full-bio disclosure.

Use the following copy as an editorial starting point. Substitute the shared values in production. Preserve the meaning when adapting line breaks or shortening a label.

**English headline**

> Software Engineer | Former Software Engineer at Elsewedy Electric | Founder & CEO | Udemy Instructor | Software Engineering Consultant & Mentor | Postgraduate Diploma in Computer Science | ITIL® v4 | Technical Writer

**Arabic headline**

> مهندس برمجيات | عملت سابقًا في السويدي إليكتريك | مؤسس ومدير تنفيذي | مدرّس على Udemy | استشاري وموجّه في هندسة البرمجيات | دبلومة دراسات عليا في علوم الحاسب | ITIL® v4 | كاتب مقالات تقنية

**English introduction**

> I’m Mohamed Tamer, a software engineer with more than 8 years of experience in software development. I’m the founder and CEO of MT Software Solutions and MT Academy.
>
> I’ve helped more than 160 mentees across 14+ countries make real progress in their careers.

**Egyptian Arabic introduction**

> أنا محمد تامر، مهندس برمجيات بخبرة أكتر من 8 سنين في تطوير البرمجيات، والمؤسس والمدير التنفيذي لـ MT Software Solutions وMT Academy.
>
> ساعدت أكتر من 160 شخص في 14 دولة على الأقل يحققوا تقدّم حقيقي في مسارهم المهني من خلال الإرشاد التقني.

**Layout and copy requirements**

- Split the headline into naturally wrapping groups where appropriate. On mobile, prioritize engineering, consulting, mentorship and teaching. Put secondary credentials in the expanded biography if necessary. Avoid a wall of separators, tiny type, sideways scrolling and clipped names.
- Present the six owner-requested highlights with concise labels. Group `160+` mentees, `14+` countries and `5.0` mentee rating together. Place `21,707+` Udemy students with the linked `750` Udemy reviews. Show the two updated social follower counts together. Use a compact layout with meaningful reading order and distinct labels.
- Keep the separate participant review figure in supporting evidence if already shown. Leave the 750 link visible and keyboard accessible. Give users clear platform attribution before they follow an external link.
- Use the existing full-bio disclosure for deeper context. Cover employment duration, both founder roles, teaching experience, mentorship, the completed Computer Science diploma, both OCI years, ITIL® v4, Kids training, AI training, the Kotlin community, YouTube and technical writing. Keep relevant prior engineering and open-source experience. Organize by topic and avoid repeating the same statistics in every paragraph.
- Use “I hold a postgraduate diploma in Computer Science” and “حاصل على دبلومة دراسات عليا في علوم الحاسب” or fluent equivalents. Remove obsolete wording such as “currently pursuing” and “أدرس حاليًا” specifically where it concerns this diploma.
- Keep the expanded state, focus and reading position usable when switching language. Preserve the existing focus areas and links. Ensure the full essential Arabic biography remains available with JavaScript disabled.

### 4.2 Kids Coding Bootcamp — `/kids-coding-bootcamp/`

Update the localized `instructor` copy in `assets/js/kids-data.js` and inspect `scripts/refresh-kids-page.cjs`. Speak directly to parents. Keep the instructor description short and practical.

> Mohamed Tamer is a software engineer, founder and CEO of MT Academy, and the instructor and trainer for Kids Coding Bootcamp. He helps children turn their ideas into games, websites and apps through live, guided practice.

> محمد تامر مهندس برمجيات، ومؤسس ومدير تنفيذي لـ MT Academy، ومدرّس ومدرّب برنامج Kids Coding Bootcamp. في الحصص المباشرة، بيساعد الأطفال يحوّلوا أفكارهم لألعاب ومواقع وتطبيقات خطوة بخطوة.

Preserve the parent inquiry, five levels, session examples, offer, credits, accessibility labels and all existing safeguards for children’s information. Do not attribute professional mentorship ratings to children’s classes.

### 4.3 Backend Development Diploma — `/backend-development-diploma/`

Inspect the localized `mentor` objects, derived `mentor.experience` and `mentor.stats` in `assets/js/backend-diploma-data.js`, plus the corresponding markup in `scripts/refresh-backend-page.cjs`.

- Lead with software engineering, consulting, the previous role at Elsewedy Electric, and professional mentorship. Explain how Mohamed supports study and practice in the existing program.
- Retain the existing distinction between prior teaching and mentorship figures and the diploma’s enrollment or outcomes. Keep the 750-review link. The 5.0 figure may appear here only if it has an explicit mentorship-only label and the existing attribution remains visible. Otherwise keep it on Home.
- Protect all application and acceptance templates, pricing, installment calculations, workload, dates, seat counts, terms, FAQs, outcome notices, downloads and WhatsApp drafts. The instructor’s completed qualification and the diploma being sold must remain unmistakably separate.

### 4.4 Brand references and metadata

The owner supplied [MT Software Solutions artwork](https://mtacademy-mentor.github.io/assets/images/preview/MT-Software-Solutions.webp) and [MT Academy artwork](https://mtacademy-mentor.github.io/assets/images/preview/MT-Academy.webp).

- Inspect the two assets before deciding how to use them. They are image URLs. Never treat them as company homepages. Prefer existing matching local assets. If appropriate, use the supplied artwork as compact, secondary brand identifiers near the founder statement.
- For artwork used in production, verify content type, dimensions and visual quality, store it locally and provide dimensions and correct alt treatment. Use empty alt text when adjacent text already identifies a decorative logo. Preserve proportions, transparency and original marks. Never mirror the logos in RTL.
- Avoid hotlinking or weakening the existing CSP. If an image is unavailable or unsuitable, keep the organization names in live text and report that decision. Preserve the portrait as the main visual.
- Update existing profile-related metadata only where it contains changed facts. Validate JSON-LD, localized descriptions, canonical URLs and language alternates. Do not create new rating claims, guessed social links or external destinations.

## Phase 5 — Regenerate, inspect and protect the current implementation

Work from the repository root. Inspect the refresh scripts before using them. The Kids and Backend writers also invoke the Home writer. Keep one owner for each generated region. Never edit generated `assets/js/path-preview.js` by hand.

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

- [ ] Inspect all four saved HTML outputs and the generated preview. Compare against the pre-task working snapshot. Repeated and reversed regeneration must produce byte-identical saved content. The 404 route and unrelated product sections should have no unnecessary changes.
- [ ] Extend `scripts/check-site.cjs` or add a focused Node test for the approved values, exact versus lower-bound formatting, rating precision, localized biography coverage, correct link destinations and the absence of obsolete education language. Check rendered output as well as the raw source.
- [ ] Check for stale follower values in all current profile data, generated HTML and active maintenance references. Avoid blind global replacements. Ensure no English or Arabic profile still claims the diploma is underway. Verify the existing participant-review field remains independent.
- [ ] Update the current instructor facts and maintenance instructions in `README.md` and `docs/platform-maintenance.md`. Document where to edit a fact, what to regenerate, and how to test it. Preserve unrelated history and approved checks.

## Phase 6 — Test the complete experience

Follow `docs/upgrade-verification.md` for the existing isolated browser tooling. Keep test dependencies outside the published site. Add instructor-specific assertions to `scripts/check-browser.cjs` before running the complete suite. Use the appropriate local Playwright installation for each engine.

```sh
NODE_PATH="$QA/node_modules" node scripts/check-browser.cjs chromium
NODE_PATH="$QA/webkit/node_modules" node scripts/check-browser.cjs webkit
```

Define `QA` using the setup instructions in the verification guide. Run Firefox where available. Report any launch failure and continue with the remaining engines. Do not disable platform security to make a test pass.

| Area | Required coverage |
| --- | --- |
| Routes and languages | Home, Kids and Backend in `?lang=ar` and `?lang=en`. Smoke-test 404 recovery. For a deep link use `/?lang=en#instructor`. |
| Responsive layout | Inspect 320, 390, 768, 1024, 1119, 1120, 1121 and 1440 CSS pixels. Include a short phone viewport and portrait-to-landscape rotation. Capture matching before/after shots at 390 × 844 and 1440 × 900. |
| Profile interactions | Open and close the biography with pointer, touch and keyboard. Switch language while expanded. Scroll away and return. Check that no content duplicates, no focus is lost and no sticky header covers the title. |
| Numeric accuracy | Verify the six highlights, exact 750 link, `5.0` precision, separate participant count and correct `+` placement on first paint, after animations and after repeated language changes. Test normal and reduced motion. |
| Arabic and English | Read the actual rendered text. Check mixed Arabic and Latin text, brand names, decimal point, comma grouping, OCI years, ITIL® and numbers. Use LTR isolation where necessary. Check for awkward line breaks and truncated labels. |
| Accessibility | Inspect heading order, contrast, meaningful names, keyboard focus, disclosure state, image alternatives, 200% text enlargement and 320px reflow. Run automated checks on the collapsed and expanded instructor sections. Resolve new issues. |
| Resilience and privacy | Confirm the saved Arabic content with scripts disabled, blocked storage, slow or failed image behavior, local media and no new third-party requests. Check security policy and console errors. Inspect external hrefs locally without initiating contact. |
| Regression | Verify all three path actions remain visible at the original acceptance sizes. Check search, course details, Kids gallery, diploma navigation, both PDFs and protected documents. Compare homepage transfer and layout stability before and after. |

Fix reproducible defects, rerun affected checks and inspect the final screenshots. Never report an unexecuted check as passed. Distinguish device emulation from physical devices and automated accessibility checks from manual assistive-technology validation.

## Phase 7 — Deliver the local result

Provide a concise Arabic handoff with the following evidence.

1. Summarize the visible changes to Home, Kids and Backend. Include the final English and Arabic introduction and a before/after table for the figures and qualification status.
2. List the edited data owners, templates, generated outputs, tests and documentation. Explain any brand artwork decision, skipped item or source discrepancy.
3. Link to the matching mobile and desktop screenshots for both languages, including the expanded biography. Keep evidence outside the published website.
4. Report exact validation commands, pass/fail counts, browser versions, remaining limitations and any performance change.
5. Review the final diff against the starting working copy. Confirm that previous local changes remain intact and no staging, commit, push, publication or external transaction occurred.

**Definition of done.** All owner-supplied facts are represented accurately in both languages, each claim is attributed to the correct context, the saved Arabic and runtime versions agree, the profile is readable at the required sizes, and all available checks have been executed with actual evidence.
