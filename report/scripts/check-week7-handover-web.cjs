const {chromium,request}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'report/images/week7-handover-correction'),base='http://127.0.0.1:5177';
const expected=JSON.parse(fs.readFileSync(path.join(root,'tasks/week7-db-evidence.json'))).database;
assert.equal(process.env.WEEK7_DATABASE,expected,'Isolated database acknowledgement required');
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
const day=n=>new Date(Date.parse(today+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const report={date:today,environment:'Local React/NestJS/isolated MySQL',checks:[],errors:[]};
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const api=await request.newContext({baseURL:'http://127.0.0.1:3007/api/v1/'});
 let browser;
 try {
  const login=await api.post('auth/login',{data:{email:'admin@nhatro826.vn',password:'Admin@826'}});assert.equal(login.status(),200);
  const token=(await login.json()).data.accessToken;
  const headers={Authorization:'Bearer '+token};
  const code='W7WATER'+String(Date.now()).slice(-7);
  const roomRes=await api.post('admin/rooms',{headers,data:{code,name:'Phòng phân bổ mô phỏng',floor:1,area:20,price:1500000,deposit:1500000,maxOccupants:2}});assert.equal(roomRes.status(),201);
  const room=(await roomRes.json()).data;
  const create=async(startDate,endDate,tenantId,electricStartReading)=>{
    const r=await api.post('admin/contracts',{headers,data:{roomId:room.id,startDate,endDate,monthlyRent:1500000,occupants:1,electricStartReading,tenants:[{tenantId,isRepresentative:true}]}});assert.equal(r.status(),201);return(await r.json()).data;
  };
  const old=await create('2026-11-01','2026-11-10',1,120);
  assert.equal((await api.post('admin/contracts/'+old.id+'/checkout',{headers,data:{checkoutDate:'2026-11-10',electricReading:160,note:'Trả phòng mô phỏng',idempotencyKey:require('node:crypto').randomUUID()}})).status(),201);
  const current=await create('2026-11-11',day(90),2,160);
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).fill('admin@nhatro826.vn');await page.getByLabel('Mật khẩu',{exact:true}).fill('Admin@826');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL('**/admin');
  await page.goto(base+'/admin/invoices');
  await page.getByLabel('Kỳ sinh HĐ',{exact:true}).fill('2026-11');
  await page.getByText('Điện bàn giao và phân bổ nước khi đổi khách',{exact:true}).click();
  await page.getByLabel('Phòng cần đối chiếu',{exact:true}).selectOption(String(room.id));
  await page.getByRole('button',{name:'Xem trước phân bổ',exact:true}).click();
  await page.getByText(/thiếu hoặc mâu thuẫn chỉ số điện/).first().waitFor();
  assert.ok(await page.getByRole('button',{name:'Xác nhận ngày ở và chốt phân bổ',exact:true}).isDisabled());report.checks.push('Missing boundary readings block finalization');
  for(const [id,date,value] of [[old.id,'2026-11-10','160'],[current.id,'2026-11-30','240']]) {
    await page.getByLabel('Hợp đồng ghi điện',{exact:true}).selectOption(String(id));await page.getByLabel('Ngày cuối đoạn sử dụng',{exact:true}).fill(date);await page.getByLabel('Chỉ số điện cuối ngày (kWh)',{exact:true}).fill(value);
    const saved=page.waitForResponse(r=>r.url().endsWith('/admin/meter-events')&&r.request().method()==='POST');await page.getByRole('button',{name:'Lưu mốc điện',exact:true}).click();assert.equal((await saved).status(),201);
  }
  await page.getByRole('button',{name:'Xem trước phân bổ',exact:true}).click();
  const panel=page.getByLabel('Kết quả phân bổ nước',{exact:true});
  await panel.getByText('5.000 ₫',{exact:true}).waitFor();await panel.getByText('10.000 ₫',{exact:true}).waitFor();report.checks.push('UI shows 5000 and 10000 water allocations and actual electric segments');
  await page.screenshot({path:path.join(out,'water-preview-1280.png'),fullPage:true});await page.setViewportSize({width:360,height:900});await page.waitForFunction(()=>document.querySelector('aside').getBoundingClientRect().right<=0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'water-preview-360.png'),fullPage:true});report.checks.push('Allocation preview fits desktop and mobile without page overflow');
  await page.getByRole('button',{name:'Xác nhận ngày ở và chốt phân bổ',exact:true}).click();await panel.getByText(/Đã chốt/).waitFor();
  await page.reload();await page.getByLabel('Kỳ sinh HĐ',{exact:true}).fill('2026-11');await page.getByText('Điện bàn giao và phân bổ nước khi đổi khách',{exact:true}).click();await page.getByLabel('Phòng cần đối chiếu',{exact:true}).selectOption(String(room.id));await page.getByRole('button',{name:'Xem trước phân bổ',exact:true}).click();await panel.getByText(/Đã chốt/).waitFor();report.checks.push('Finalization persists after reload');
  await page.getByText('Điều chỉnh điện bàn giao của kỳ đã chốt',{exact:true}).click();
  await page.getByLabel('Hợp đồng bàn giao',{exact:true}).selectOption(String(old.id));
  await page.getByLabel('Chỉ số bàn giao đã đối chiếu (kWh)',{exact:true}).fill('170');
  await page.getByLabel('Lý do và căn cứ điều chỉnh',{exact:true}).fill('Kiểm giao diện điều chỉnh mô phỏng');
  const confirm=page.getByRole('button',{name:'Lưu điều chỉnh có lịch sử',exact:true});
  assert.ok(await confirm.isDisabled());
  await page.getByLabel('Tôi đã đối chiếu mốc điện với hai bên và xác nhận điều chỉnh',{exact:true}).check();
  const corrected=page.waitForResponse(r=>r.url().endsWith('/admin/room-month-charges/correct-handover')&&r.request().method()==='POST');
  await confirm.click();assert.equal((await corrected).status(),201);
  await page.getByLabel('Lịch sử điều chỉnh điện',{exact:true}).getByText(/160 → 170/).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:path.join(out,'correction-history-360.png'),fullPage:true});
  report.checks.push('Mobile correction requires explicit confirmation, updates paired readings and displays audit history');
  await page.setViewportSize({width:1280,height:900});await page.getByLabel('Tìm hóa đơn hoặc phòng',{exact:true}).fill(code);await page.getByRole('button',{name:'Sinh hóa đơn',exact:true}).click();
  await page.getByText('680.000 ₫',{exact:true}).first().waitFor();await page.getByText('1.255.000 ₫',{exact:true}).first().waitFor();await page.screenshot({path:path.join(out,'water-invoices-1280.png'),fullPage:true});report.checks.push('Generate action creates the two expected invoices after finalization');
  assert.equal(report.errors.length,0);report.status='passed';console.log(JSON.stringify(report));
 }finally{if(browser)await browser.close();await api.dispose();}
})().catch(e=>{report.status='failed';report.error=e.message;console.error(e);process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(root,'tasks/week7-handover-correction-browser.json'),JSON.stringify(report,null,2)));
