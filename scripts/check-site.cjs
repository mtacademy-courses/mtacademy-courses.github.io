/** Dependency-free checks. All mutation tests run in an isolated temporary copy. */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { escape, protect, replaceOnce } = require('./shared-markup.cjs');
const root = path.resolve(__dirname, '..');
const read = (name, dir = root) => fs.readFileSync(path.join(dir, name), 'utf8');
const routes = [
  'index.html',
  'kids-coding-bootcamp/index.html',
  'backend-development-diploma/index.html',
  '404.html',
];
const window = {};
for (const file of [
  'site-core',
  'site-data',
  'courses-data',
  'kids-data',
  'backend-diploma-data',
  'learning-paths-data',
  'promotion',
]) {
  vm.runInNewContext(read('assets/js/' + file + '.js'), { window, URL, Set }, { filename: file });
}
const {
  MTAcademySite: site,
  MTAcademyCore: core,
  MTAcademyData: catalog,
  MTAcademyPromotion: promo,
} = window;
const config = catalog.siteConfig;
const unique = (list) => assert.equal(new Set(list).size, list.length);
function parity(ar, en, key = '') {
  assert.equal(typeof ar, typeof en, key);
  if (ar && typeof ar === 'object') {
    assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort(), key);
    for (const k of Object.keys(ar)) parity(ar[k], en[k], key + '.' + k);
  }
}
for (const record of [
  site,
  config,
  window.MTAcademyKids,
  window.MTAcademyBackend,
  window.MTAcademyPaths,
  ...catalog.courses,
  ...config.paymentMethods,
]) {
  parity(record.translations.ar, record.translations.en);
}
for (const key of ['id', 'slug']) {
  unique(catalog.courses.map((course) => course[key]));
  assert.ok(catalog.courses.every((course) => course[key]));
}
for (const course of catalog.courses) {
  assert.ok(core.safeHref(course.enrollmentUrl, site.siteUrl));
  assert.equal(new URL(course.enrollmentUrl).hostname, 'www.udemy.com');
}
console.log('PASS bilingual keys, course identifiers and enrollment destinations');

const campaign = { ...config.promotion, enabled: true };
const start = Date.parse(campaign.startsAt),
  end = Date.parse(campaign.endsAt);
for (const [instant, expected] of [
  [start - 1, 'upcoming'],
  [start, 'active'],
  [start + 1, 'active'],
  [end - 1, 'active'],
  [end, 'expired'],
  [end + 1, 'expired'],
]) {
  assert.equal(promo.getState(campaign, instant).state, expected);
}
assert.equal(promo.getState({ ...campaign, enabled: false }, start).state, 'disabled');
for (const delta of [{ discountPercent: 101 }, { startsAt: 'bad date' }, { endsAt: campaign.startsAt }]) {
  assert.equal(promo.getState({ ...campaign, ...delta }, start).state, 'invalid');
}
for (const href of ['http://example.org', '//example.org', 'https://example.org', 'file:///page', '  ']) {
  assert.equal(core.safeHref(href, site.siteUrl), '');
}
for (const href of ['#courses', '/?lang=en#courses', site.contact.whatsapp, site.contact.enrollmentUrl]) {
  assert.equal(core.safeHref(href, site.siteUrl), href);
}
assert.equal(core.safeMediaSource('https://example.org/picture.webp', site.siteUrl), '');
assert.equal(escape('A & "B" <C>'), 'A &amp; &quot;B&quot; &lt;C&gt;');
assert.throws(() => replaceOnce('xx', /x/, 'ok'));
assert.throws(() => replaceOnce('xx', /y/, 'ok'));
console.log('PASS campaign boundaries, URL and markup guards');

const documents = routes.map((file) => read(file));
const idSets = documents.map((html) => {
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  unique(ids);
  return new Set(ids);
});
for (const [i, html] of documents.entries()) {
  assert.equal(protect(html, core), html);
  for (const [, sources] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const item of sources.split(',')) {
      const [url, width] = item.trim().split(/\s+/);
      assert.ok(core.safeMediaSource(url, site.siteUrl), url);
      assert.match(width, /^[1-9]\d*w$/);
      assert.ok(fs.existsSync(path.join(root, url)), url);
    }
  }
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<link'));
  assert.doesNotMatch(html, /\s(?:style|on\w+)="/i);
  if (i !== 3) {
    const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/s)[1]);
    assert.ok(schema['@graph'].length);
    for (const lang of ['ar', 'en', 'x-default']) assert.ok(html.includes('hreflang="' + lang + '"'));
  } else assert.ok(html.includes('content="noindex"'));
  for (const [, raw] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const url = new URL(raw, new URL(routes[i], site.siteUrl));
    if (url.origin !== new URL(site.siteUrl).origin || url.pathname.startsWith('/assets/')) continue;
    const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(routes.includes(target), raw);
    if (url.hash) assert.ok(idSets[routes.indexOf(target)].has(url.hash.slice(1)), raw);
  }
}
assert.doesNotMatch(documents[0], /src="[^"]*(kids-data|backend-diploma-data)\.js"/);
assert.doesNotMatch(documents[3], /src="[^"]*(app|courses-data|promotion|reviews)\.js"/);
const expectedPages = routes.slice(0, 3).flatMap((file) => {
  const canonical = new URL(file.replace(/index\.html$/, ''), site.siteUrl).href;
  return [canonical, canonical + '?lang=en'];
});
const published = Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
assert.deepEqual(published.sort(), expectedPages.sort());
assert.ok(!read('sitemap.xml').includes('404.html'));
const courseList = documents[0].match(/<div class="noscript-courses">([\s\S]+?)<\/ul>/)[1];
assert.deepEqual(
  Array.from(courseList.matchAll(/href="([^"]+)"/g), (match) => match[1]),
  Array.from(catalog.courses, (course) => escape(course.enrollmentUrl))
);
assert.ok(read('robots.txt').includes(site.siteUrl + 'sitemap.xml'));
console.log('PASS script scope, static policy, schema, unique IDs, routes and anchors');

// Keep the approved profile separate from course ratings and program enrollment.
const profile = site.instructorProfile;
const facts = profile.statistics;
const expected = {
  professionalYearsOver: 8,
  elsewedyYears: 3,
  udemyTeachingYearsOver: 4,
  menteeRating: 5,
  udemyLearnersOver: 21707,
  udemyReviewCount: 750,
  linkedinFollowersOver: 37000,
  facebookFollowersOver: 46000,
  mentorshipTraineesOver: 160,
  mentorshipCountriesOver: 14,
  participantReviewsAtLeast: 160,
};
for (const [key, value] of Object.entries(expected)) assert.equal(facts[key], value, key);
assert.deepEqual(Array.from(profile.ociCertificationYears), [2023, 2025]);
assert.ok(Object.isFrozen(facts) && Object.isFrozen(profile.organizations));
assert.equal(profile.udemyRatingsUrl, 'https://www.udemy.com/user/mohamed-tamer-15/#ratings');
assert.equal(config.instructorProfile.menteeRating, '5.0');
for (const locale of ['ar', 'en']) {
  const bio = config.translations[locale].instructor;
  const copy = [bio.headline, ...bio.summary, ...bio.biography].join(' ');
  for (const item of [
    'MT Software Solutions',
    'MT Academy',
    'Kids Coding Bootcamp',
    'Giza Kotlin User Group',
    'YouTube',
    'ITIL® v4',
    'Oracle Cloud Infrastructure',
    '2023',
    '2025',
    'Udemy',
  ])
    assert.ok(copy.includes(item), item);
  assert.match(
    copy,
    locale === 'ar'
      ? /حاصل على دبلومة دراسات عليا في علوم الحاسب/
      : /hold a postgraduate diploma in Computer Science/
  );
  assert.match(copy, locale === 'ar' ? /تدريب الذكاء الاصطناعي/ : /AI training/);
  assert.match(copy, locale === 'ar' ? /السويدي إليكتريك/ : /Elsewedy Electric/);
  assert.match(copy, locale === 'ar' ? /أكتر من 4 سنين/ : /more than 4 years/);
  assert.match(bio.menteeRatingLabel, /Mentee|الإرشاد التقني/);
  assert.doesNotMatch(copy, /currently pursuing|أدرس حالي/);
  const mentor = window.MTAcademyBackend.translations[locale].mentor;
  assert.equal(mentor.stats.find((x) => x.href === profile.udemyRatingsUrl).value, '750');
  assert.ok(!mentor.stats.some((x) => x.value === '5.0'));
}
for (const html of documents) assert.doesNotMatch(html, /35,000\+|43,000\+|أدرس حالي/);
for (const key of ['summary', 'biography']) {
  const rows = Array.from(
    documents[0].matchAll(new RegExp('data-config-text="instructor\\.' + key + '\\.(\\d+)"', 'g')),
    (m) => Number(m[1])
  );
  assert.deepEqual(rows, Array.from(config.translations.ar.instructor[key].keys()));
}
console.log('PASS bilingual instructor facts, completed education, precise rating and biography bindings');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'academy-check-'));
try {
  const outputs = [...routes, 'assets/js/path-preview.js'];
  for (const dir of ['scripts', 'assets/js'])
    fs.cpSync(path.join(root, dir), path.join(tmp, dir), { recursive: true });
  for (const route of routes) {
    fs.mkdirSync(path.join(tmp, path.dirname(route)), { recursive: true });
    fs.copyFileSync(path.join(root, route), path.join(tmp, route));
  }
  const refresh = (name) =>
    execFileSync(process.execPath, ['scripts/refresh-' + name + '.cjs'], { cwd: tmp });
  const order = ['homepage', 'kids-page', 'backend-page'];
  for (const run of [order, order, [...order].reverse()]) {
    run.forEach(refresh);
    for (const file of outputs) assert.ok(read(file, tmp) === read(file), 'Rebuild drift in ' + file);
  }
  const model = 'assets/js/backend-diploma-data.js';
  const max = window.MTAcademyBackend.plan.cohortCapacity.max;
  fs.writeFileSync(
    path.join(tmp, model),
    read(model).replace(/registeredStudents: \d+/, 'registeredStudents: ' + max)
  );
  refresh('backend-page');
  for (const page of [routes[0], routes[2]])
    assert.ok(read(page, tmp).includes('data-offering-status="full"'));
  assert.ok(
    read('assets/js/path-preview.js', tmp).includes(window.MTAcademyBackend.translations.en.statusLabels.full)
  );
  const kids = 'assets/js/kids-data.js';
  fs.writeFileSync(
    path.join(tmp, kids),
    read(kids).replace(/promotion: \{ enabled: (true|false)/, 'promotion: { enabled: false')
  );
  refresh('kids-page');
  const fixture = { ...window };
  vm.runInNewContext(read('assets/js/path-preview.js', tmp), { window: fixture });
  assert.equal(fixture.MTAcademyPaths.kids.promotion.enabled, false);
  console.log('PASS repeated and reversed generation, full cohort and independent Kids offer fixtures');
  // Only edit the isolated source, then exercise both generated and runtime consumers.
  const source = 'assets/js/site-data.js';
  const alternate = read(source)
    .replace(/"linkedinFollowersOver": \d+/, '"linkedinFollowersOver": 38123')
    .replace(/"mentorshipTraineesOver": \d+/, '"mentorshipTraineesOver": 172');
  fs.writeFileSync(path.join(tmp, source), alternate);
  refresh('backend-page');
  const changed = read('index.html', tmp);
  assert.match(changed, /38,123\+/);
  assert.match(changed, /172\+/);
  assert.match(changed, /totalParticipantReviews" dir="ltr">160\+/);
  assert.match(read(routes[2], tmp), /172\+/);
  const context = {};
  for (const file of ['site-core', 'site-data', 'courses-data', 'backend-diploma-data']) {
    vm.runInNewContext(read('assets/js/' + file + '.js', tmp), { window: context, URL, Set });
  }
  for (const lang of ['ar', 'en']) {
    const sourceConfig = context.MTAcademyData.siteConfig;
    assert.equal(sourceConfig.instructorProfile.totalLinkedInFollowers, '38,123+');
    assert.match(sourceConfig.translations[lang].instructor.summary.join(' '), /172/);
    assert.ok(context.MTAcademyBackend.translations[lang].mentor.stats.some((s) => s.value === '172+'));
  }
  console.log('PASS isolated follower and mentorship changes propagate without changing participant reviews');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
