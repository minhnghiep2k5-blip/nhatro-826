// Run with PLAYWRIGHT_MODULE_PATH pointing to an installed playwright-core.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../..');
const output = path.join(root, 'report/images/week5-browser');
fs.mkdirSync(output, { recursive: true });
const report = { date: '2026-12-11', method: 'Isolated Chrome via Playwright; prototype data only', layouts: [], checks: [], errors: [] };
async function check(name, fn) { await fn(); report.checks.push(name); console.log('PASS', name); }
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  report.browser = browser.version();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    page.on('pageerror', e => report.errors.push(e.message));
    const url = pathToFileURL(path.join(root, 'report/weekly/TUAN_5_MOCKUP.html')).href;
    async function open(screen) { await page.goto(url + '#' + screen); await page.reload(); }
    const screens = ['phong', 'chi-tiet', 'dang-ky', 'hop-dong', 'hoa-don', 'chat'];
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const screen of screens) {
        await page.goto(url + '#' + screen);
        await page.locator('#' + screen).waitFor({ state: 'visible' });
        const geometry = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth }));
        assert.ok(geometry.content <= width, `${screen} overflows at ${width}: ${geometry.content}`);
        assert.equal(await page.locator('h1:visible').count(), 1);
        assert.equal(await page.locator('img:visible').evaluateAll(images => images.every(i => i.complete && i.naturalWidth > 0)), true);
        await page.screenshot({ path: path.join(output, `${screen}-${width}.png`), fullPage: true });
        report.layouts.push({ screen, ...geometry });
      }
    }
    await page.setViewportSize({ width: 360, height: 900 });
    await open('chat');
    await check('Strict/inclusive budget and selected room navigation', async () => {
      assert.equal(await page.locator('#suggestions a').count(), 1);
      await page.locator('#inclusive').click();
      assert.equal(await page.locator('#suggestions a').count(), 2);
      await page.locator('#suggestions [data-code="P201"]').click();
      await page.locator('#chi-tiet').waitFor({ state: 'visible' });
      assert.match(await page.locator('#chi-tiet h1').innerText(), /P201/);
      await page.getByRole('link', { name: 'Đăng ký thuê phòng', exact: true }).click();
      await page.locator('#dang-ky').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#count').getAttribute('max'), '3');
    });
    await check('Native validation rejects missing name, invalid phone, past date and excess capacity', async () => {
      for (const [selector, value] of [['#customer-name', ''], ['#phone', '123'], ['#move-in', '2020-01-01'], ['#count', '4']]) {
        const field = page.locator(selector); const previous = await field.inputValue();
        await field.fill(value); await page.locator('#submit-request').click();
        assert.equal(await field.evaluate(e => e.validity.valid), false);
        assert.equal(await page.locator('#sent').isVisible(), false);
        await field.fill(previous);
      }
    });
    await check('Guest blocked; successful request shared with landlord and scheduled once', async () => {
      await page.locator('.controls summary').click();
      await page.locator('#auth-state').selectOption('guest');
      assert.equal(await page.locator('#submit-request').isDisabled(), true);
      await page.locator('#auth-state').selectOption('signed');
      await page.locator('.controls summary').click();
      await page.locator('#submit-request').click();
      assert.match(await page.locator('#sent').innerText(), /P201.*Chờ xử lý/);
      assert.equal(await page.locator('#submit-request').isDisabled(), true);
      await page.getByText('Góc nhìn chủ trọ · Xử lý yêu cầu mẫu', { exact: true }).click();
      assert.match(await page.locator('#admin-request').innerText(), /P201/);
      await page.locator('#schedule').click();
      assert.match(await page.locator('#sent').innerText(), /Đã hẹn xem/);
      assert.equal(await page.locator('#schedule').isDisabled(), true);
      await page.screenshot({ path: path.join(output, 'request-scheduled-360.png'), fullPage: true });
    });
    await check('Loading, error/retry and empty list', async () => {
      await open('phong'); await page.locator('.controls summary').click();
      await page.locator('#load-state').selectOption('loading');
      assert.equal(await page.locator('#list-status').getAttribute('aria-busy'), 'true');
      await page.locator('#load-state').selectOption('error'); await page.locator('#retry').click();
      assert.equal(await page.locator('#rooms').isVisible(), true);
      await page.locator('#budget').selectOption('strict'); await page.locator('#people').selectOption('3');
      assert.equal(await page.locator('#none').isVisible(), true);
    });
    await check('Contract proposals, paid/partial and unfinalized water', async () => {
      await open('hop-dong'); await page.locator('.controls summary').click();
      for (const state of ['planned', 'closing']) {
        await page.locator('#contract-state').selectOption(state);
        assert.match(await page.locator('#contract-note').innerText(), /Thiết kế đề xuất/);
      }
      await page.locator('nav a[href="#hoa-don"]').click();
      await page.locator('#invoice-state').selectOption('partial'); assert.equal(await page.locator('#balance').innerText(), '295.000 ₫');
      await page.locator('#invoice-state').selectOption('paid'); assert.equal(await page.locator('#balance').innerText(), '0 ₫');
      assert.equal(await page.locator('#qr-info').isVisible(), false);
      await page.locator('#invoice-state').selectOption('water'); assert.equal(await page.locator('#balance').innerText(), 'Chưa chốt');
      assert.equal(await page.locator('#qr-info').isVisible(), false);
    });
    await check('AI failure clears cards; fallback remains labelled', async () => {
      await open('chat'); await page.locator('.controls summary').click();
      for (const state of ['loading', 'empty', 'error']) {
        await page.locator('#ai-state').selectOption(state); assert.equal(await page.locator('#suggestions a').count(), 0);
      }
      await page.locator('#ai-state').selectOption('fallback'); assert.match(await page.locator('#answer').innerText(), /Tư vấn cơ bản/);
    });
    await check('Keyboard Tab/Enter navigation moves focus to active heading', async () => {
      await open('chat');
      await page.locator('nav a[href="#phong"]').focus(); await page.keyboard.press('Enter');
      await page.locator('#phong').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#phong h1').evaluate(e => e === document.activeElement), true);
      await page.keyboard.press('Tab'); assert.equal(await page.locator('#budget').evaluate(e => e === document.activeElement), true);
    });
    assert.deepEqual(report.errors, []);
    report.status = 'passed';
  } catch (error) { report.status = 'failed'; report.failure = error.message; throw error; }
  finally { fs.writeFileSync(path.join(root, 'tasks/week5-browser-check.json'), JSON.stringify(report, null, 2)); await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
