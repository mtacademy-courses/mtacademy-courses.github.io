/** Local only. See docs/upgrade-verification.md for the optional Playwright setup. */
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const routes = {
  home: '/',
  kids: '/kids-coding-bootcamp/',
  backend: '/backend-development-diploma/',
  error: '/404.html',
};
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
};
const server = createServer(async (request, response) => {
  const route = new URL(request.url, 'http://localhost').pathname;
  const file = route.endsWith('/') ? route + 'index.html' : route;
  try {
    if (!route.startsWith('/assets/') && !Object.values(routes).includes(route)) throw Error();
    const content = await readFile(path.join(root, file));
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(content);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html' });
    response.end(await readFile(path.join(root, '404.html')));
  }
});
const engine = process.argv[2] || 'chromium';
const mode = process.argv[3] || 'all';
const widths = engine === 'chromium' ? [320, 390, 768, 1024, 1119, 1120, 1121, 1440] : [390, 1440];
const locales = ['ar', 'en'];
const pending = [];
let host;
let passed = 0;
let failed = 0;
function test(name, width, run, options = {}) {
  pending.push(async (browser) => {
    const p = await browser.newPage({
      viewport: { width, height: width < 800 ? 844 : 900 },
      reducedMotion: 'reduce',
      ...options,
    });
    const errors = [];
    p.setDefaultTimeout(4500);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text());
    });
    p.on('response', (r) => {
      if (r.status() >= 400 && !r.url().includes('/missing/')) errors.push(r.url());
    });
    await p.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === host) return route.continue();
      errors.push('Unexpected connection ' + route.request().url());
      return route.abort();
    });
    try {
      await run(p);
      assert.deepEqual(errors, []);
      passed++;
    } catch (e) {
      failed++;
      console.error('FAIL', name, e.stack.split('\n').slice(0, 9).join('\n'), errors.slice(0, 3));
    } finally {
      await p.close();
    }
  });
}
const enter = (p, page, lang, hash = '') => p.goto(host + routes[page] + '?lang=' + lang + hash);
const click = (p, selector) => p.locator(selector).first().click();
const shown = (p, selector) => p.locator(selector).first().waitFor({ state: 'visible' });
const closed = (p) => p.waitForFunction(() => !document.querySelector('dialog[open],body.is-scroll-locked'));
const flip = (p, lang) =>
  click(p, '.language-switcher--desktop [data-language-option="' + (lang === 'ar' ? 'en' : 'ar') + '"]');
async function inspect(p, name, lang, width) {
  await p.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((i) => i.src)
        .map((i) => {
          i.loading = 'eager';
          return i.decode();
        })
    )
  );
  const problems = await p.evaluate(
    ({ name, lang, width }) => {
      const failures = [];
      const html = document.documentElement;
      const all = (s) => Array.from(document.querySelectorAll(s));
      const rect = (e) => e.getBoundingClientRect();
      if (html.lang !== lang || html.dir !== (lang === 'ar' ? 'rtl' : 'ltr')) failures.push('locale');
      if (html.scrollWidth > innerWidth + 1) failures.push('overflow ' + html.scrollWidth);
      const ids = all('[id]').map((el) => el.id);
      if (new Set(ids).size !== ids.length) failures.push('duplicate IDs');
      if (all('h1').length !== 1) failures.push('h1');
      for (const el of all('[aria-controls],[aria-describedby],[aria-labelledby]')) {
        for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
          for (const id of (el.getAttribute(attr) || '').split(' '))
            if (id && !ids.includes(id)) failures.push('missing ' + id);
        }
      }
      for (const a of all('a[href]')) {
        if (
          a.origin === location.origin &&
          a.pathname === location.pathname &&
          a.hash &&
          !ids.includes(a.hash.slice(1))
        )
          failures.push(a.hash);
        if (a.target === '_blank' && !a.relList.contains('noopener')) failures.push('tab ' + a.className);
      }
      for (const el of all(
        'h1,h2,h3,summary,.button,.learning-path,.path-body,.diploma-section,.kids-level,.header-inner,.filter-button,.course-card,.diploma-price-card,.diploma-section-nav,.nav-link,.instructor-stat,.instructor-identity,.instructor-mentorship,.instructor-profile-links'
      )) {
        const r = rect(el);
        if (!r.width || !r.height) continue;
        if (el.clientWidth && el.scrollWidth > el.clientWidth + 2 && !el.classList.contains('filter-button'))
          failures.push(
            'clipped ' +
              (el.id || el.className || el.innerText.slice(0, 22)) +
              ' ' +
              (el.scrollWidth - el.clientWidth)
          );
        if (!el.closest('.filter-scroller') && (r.left < -1 || r.right > innerWidth + 1))
          failures.push('outside ' + el.className);
      }
      if (name !== 'error') {
        if (
          !document
            .querySelector('link[rel=canonical]')
            .href.endsWith(location.pathname + (lang === 'en' ? '?lang=en' : ''))
        )
          failures.push('canonical');
        if (!JSON.parse(document.getElementById('structured-data').textContent)['@graph'].length)
          failures.push('schema');
        if (rect(document.querySelector('.menu-toggle')).width > 0 !== width < 1120)
          failures.push('nav breakpoint');
      }
      if (name === 'home') {
        if (all('.course-card').length !== 6 || all('.learning-path a').length !== 3)
          failures.push('catalog');
        if ([390, 1440].includes(width))
          for (const link of all('.learning-path a')) {
            const box = rect(link);
            if (
              box.bottom > innerHeight ||
              !document.elementFromPoint(box.x + 12, box.y + 14)?.closest('.learning-path a')
            )
              failures.push('path ' + link.dataset.pathHref);
          }
      }
      if (name === 'kids' && (all('.kids-level').length !== 5 || all('[data-session-index]').length !== 7))
        failures.push('kids');
      if (
        name === 'backend' &&
        (all('.diploma-module').length !== 21 || all('.diploma-faq details').length !== 58)
      )
        failures.push('diploma');
      return [...new Set(failures)].slice(0, 8);
    },
    { name, lang, width }
  );
  assert.deepEqual(problems, []);
}
if (mode !== 'journeys')
  for (const width of widths)
    for (const lang of locales)
      for (const name of Object.keys(routes)) {
        test([name, lang, width].join(' '), width, async (p) => {
          await enter(p, name, lang);
          await inspect(p, name, lang, width);
        });
      }

if (mode !== 'layout')
  for (const lang of locales)
    for (const width of [390, 1440]) {
      const key = lang + ' ' + width;
      const other = lang === 'ar' ? 'en' : 'ar';
      const checkLang = async (p, code) => {
        await p.waitForLoadState();
        assert.equal(await p.locator('html').getAttribute('lang'), code, p.url());
      };
      test('instructor details and attribution ' + key, width, async (p) => {
        await enter(p, 'home', lang, '#instructor');
        const details = p.locator('.instructor-details');
        const summary = details.locator('summary');
        const stat = (field) => p.locator('#instructor [data-config-text="instructorProfile.' + field + '"]');
        const checkValues = async () => {
          for (const [key, value] of Object.entries({
            totalLearners: '21,707+',
            totalReviews: '750',
            totalMentorshipTrainees: '160+',
            totalMentorshipCountries: '14+',
            menteeRating: '5.0',
            totalLinkedInFollowers: '37,000+',
            totalFacebookFollowers: '46,000+',
            totalParticipantReviews: '160+',
          })) {
            assert.equal(await stat(key).textContent(), value);
            assert.equal(await stat(key).getAttribute('dir'), 'ltr');
          }
          assert.equal(
            await p.locator('.instructor-stat__link').getAttribute('href'),
            'https://www.udemy.com/user/mohamed-tamer-15/#ratings'
          );
          const mismatch = await p.evaluate(() => {
            const copy =
              window.MTAcademyData.siteConfig.translations[document.documentElement.lang].instructor;
            return ['summary', 'biography', 'focusAreas'].filter((group) => {
              const displayed = Array.from(
                document.querySelectorAll('[data-config-text^="instructor.' + group + '."]'),
                (e) => e.textContent
              );
              return JSON.stringify(displayed) !== JSON.stringify(copy[group]);
            });
          });
          assert.deepEqual(mismatch, []);
        };
        await checkValues();
        const title = p.locator('#instructor-title');
        await p.waitForFunction(
          () => document.getElementById('instructor-title').getBoundingClientRect().top < innerHeight
        );
        assert.ok(
          (await title.boundingBox()).y >= (await p.locator('.site-header').boundingBox()).height - 1
        );
        await summary.focus();
        await p.keyboard.press('Enter');
        await shown(p, '.instructor-biography');
        assert.equal(await summary.getAttribute('aria-expanded'), 'true');
        const para = p.locator('[data-config-text="instructor.biography.3"]');
        await para.evaluate((el) =>
          window.scrollBy({ top: el.getBoundingClientRect().top - 120, behavior: 'instant' })
        );
        await flip(p, lang);
        await checkLang(p, other);
        assert.ok(Math.abs((await para.boundingBox()).y - 120) < 4, 'lost position in biography');
        assert.ok(await details.evaluate((el) => el.open));
        assert.ok(
          await para.evaluate(
            (el) => el.getBoundingClientRect().bottom > 60 && el.getBoundingClientRect().top < innerHeight
          )
        );
        await checkValues();
        await flip(p, other);
        await checkValues();
        await summary.focus();
        await p.keyboard.press('Space');
        assert.equal(await summary.getAttribute('aria-expanded'), 'false');
        assert.ok(await summary.evaluate((el) => el === document.activeElement));
        await click(p, '.instructor-details summary');
        await shown(p, '.instructor-biography');
        await click(p, '.instructor-details summary');
        for (const page of ['kids', 'backend']) {
          await enter(p, page, lang);
          const block = p.locator(page === 'kids' ? '.kids-instructor' : '.diploma-mentor');
          const text = await block.innerText();
          assert.doesNotMatch(text, /\b5\.0\b/);
          if (page === 'kids') assert.match(text, /Kids Coding Bootcamp/);
          else {
            assert.match(text, /Elsewedy Electric|السويدي إليكتريك/);
            assert.equal(
              await block.locator('a[href$="#ratings"]').getAttribute('href'),
              'https://www.udemy.com/user/mohamed-tamer-15/#ratings'
            );
          }
        }
      });
      test('navigation ' + key, width, async (p) => {
        await enter(p, 'home', lang);
        if (width === 390) {
          await p.setViewportSize({ width, height: 568 });
          await click(p, '.menu-toggle');
          await shown(p, '.mobile-nav a');
          await p.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
          await p.keyboard.press('Escape');
          await closed(p);
          await click(p, '.menu-toggle');
          await p.setViewportSize({ width: 1120, height: 568 });
          await closed(p);
          await p.setViewportSize({ width, height: 568 });
        } else {
          await click(p, '.nav-paths summary');
          await p.keyboard.press('Escape');
          assert.equal(await p.locator('.nav-paths[open]').count(), 0);
        }
        await flip(p, lang);
        await checkLang(p, other);
        await click(p, '[data-path-href="kids"]');
        await checkLang(p, other);
        await p.goBack();
        await checkLang(p, other);
        await click(p, '[data-path-href="backend-diploma"]');
        await checkLang(p, other);
        await click(p, '.site-header .brand');
        await checkLang(p, other);
      });
      test('catalog ' + key, width, async (p) => {
        await enter(p, 'home', lang);
        if (width === 390) await p.setViewportSize({ width, height: 568 });
        await click(p, '[data-path-href="udemy"]');
        await p.waitForURL(/#courses$/);
        const field = p.locator('#course-search');
        const cards = p.locator('.course-card');
        await click(p, '.filter-button:nth-child(2)');
        assert.ok((await cards.count()) > 0 && (await cards.count()) < 6);
        await field.fill('  < unknown " > ');
        await shown(p, '#empty-reset');
        await click(p, '#empty-reset');
        assert.equal(await cards.count(), 6);
        await field.fill('  KoTLiN  ');
        assert.ok((await cards.count()) >= 2);
        await click(p, '#search-clear');
        await field.fill('SQL');
        const slug = await cards.first().getAttribute('data-course');
        await click(p, '.course-card__details');
        await shown(p, '#course-dialog');
        assert.ok(p.url().endsWith('#course=' + slug));
        assert.equal(
          await p.locator('.dialog-course__cta').getAttribute('href'),
          await p.locator('.course-card__cta').first().getAttribute('href')
        );
        await p.goBack();
        await closed(p);
        await p.goForward();
        await shown(p, '#course-dialog');
        await click(p, '#course-dialog [data-language-toggle]');
        await checkLang(p, other);
        assert.ok(p.url().endsWith('#course=' + slug));
        await p.keyboard.press('Escape');
        await closed(p);
        assert.equal(await field.inputValue(), 'SQL');
        await click(p, '#search-clear');
        for (let i = 0; i < 6; i++) {
          await p.locator('.course-card__details').nth(i).click();
          await shown(p, '#course-dialog');
          await click(p, '#dialog-close');
          await closed(p);
        }
        await click(p, '[data-reviews-next]');
        await click(p, '.review-slide__open');
        await shown(p, '#review-lightbox-image');
        await p.waitForFunction(() => document.activeElement.id === 'review-lightbox-close');
        await p.keyboard.press('Tab');
        assert.ok(await p.evaluate(() => document.activeElement.matches('.review-lightbox__media')));
        await p.keyboard.press('Shift+Tab');
        assert.ok(await p.evaluate(() => document.activeElement.id === 'review-lightbox-close'));
        await click(p, '#review-lightbox [data-language-toggle]');
        await p.keyboard.press('Escape');
        await closed(p);
        assert.equal(await p.locator('[data-payment-method]').count(), 6);
      });
      test('kids ' + key, width, async (p) => {
        await enter(p, 'kids', lang);
        await click(p, '.kids-hero__actions a[href="#levels"]');
        await click(p, '.kids-roadmap a:last-child');
        await click(p, '.kids-session__open');
        await shown(p, '#kids-lightbox-image');
        const old = await p.locator('#kids-lightbox-image').getAttribute('src');
        await click(p, '[data-gallery-next]');
        await shown(p, '#kids-lightbox-image');
        assert.notEqual(old, await p.locator('#kids-lightbox-image').getAttribute('src'));
        await click(p, '#kids-lightbox [data-language-toggle]');
        await checkLang(p, other);
        await click(p, '[data-gallery-previous]');
        await shown(p, '#kids-lightbox-image');
        assert.equal(old, await p.locator('#kids-lightbox-image').getAttribute('src'));
        await p.keyboard.press('Escape');
        await closed(p);
        await click(p, '.kids-faq summary');
        assert.equal(await p.locator('.kids-faq[open]').count(), 1);
        const href = new URL(await p.locator('[data-kids-inquiry]').first().getAttribute('href'));
        assert.equal(href.hostname, 'wa.me');
        assert.equal(
          href.searchParams.get('text'),
          await p.evaluate(
            () => window.MTAcademyKids.translations[document.documentElement.lang].inquiryMessage
          )
        );
      });
      test('diploma ' + key, width, async (p) => {
        await p.addInitScript(() =>
          Object.defineProperty(navigator, 'clipboard', {
            value: {
              writeText: async (text) => {
                window.testCopy = text;
              },
            },
          })
        );
        await enter(p, 'backend', lang);
        for (const anchor of ['pricing', 'booking-terms', 'apply', 'curriculum', 'roadmap-pdf', 'faq']) {
          const target = '.diploma-section-nav a[href="#' + anchor + '"]';
          if (!(await p.locator(target).first().isVisible())) await click(p, '.diploma-index summary');
          await click(p, target);
          await p.waitForURL(new RegExp('#' + anchor + '$'));
          await p.waitForFunction(
            (id) =>
              document.getElementById(id).getBoundingClientRect().top >=
                document.querySelector('.diploma-section-nav').getBoundingClientRect().bottom - 1 &&
              document.getElementById(id).getBoundingClientRect().top < innerHeight,
            anchor
          );
        }
        await click(p, '.diploma-faq-index a');
        await click(p, '.diploma-faq summary');
        await click(p, '[data-expand-curriculum]');
        assert.equal(await p.locator('.diploma-module[open]').count(), 21);
        await click(p, '[data-collapse-curriculum]');
        assert.equal(await p.locator('.diploma-module[open]').count(), 0);
        for (const key of ['application', 'bookingTerms']) {
          await click(p, '[data-copy-template="' + key + '"]');
          assert.equal(
            await p.evaluate(() => window.testCopy),
            await p.evaluate((key) => {
              const model = window.MTAcademyBackend.translations[document.documentElement.lang][key];
              return model.messageTemplate || model.acceptanceTemplate;
            }, key)
          );
        }
        await flip(p, lang);
        await checkLang(p, other);
        assert.equal(await p.locator('[data-booking-clause]').count(), 15);
        assert.equal(await p.locator('[data-application-field]').count(), 17);
        assert.ok(
          await p
            .locator('[data-diploma-inquiry]')
            .evaluateAll((links) =>
              links.every(
                (a) => new URL(a.href).hostname === 'wa.me' && new URL(a.href).searchParams.get('text')
              )
            )
        );
        for (const link of await p.locator('[data-pdf-download]').all()) {
          const href = await link.getAttribute('href');
          const view = p.locator('[data-pdf-view][href="' + href + '"]').first();
          assert.equal(await view.getAttribute('target'), '_blank');
          const response = await p.request.get(host + href);
          assert.equal(response.headers()['content-type'], 'application/pdf');
          const ready = p.waitForEvent('download');
          await link.click();
          const download = await ready;
          assert.equal(download.suggestedFilename(), await link.getAttribute('download'));
          assert.ok((await readFile(await download.path())).equals(await response.body()));
        }
      });
      test('deep links ' + key, width, async (p) => {
        await p.addInitScript(() => {
          Object.defineProperty(window, 'localStorage', {
            get() {
              throw new Error('unavailable');
            },
          });
          delete window.IntersectionObserver;
        });
        await enter(p, 'home', lang, '#course=master-solid-principles-arabic');
        await shown(p, '#course-dialog');
        await p.reload();
        await shown(p, '#course-dialog');
        await click(p, '#dialog-close');
        await closed(p);
        assert.ok(!p.url().includes('course='));
        await p.evaluate(() => (location.hash = 'course=%ZZ'));
        assert.equal(await p.locator('dialog[open]').count(), 0);
        await click(p, '[data-path-href="kids"]');
        await checkLang(p, lang);
        const response = await p.goto(host + '/missing/deep/path?lang=' + lang);
        assert.equal(response.status(), 404);
        await checkLang(p, lang);
        await click(p, '.not-found-actions a:last-child');
        await checkLang(p, lang);
        await p.waitForURL(/#learning-paths$/);
      });
      test('offers ' + key, width, async (p) => {
        await p.addInitScript(() => {
          Date.now = () => Date.parse('2026-12-15T12:00:00Z');
        });
        await enter(p, 'home', lang);
        await p.waitForTimeout(1650);
        assert.equal(await p.locator('dialog[open]').count(), 0);
        await click(p, '[data-promotion-flag]');
        await shown(p, '#promotion-dialog');
        await p.keyboard.press('Escape');
        await closed(p);
        await click(p, '[data-promotion-flag]');
        await shown(p, '#promotion-dialog');
        await p.evaluate(() => {
          Date.now = () => Date.parse(window.MTAcademyData.siteConfig.promotion.endsAt);
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await closed(p);
        assert.equal(await p.locator('[data-promotion]:visible,[data-promotion-course-badge]').count(), 0);
        assert.equal(await p.locator('[data-kids-offer]:visible').count(), 1);
      });
      test(
        'saved Arabic ' + key,
        width,
        async (p) => {
          for (const name of Object.keys(routes)) {
            await enter(p, name, lang);
            await checkLang(p, 'ar');
            if (name === 'home') {
              assert.equal(await p.locator('.noscript-courses a').count(), 6);
              await click(p, '.instructor-details summary');
              await shown(p, '.instructor-biography');
              assert.match(await p.locator('.instructor-biography').innerText(), /حاصل على دبلومة/);
              assert.equal(
                await p.locator('[data-config-text="instructorProfile.menteeRating"]').textContent(),
                '5.0'
              );
            }
            if (name === 'kids') assert.equal(await p.locator('[data-session-index][href]').count(), 7);
            if (name === 'backend') {
              await click(p, '.diploma-module summary');
              assert.equal(await p.locator('.diploma-module[open]').count(), 0);
              await click(p, '.diploma-module summary');
              assert.equal(await p.locator('.diploma-module[open]').count(), 1);
              assert.equal(await p.locator('[data-pdf-download]').count(), 2);
            }
          }
        },
        { javaScriptEnabled: false }
      );
    }

if (mode !== 'layout')
  for (const lang of locales) {
    for (const name of Object.keys(routes)) {
      test('zoom and metadata ' + name + ' ' + lang, 390, async (p) => {
        await enter(p, name, lang);
        const saved = await (await p.request.get(p.url())).text();
        const meta = await p.evaluate((raw) => {
          const stored = new DOMParser().parseFromString(raw, 'text/html');
          const read = (doc) => ({
            title: doc.title,
            description: doc.querySelector('meta[name=description]').content,
            og: doc.querySelector('meta[property="og:title"]')?.content,
            schema: JSON.parse(doc.getElementById('structured-data')?.textContent || 'null'),
          });
          return [read(stored), read(document)];
        }, saved);
        if (lang === 'ar') assert.deepEqual(meta[0], meta[1]);
        else assert.notEqual(meta[0].title, meta[1].title);
        await p.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        await p.waitForTimeout(100);
        const clipped = await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              'h1,h2,h3,.button,summary,.path-body,.header-inner,.kids-facts,.diploma-section-nav'
            ),
          ]
            .filter(
              (el) =>
                el.offsetWidth &&
                el.getBoundingClientRect().width &&
                (el.getBoundingClientRect().left < -1 || el.getBoundingClientRect().right > innerWidth + 1)
            )
            .map((el) => el.id || el.className)
            .slice(0, 6)
        );
        assert.deepEqual(clipped, []);
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          'document wider than viewport'
        );
      });
    }
    test(
      'rating remains exact during animation and reflow ' + lang,
      390,
      async (p) => {
        await enter(p, 'home', lang);
        await p.evaluate(() => {
          window.renderedRatings = [];
          const score = document.querySelector(
            '#instructor [data-config-text="instructorProfile.menteeRating"]'
          );
          const record = () => window.renderedRatings.push(score.textContent);
          record();
          new MutationObserver(record).observe(score, {
            childList: true,
            subtree: true,
            characterData: true,
          });
          score.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        await p.waitForTimeout(800);
        await flip(p, lang);
        assert.deepEqual(await p.evaluate(() => [...new Set(window.renderedRatings)]), ['5.0']);
        await p.locator('.instructor-details summary').click();
        await p.waitForTimeout(450);
        await p.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        for (const width of [320, 390, 768, 1440]) {
          await p.setViewportSize({ width, height: 844 });
          assert.deepEqual(
            await p.evaluate(() =>
              Array.from(
                document.querySelectorAll(
                  '#instructor h2,#instructor p,.instructor-stat,.instructor-details li,.instructor-details summary,.instructor-brands'
                )
              )
                .filter(
                  (e) =>
                    e.scrollWidth > e.clientWidth + 2 ||
                    e.getBoundingClientRect().right > innerWidth + 1 ||
                    e.getBoundingClientRect().left < -1
                )
                .map((e) => e.dataset.configText || e.className)
            ),
            [],
            'profile clipping at ' + width
          );
        }
      },
      { reducedMotion: 'no-preference' }
    );
    test('profile image fallback and blocked storage ' + lang, 390, async (p) => {
      await p.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw Error('unavailable');
          },
        });
      });
      await p.route(/\/assets\/images\/(?:brand\/MT-|Me-)/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 160));
        await route.fulfill({ contentType: 'image/webp', body: 'missing' });
      });
      await enter(p, 'home', lang, '#instructor');
      await p.locator('.instructor-visual').scrollIntoViewIfNeeded();
      await p.waitForFunction(() =>
        Array.from(document.querySelectorAll('.instructor-visual img')).every(
          (img) => img.complete && img.naturalWidth === 0
        )
      );
      await click(p, '.instructor-details summary');
      await shown(p, '.instructor-biography');
      await flip(p, lang);
      assert.match(await p.locator('.instructor-summary').innerText(), /MT Software Solutions/);
      assert.ok(await p.locator('.instructor-stat__link').isVisible());
    });
    test('copy denial and language switch ' + lang, 390, async (p) => {
      await p.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: () => new Promise((resolve, reject) => setTimeout(reject, 350)) },
        })
      );
      await enter(p, 'backend', lang, '#apply');
      await click(p, '[data-copy-template="application"]');
      await flip(p, lang);
      await p.waitForTimeout(450);
      assert.equal(await p.locator('[data-copy-feedback="application"]').textContent(), '');
      await click(p, '[data-copy-template="bookingTerms"]');
      await p.waitForFunction(
        () => document.querySelector('[data-copy-feedback="bookingTerms"]').textContent
      );
      assert.equal(
        await p.locator('[data-copy-feedback="bookingTerms"]').textContent(),
        await p.evaluate(
          () =>
            window.MTAcademyBackend.translations[document.documentElement.lang].bookingTerms.copyFailureLabel
        )
      );
      assert.ok(await p.locator('[data-message-template="bookingTerms"]').isVisible());
    });
    test(
      'missing gallery image and touch ' + lang,
      390,
      async (p) => {
        await enter(p, 'kids', lang);
        await p.route('**/scratch-session-collage.webp', (r) =>
          r.fulfill({ contentType: 'image/webp', body: 'unavailable' })
        );
        await p.locator('.kids-session__open').first().tap();
        await p.waitForFunction(
          () =>
            document.querySelector('.kids-lightbox__status').textContent ===
            window.MTAcademyKids.translations[document.documentElement.lang].gallery.error
        );
        await p.locator('[data-gallery-next]').tap();
        await shown(p, '#kids-lightbox-image');
        await p.locator('.kids-lightbox__close').tap();
        await closed(p);
      },
      { hasTouch: true }
    );
    test('full cohort and independent offers ' + lang, 390, async (p) => {
      // Change only the responses in this isolated browser context.
      const override = async (file, transform) => {
        const source = await readFile(path.join(root, 'assets/js', file + '.js'), 'utf8');
        const body = transform(source);
        assert.ok(body !== source, 'Missing test fixture in ' + file);
        await p.route(host + '/assets/js/' + file + '.js', (route) =>
          route.fulfill({ contentType: 'text/javascript', body })
        );
      };
      await override('backend-diploma-data', (source) =>
        source.replace(
          /registeredStudents: \d+/,
          'registeredStudents: ' + source.match(/cohortCapacity: \{ min: \d+, max: (\d+)/)[1]
        )
      );
      await override('kids-data', (source) =>
        source.replace('promotion: { enabled: true', 'promotion: { enabled: false')
      );
      await override('courses-data', (source) =>
        source.replace(/(promotion:\s*\{[^}]*?enabled:\s*)true/, '$1false')
      );
      await override('path-preview', (source) => source.replace('"enabled": true', '"enabled": false'));
      await enter(p, 'backend', lang);
      assert.equal(await p.locator('[data-diploma-status]').getAttribute('data-offering-status'), 'full');
      assert.equal(
        await p.locator('[data-config-text="statusLabel"]').textContent(),
        await p.evaluate(
          () => window.MTAcademyBackend.translations[document.documentElement.lang].statusLabels.full
        )
      );
      await enter(p, 'kids', lang);
      assert.equal(await p.locator('[data-kids-offer]:visible').count(), 0);
      await enter(p, 'home', lang);
      assert.equal(
        await p
          .locator('[data-kids-offer]:visible,[data-promotion]:visible,[data-promotion-course-badge]')
          .count(),
        0
      );
    });
    test('mixed query, enrollment destinations and review recovery ' + lang, 1440, async (p) => {
      await enter(p, 'home', lang);
      const links = await p.locator('.course-card__cta').evaluateAll((actions) => actions.map((a) => a.href));
      assert.deepEqual(
        links.sort(),
        await p.evaluate(() => window.MTAcademyData.courses.map((c) => c.enrollmentUrl).sort())
      );
      await p.locator('#course-search').fill('  إتقان  Oracle SQL ');
      assert.equal(await p.locator('.course-card').count(), 1);
      assert.equal(
        await p.locator('.course-card').getAttribute('data-course'),
        'master-oracle-database-sql-arabic'
      );
      await p.route('**/reviews/*.png', (r) => r.fulfill({ contentType: 'image/png', body: 'unavailable' }));
      await click(p, '.review-slide__open');
      await shown(p, '#review-lightbox-error');
      await p.keyboard.press('Escape');
      await closed(p);
      assert.ok(await p.evaluate(() => document.activeElement.matches('.review-slide__open')));
      await p.unroute('**/reviews/*.png');
      await click(p, '[data-reviews-next]');
      await click(p, '.review-slide__open');
      await shown(p, '#review-lightbox-image');
      await p.locator('#review-lightbox-image').evaluate((i) => i.decode());
    });
    test('locale precedence, malformed preferences and repeated switching ' + lang, 390, async (p) => {
      await p.goto(host + '/?lang=unsupported');
      assert.equal(await p.locator('html').getAttribute('lang'), 'ar');
      await enter(p, 'home', lang);
      await p.goto(host + routes.backend);
      assert.equal(await p.locator('html').getAttribute('lang'), lang);
      await enter(p, 'home', lang);
      for (let i = 0; i < 4; i++) await click(p, '.language-switcher--desktop [aria-pressed=false]');
      assert.equal(await p.locator('html').getAttribute('lang'), lang);
      await click(p, '.course-card__details');
      await shown(p, '#course-dialog');
      await p.keyboard.press('Shift+Tab');
      await p.keyboard.press('Tab');
      assert.ok(await p.evaluate(() => document.activeElement.closest('dialog') !== null));
      await p.keyboard.press('Escape');
      await closed(p);
      assert.ok(await p.evaluate(() => document.activeElement.matches('.course-card__details')));
      const ok = await p.evaluate(() => {
        const a = document.createElement('a');
        a.href = '#courses';
        return !window.MTAcademyCore.configureLink(a, 'https://example.org') && !a.hasAttribute('href');
      });
      assert.ok(ok);
    });
    test(
      'expired campaign and keyboard ' + lang,
      390,
      async (p) => {
        await p.addInitScript(() => {
          Date.now = () => Date.parse('2030-01-01T00:00:00Z');
        });
        await enter(p, 'home', lang);
        assert.equal(await p.locator('[data-promotion]:visible,[data-promotion-course-badge]').count(), 0);
        await p.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
        assert.ok(await p.evaluate(() => document.activeElement.matches('.skip-link')));
        await p.keyboard.press('Enter');
        await p.waitForURL(/#main-content$/);
        await p.locator('#course-search').fill('  برمجة  ');
        await p.waitForTimeout(320);
        if (lang === 'ar') assert.ok((await p.locator('.course-card').count()) > 0);
        await click(p, '#search-clear');
        await p.waitForFunction(() => document.querySelectorAll('.course-card').length === 6);
      },
      { reducedMotion: 'no-preference' }
    );
  }

if (mode !== 'layout' && engine !== 'firefox') {
  const profile = engine === 'webkit' ? 'iPhone 13' : 'Pixel 5';
  const { viewport, deviceScaleFactor, userAgent } = require('playwright-core').devices[profile];
  for (const lang of locales)
    test(
      profile + ' touch and rotation ' + lang,
      viewport.width,
      async (p) => {
        const landscape = { width: viewport.height, height: viewport.width };
        const tap = (selector) => p.locator(selector).first().tap();
        for (const name of Object.keys(routes)) {
          await enter(p, name, lang);
          for (const size of [landscape, viewport]) {
            await p.setViewportSize(size);
            await p.waitForFunction((w) => window.innerWidth === w, size.width);
            assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name);
          }
        }
        await enter(p, 'home', lang);
        await tap('.menu-toggle');
        await shown(p, '.mobile-nav a');
        await p.setViewportSize(landscape);
        await tap('.menu-toggle');
        await closed(p);
        await p.setViewportSize(viewport);
        await tap('.instructor-details summary');
        await shown(p, '.instructor-biography');
        await p.setViewportSize(landscape);
        await tap('.instructor-details summary');
        assert.equal(await p.locator('.instructor-details summary').getAttribute('aria-expanded'), 'false');
        await p.setViewportSize(viewport);
        await tap('[data-path-href="udemy"]');
        await p.waitForURL(/#courses$/);
        await tap('.course-card__details');
        await shown(p, '#course-dialog');
        await p.setViewportSize(landscape);
        await tap('#dialog-close');
        await closed(p);
        await p.setViewportSize(viewport);
        await enter(p, 'kids', lang);
        await tap('.kids-session__open');
        await tap('[data-gallery-next]');
        await tap('.kids-lightbox__close');
        await closed(p);
        await enter(p, 'backend', lang);
        await tap('.diploma-section-nav [href="#pricing"]');
        await p.waitForURL(/#pricing$/);
        await tap('.diploma-section-nav [href="#booking-terms"]');
        await p.waitForURL(/#booking-terms$/);
      },
      { viewport, userAgent, deviceScaleFactor, isMobile: true, hasTouch: true }
    );
}

async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  host = 'http://127.0.0.1:' + server.address().port;
  const browser = await require('playwright-core')[engine].launch({ timeout: 30000 });
  try {
    console.log(engine, browser.version(), mode, pending.length);
    const worker = async () => {
      while (pending.length) await pending.shift()(browser);
    };
    await Promise.all([worker(), worker()]);
    console.log({ passed, failed });
    if (failed) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
