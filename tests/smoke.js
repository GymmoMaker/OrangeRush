// Quick check that the game starts and basic buttons work. Not a play-test.
// Run from the repository root: node tests/smoke.js   (needs Playwright + Chromium)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const check = (ok, what) => { if (!ok) errors.push('FAILED: ' + what); };

  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForTimeout(500);
  check(await page.isVisible('#menu-start'), 'title screen shows');
  await page.click('[data-open="menu-help"]');
  check(await page.isVisible('#menu-help'), 'instructions open');
  await page.keyboard.press('Escape');
  for (const [level, name] of [[1, 'BAKERY'], [2, 'FREEZE']]) {
    await page.click('[data-open="menu-levels"]');
    await page.click(`[data-level="${level}"]`);
    check((await page.textContent('#v3-dept')).includes(name), 'level select ' + name);
    await page.click('#v3-menu');
  }
  await page.click('#menu-start');
  check((await page.textContent('#v3-dept')).includes('FRUIT'), 'first department starts');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('Space');
  await page.click('#v3-pause');
  check((await page.textContent('#v3-pause')).includes('Resume'), 'pause');
  await page.click('#v3-reset');
  check((await page.textContent('#v3-pause')).includes('Pause'), 'restart');

  await browser.close();
  console.log(errors.length ? errors.join('\n') : 'Smoke test passed');
  process.exit(errors.length ? 1 : 0);
})();
