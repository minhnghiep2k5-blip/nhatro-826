const {chromium,request}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'report/images/week7-replacement');
const expected=JSON.parse(fs.readFileSync(path.join(root,'tasks/week7-db-evidence.json'))).database;
assert.equal(process.env.WEEK7_DATABASE,expected,'Isolated database acknowledgement required');
const report={date:'2026-12-13',environment:'Local React/NestJS/isolated MySQL; simulated data',checks:[],errors:[]};
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const api=await request.newContext({baseURL:'http://127.0.0.1:3007/api/v1/'});let browser;
 try {
  const login=await api.post('auth/login',{data:{email:'admin@nhatro826.vn',password:'Admin@826'}});assert.equal(login.status(),200);
  const headers={Authorization:'Bearer '+(await login.json()).data.accessToken};
  const post=async(url,data)=>{const r=await api.post(url,{headers,data});assert.equal(r.status(),201,await r.text());return(await r.json()).data;};
  const code='W7LINK'+String(Date.now()).slice(-8);
  const room=await post('admin/rooms',{code,name:'Phòng quyết toán mô phỏng',floor:1,area:20,price:1500000,deposit:1500000,maxOccupants:2});
  const c=await post('admin/contracts',{roomId:room.id,startDate:'2026-11-01',endDate:'2027-03-31',monthlyRent:1500000,deposit:1500000,occupants:1,electricStartReading:120,tenants:[{tenantId:1,isRepresentative:true}]});
  const uuid=()=>require('node:crypto').randomUUID();
  await post(`admin/contracts/${c.id}/checkout`,{checkoutDate:'2026-11-10',electricReading:160,note:'Trả phòng mô phỏng',idempotencyKey:uuid()});
  const pool=await post('admin/room-month-charges/preview',{roomId:room.id,period:'2026-11'});
  await post('admin/room-month-charges/finalize',{roomId:room.id,period:'2026-11',expectedVersion:pool.version});
  await post(`admin/contracts/${c.id}/settlement-invoices`,{});
  const preview=await post(`admin/contracts/${c.id}/settlement-preview`,{}), inv=preview.invoices[0];
  await post(`admin/invoices/${inv.id}/cancel`,{cancelReason:'Mô phỏng thay nháp lần một'});
  const next=await post('admin/invoices/generate',{period:'2026-11',contractIds:[c.id]});
  const second=next.generated[0];
  await post(`admin/invoices/${second.id}/cancel`,{cancelReason:'Mô phỏng thay nháp lần hai'});
  const last=await post('admin/invoices/generate',{period:'2026-11',contractIds:[c.id]});
  const third=last.generated[0];
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto('http://127.0.0.1:5177/login');await page.getByLabel('Email',{exact:true}).fill('admin@nhatro826.vn');await page.getByLabel('Mật khẩu',{exact:true}).fill('Admin@826');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL('**/admin');
  await page.goto('http://127.0.0.1:5177/admin/invoices?keyword='+code);
  await page.getByRole('row').filter({hasText:third.code}).getByRole('button',{name:'Lịch sử thu',exact:true}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('heading',{name:'Lịch sử hóa đơn '+third.code,exact:true}).waitFor();
  await dialog.getByRole('button',{name:'Xem hóa đơn trước',exact:true}).click();
  await dialog.getByRole('heading',{name:'Lịch sử hóa đơn '+second.code,exact:true}).waitFor();
  await dialog.getByText('Lý do hủy: Mô phỏng thay nháp lần hai',{exact:true}).waitFor();
  report.checks.push('Newest invoice navigates to immediate predecessor with preserved cancellation reason');
  await dialog.screenshot({path:path.join(out,'replacement-chain-1280.png')});
  await page.setViewportSize({width:360,height:900});await page.waitForFunction(()=>document.querySelector('aside').getBoundingClientRect().right<=0);
  assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth));await dialog.screenshot({path:path.join(out,'replacement-chain-360.png')});report.checks.push('Chain controls fit desktop and mobile');
  await dialog.getByRole('button',{name:'Xem hóa đơn trước',exact:true}).click();
  await dialog.getByRole('heading',{name:'Lịch sử hóa đơn '+inv.code,exact:true}).waitFor();
  await dialog.getByText('Lý do hủy: Mô phỏng thay nháp lần một',{exact:true}).waitFor();
  assert.equal(await dialog.getByRole('button',{name:'Xem hóa đơn trước',exact:true}).count(),0);
  await dialog.getByRole('button',{name:'Xem hóa đơn thay thế',exact:true}).click();await dialog.getByRole('heading',{name:'Lịch sử hóa đơn '+second.code,exact:true}).waitFor();
  await dialog.getByRole('button',{name:'Xem hóa đơn thay thế',exact:true}).click();await dialog.getByRole('heading',{name:'Lịch sử hóa đơn '+third.code,exact:true}).waitFor();
  report.checks.push('Bidirectional navigation follows all three invoices without skipping history');
  for(const [id,previous] of [[inv.id,null],[second.id,inv.id],[third.id,second.id]]) {
    const response=await api.get(`admin/invoices/${id}`,{headers});assert.equal(response.status(),200);const d=(await response.json()).data;
    assert.equal(d.replacesInvoiceId,previous);assert.equal(d.totalAmount,655000);assert.equal(d.remainingAmount,id===third.id?655000:0);
  }
  report.checks.push('Original totals retained; only newest invoice contributes remaining debt');
  assert.equal(report.errors.length,0);report.status='passed';console.log(JSON.stringify(report));
 }finally{if(browser)await browser.close();await api.dispose();}
})().catch(e=>{report.status='failed';report.error=e.message;console.error(e);process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(root,'tasks/week7-replacement-browser-check.json'),JSON.stringify(report,null,2)));
