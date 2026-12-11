const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const output = path.join(root, 'report/images/week5-browser');
const report = { date: '2026-12-11', online: [], mockedAdmin: [], errors: [], unexpectedApi: [] };
const invoice = (id, status, paidAmount) => ({ id, code: 'MO-PHONG-' + id, contractId: 1, roomId: 1,
  room: { id: 1, code: 'P101', name: 'Phòng minh họa' }, period: '2026-12', type: 'monthly',
  subtotal: 1795000, discountAmount: 0, totalAmount: 1795000, paidAmount,
  remainingAmount: 1795000 - paidAmount, status, dueDate: '2026-12-20', createdAt: '2026-12-11T00:00:00Z' });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  report.browser = browser.version();
  try {
    const publicContext = await browser.newContext();
    // Only allow public GET/HEAD. No real login, messages, requests or payments.
    await publicContext.route('**/api/v1/**', route => {
      if (['GET','HEAD'].includes(route.request().method())) return route.continue();
      return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ success: false, error: { message: 'Read-only browser test' } }) });
    });
    const page = await publicContext.newPage(); page.on('pageerror', e => report.errors.push(e.message));
    for (const width of [360,768,1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('https://nhatro-826.vercel.app/rooms');
      const room = page.locator('a[href^="/rooms/"]').first(); await room.waitFor({ timeout: 45000 });
      const href = await room.getAttribute('href');
      for (const img of await page.locator('img').all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate(i => i.decode()); }
      await page.locator('h1').scrollIntoViewIfNeeded();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.screenshot({ path: path.join(output, `online-rooms-${width}.png`), fullPage: true });
      await page.goto('https://nhatro-826.vercel.app' + href);
      await page.getByText('Ước tính chi phí mỗi tháng').waitFor({ timeout: 30000 });
      const water = await page.getByText('Nước · 1 phòng/tháng').locator('..').innerText();
      assert.match(water, /15[.,]000/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.screenshot({ path: path.join(output, `online-detail-${width}.png`), fullPage: true });
      await page.getByRole('button', { name: 'Mở trợ lý AI Nhà trọ 826' }).click();
      await page.getByLabel('Câu hỏi cho trợ lý 826').waitFor();
      assert.equal(await page.getByLabel('Câu hỏi cho trợ lý 826').evaluate(e => e === document.activeElement), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.screenshot({ path: path.join(output, `online-chat-${width}.png`), fullPage: false });
      await page.keyboard.press('Escape');
      assert.equal(await page.getByLabel('Câu hỏi cho trợ lý 826').isVisible(), false);
      report.online.push({ width, rooms: 'pass', detailWater: water, chatFocusEscape: 'pass' });
    }
    await publicContext.close();
    const context = await browser.newContext();
    let cancelCalls = []; let failCancel = true;
    let invoices = [invoice(1,'unpaid',0),invoice(2,'unpaid',100000),invoice(3,'partially_paid',1500000)];
    await context.route('**/api/v1/**', async route => {
      const request = route.request(); const url = new URL(request.url()); const endpoint = url.pathname.split('/api/v1')[1];
      const send = (data, status = 200, meta) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ success: status < 400, data, ...(meta ? {meta} : {}) }) });
      if (endpoint === '/auth/refresh') return send({ accessToken: 'isolated-ui-fixture', user: { id: 1, role: 'admin', fullName: 'Quản trị mô phỏng', email: 'fixture@example.test', isTenant: false, tenantId: null, avatarUrl: null, phone: null } });
      if (endpoint === '/notifications/unread-count') return send({ count: 0 });
      if (endpoint === '/admin/invoices' && request.method() === 'GET') return send(invoices, 200, { page:1,limit:10,total:invoices.length,totalPages:1 });
      if (endpoint === '/admin/invoices/1/cancel' && request.method() === 'POST') {
        cancelCalls.push(request.postDataJSON());
        if (failCancel) return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ success:false, error:{code:'INV_005',message:'Lỗi mô phỏng để kiểm giữ lý do'} }) });
        invoices = invoices.map(i => i.id === 1 ? {...i,status:'cancelled'} : i); return send(invoices[0]);
      }
      report.unexpectedApi.push(`${request.method()} ${endpoint}`);
      return send(null, 400);
    });
    const admin = await context.newPage(); admin.on('pageerror', e => report.errors.push(e.message));
    for (const width of [360,768,1280]) {
      await admin.setViewportSize({width,height:900});
      await admin.goto('http://127.0.0.1:5173/admin/invoices');
      const trigger = admin.getByRole('button', {name:'Hủy hóa đơn MO-PHONG-1',exact:true}); await trigger.waitFor();
      assert.equal(await admin.getByRole('button', {name:'Hủy hóa đơn MO-PHONG-2',exact:true}).count(), 0);
      assert.equal(await admin.getByRole('button', {name:'Hủy hóa đơn MO-PHONG-3',exact:true}).count(), 0);
      assert.equal(await admin.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await trigger.click(); const dialog = admin.getByRole('dialog'); await dialog.waitFor();
      await admin.getByLabel('Lý do hủy').fill('   ');
      assert.equal(await admin.getByRole('button',{name:'Xác nhận hủy hóa đơn',exact:true}).isDisabled(),true);
      for(let i=0;i<8;i++){await admin.keyboard.press('Tab');assert.equal(await dialog.evaluate(e=>e.contains(document.activeElement)),true, JSON.stringify(await admin.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id,open:document.querySelector('dialog[open]')!==null}))));}
      for(let i=0;i<8;i++){await admin.keyboard.press('Shift+Tab');assert.equal(await dialog.evaluate(e=>e.contains(document.activeElement)),true);}
      await admin.screenshot({path:path.join(output,`react-cancel-${width}.png`),fullPage:true});
      await admin.keyboard.press('Escape'); assert.equal(await dialog.isVisible(),false);
      assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
      report.mockedAdmin.push({width,overflow:'none',paidCancelHidden:true,focusTrapEscapeRestore:true});
    }
    await admin.getByRole('button',{name:'Hủy hóa đơn MO-PHONG-1',exact:true}).click();
    await admin.getByLabel('Lý do hủy').fill('  Sai kỳ minh họa  ');
    await admin.getByRole('button',{name:'Xác nhận hủy hóa đơn',exact:true}).click();
    await admin.getByText('Lỗi mô phỏng để kiểm giữ lý do',{exact:true}).waitFor();
    assert.equal(await admin.getByLabel('Lý do hủy').inputValue(),'  Sai kỳ minh họa  ');
    assert.equal(cancelCalls[0].cancelReason,'Sai kỳ minh họa');
    failCancel=false;
    await admin.getByRole('button',{name:'Xác nhận hủy hóa đơn',exact:true}).click();
    await admin.getByRole('dialog').waitFor({state:'hidden'});
    assert.equal(cancelCalls.length,2);
    report.cancelMutation='Mock API: trim, preserve reason on error, retry succeeds';
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.unexpectedApi,[]);
    report.status='passed';
  } catch(e){report.status='failed';report.failure=e.message;throw e;}
  finally{fs.writeFileSync(path.join(root,'tasks/week5-web-check.json'),JSON.stringify(report,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
