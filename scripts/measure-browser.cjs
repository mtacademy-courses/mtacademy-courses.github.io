/** Cold local samples and screenshot pairs. Keep this campaign date fixed for comparisons. */
const { chromium } = require('playwright-core'),
  fs = require('node:fs'),
  path = require('node:path');
const [url, out] = process.argv.slice(2);
if (!url || !out || !/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(url))
  throw Error('Usage: node scripts/measure-browser.cjs http://127.0.0.1:8000 /path/to/results');
const root = path.resolve(__dirname, '..');
if (path.resolve(out) === root || path.resolve(out).startsWith(root + path.sep))
  throw Error('Select a results directory outside the published tree.');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  try {
    const results = { browser: b.version(), runs: {}, axe: {} };
    for (const [name, route] of Object.entries({
      home: '/',
      kids: '/kids-coding-bootcamp/',
      backend: '/backend-development-diploma/',
      error: '/404.html',
    })) {
      for (const lang of ['ar', 'en']) {
        for (const width of [390, 1440]) {
          const key = name + '-' + lang + '-' + width;
          const runs = (results.runs[key] = []);
          for (let i = 0; i < (width === 390 ? 3 : 1); i++) {
            const p = await b.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
            p.setDefaultTimeout(2800);
            await p.addInitScript(() => {
              Date.now = () => Date.parse('2026-12-15T12:00:00Z');
            });
            await p.addInitScript(() => {
              window.vitals = { lcp: 0, cls: 0 };
              new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                  vitals.lcp = entry.startTime;
                  vitals.element = entry.element?.tagName + ' ' + entry.element?.className;
                }
              }).observe({ type: 'largest-contentful-paint', buffered: true });
              new PerformanceObserver((list) => {
                for (const e of list.getEntries()) if (!e.hadRecentInput) vitals.cls += e.value;
              }).observe({ type: 'layout-shift', buffered: true });
            });
            await p.goto(url + route + '?lang=' + lang);
            await p.waitForTimeout(990);
            const stats = await p.evaluate(() => {
              const entries = [
                ...performance.getEntriesByType('navigation'),
                ...performance.getEntriesByType('resource'),
              ];
              const stats = {
                ...vitals,
                requests: entries.length,
                total: 0,
                images: 0,
                js: 0,
                css: 0,
                html: 0,
                links: [...document.querySelectorAll('.learning-path a')].map((x) =>
                  Math.round(x.getBoundingClientRect().bottom)
                ),
              };
              for (const e of entries) {
                stats.total += e.transferSize;
                stats[
                  e.name.includes('/images/')
                    ? 'images'
                    : e.name.includes('.js')
                      ? 'js'
                      : e.name.includes('.css')
                        ? 'css'
                        : 'html'
                ] += e.transferSize;
              }
              return stats;
            });
            runs.push(stats);
            if (!i) {
              const shot = async (part) => {
                await p.screenshot({ path: path.join(out, key + part + '.png') });
              };
              const jump = async (selector) => {
                await p
                  .locator(selector)
                  .first()
                  .evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
                await p.waitForTimeout(620);
              };
              await shot('');
              if (name === 'home') {
                await p.waitForTimeout(900);
                if (!(await p.locator('#promotion-dialog').isVisible())) {
                  await jump('[data-promotion]');
                  if (await p.locator('[data-promotion-flag]').isVisible())
                    await p.locator('[data-promotion-flag]').click();
                  await p.waitForTimeout(320);
                }
                await shot('-offer');
                await p.keyboard.press('Escape');
                await p.waitForTimeout(350);
              }
              await p.evaluate(require('axe-core').source);
              results.axe[key] = await accessibility(p);
              if (name === 'home') {
                if (width === 390) {
                  await p.locator('#mobile-menu-toggle').click();
                  await p.waitForTimeout(350);
                  await shot('-menu');
                  await p.keyboard.press('Escape');
                  await p.waitForTimeout(350);
                }
                await jump('#courses');
                await shot('-catalog');
                await p.locator('.course-card__details').first().click();
                await p.waitForTimeout(460);
                await shot('-dialog');
              } else if (name === 'kids') {
                await jump('#levels');
                await shot('-levels');
                await p.locator('[data-session-index]').first().click();
                await p.waitForTimeout(410);
                await shot('-gallery');
              } else if (name === 'backend') {
                for (const anchor of ['pricing', 'apply', 'curriculum']) {
                  await jump('#' + anchor);
                  await shot('-' + anchor);
                }
              }
              console.log(
                key,
                stats.total,
                results.axe[key].map((a) => a.slice(0, 2))
              );
            }
            await p.close();
          }
          fs.writeFileSync(path.join(out, 'metrics.json'), JSON.stringify(results, null, 2));
        }
      }
    }
    if (process.argv.includes('--interactions')) await measureInteractions(b);
    if (process.argv.includes('--overlays')) await checkOverlays(b);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

// For the updated homepage. Sample the first frame after the target state appears.
async function measureInteractions(b) {
  const samples = {};
  for (const lang of ['ar', 'en']) {
    const runs = (samples[lang] = []);
    for (let i = 0; i < 3; i++) {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      await p.addInitScript(() => {
        Date.now = () => Date.parse('2026-12-15T12:00:00Z');
      });
      await p.goto(url + '/?lang=' + lang);
      await p.waitForTimeout(500);
      const run = {};
      for (const [task, selector, target] of [
        ['menu', '#mobile-menu-toggle', '#mobile-menu-toggle[aria-expanded=true]'],
        [
          'language',
          '.language-switcher--desktop [aria-pressed=false]',
          'html[lang=' + (lang === 'ar' ? 'en' : 'ar') + ']',
        ],
        ['search', '#course-search', '.course-card:only-child'],
        ['details', '.course-card__details', '#course-dialog[open]'],
      ]) {
        const control = p.locator(selector).first();
        await control.evaluate(
          (el, { task, target }) => {
            window.elapsed = undefined;
            const start = () => {
              const t = performance.now();
              const check = () => {
                if (document.querySelector(target))
                  requestAnimationFrame(() => {
                    window.elapsed = Math.round(performance.now() - t);
                  });
                else requestAnimationFrame(check);
              };
              requestAnimationFrame(check);
            };
            el.addEventListener(task === 'search' ? 'input' : 'click', start, { capture: true, once: true });
          },
          { task, target }
        );
        if (task === 'search') await control.fill('Oracle SQL');
        else await control.click();
        await p.waitForFunction(() => typeof window.elapsed === 'number', null, { timeout: 2500 });
        run[task] = await p.evaluate(() => window.elapsed);
        if (task === 'menu') await p.keyboard.press('Escape');
        await p.waitForTimeout(400);
        if (task === 'language') {
          await p.locator('.language-switcher--desktop [aria-pressed=false]').click();
          await p.waitForTimeout(400);
        }
      }
      runs.push(run);
      console.log(lang, run);
      await p.close();
    }
  }
  fs.writeFileSync(out + '/interactions.json', JSON.stringify(samples, null, 2));
}

async function accessibility(p) {
  return await p.evaluate(async () =>
    (
      await axe.run({
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      })
    ).violations.map((x) => [
      x.id,
      x.nodes.length,
      x.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
    ])
  );
}
async function checkOverlays(b) {
  const runs = {};
  for (const lang of ['ar', 'en'])
    for (const width of [390, 1440]) {
      const p = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        reducedMotion: 'reduce',
      });
      await p.addInitScript(() => {
        Date.now = () => Date.parse('2026-12-15T12:00:00Z');
      });
      const go = async (page) => {
        await p.goto(url + '/' + page + '?lang=' + lang);
        await p.evaluate(require('axe-core').source);
      };
      const test = async (id, trigger) => {
        await p.locator(trigger).first().click();
        await p.waitForTimeout(260);
        const results = await accessibility(p);
        console.log(lang, width, id, JSON.stringify(results).slice(0, 450));
        runs[id + '-' + lang + '-' + width] = results;
        await p.keyboard.press('Escape');
        await p.waitForTimeout(90);
      };
      await go('');
      await test('menu', width === 390 ? '#mobile-menu-toggle' : '.nav-paths summary');
      await test('offer', '[data-promotion-flag]');
      await test('course', '.course-card__details');
      await test('review', '.review-slide__open');
      await go('kids-coding-bootcamp/');
      await test('gallery', '.kids-session__open');
      await go('backend-development-diploma/');
      await test('diploma-nav', '.diploma-index summary');
      await p.close();
    }
  fs.writeFileSync(out + '/overlays.json', JSON.stringify(runs, null, 2));
}
