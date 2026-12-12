const {chromium,request}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'report/images/week7-renewal'),base='http://127.0.0.1:5177';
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
  const code='W7REN'+String(Date.now()).slice(-7);
  const roomRes=await api.post('admin/rooms',{headers,data:{code,name:'Phòng gia hạn mô phỏng',floor:1,area:20,price:1500000,deposit:1500000,maxOccupants:2}});assert.equal(roomRes.status(),201);
  const room=(await roomRes.json()).data;
  const contractRes=await api.post('admin/contracts',{headers,data:{roomId:room.id,startDate:day(-90),endDate:day(-1),monthlyRent:1500000,deposit:1500000,occupants:1,electricStartReading:120,tenants:[{tenantId:1,isRepresentative:true}]}});assert.equal(contractRes.status(),201);
  const old=(await contractRes.json()).data;
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).fill('admin@nhatro826.vn');await page.getByLabel('Mật khẩu',{exact:true}).fill('Admin@826');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL('**/admin');
  await page.goto(base+'/admin/contracts?keyword='+code);
  await page.getByRole('button',{name:'Gia hạn',exact:true}).click();await page.getByLabel('Ngày kết thúc mới',{exact:true}).fill(day(90));await page.getByRole('button',{name:'Xác nhận gia hạn',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});
  const oldRow=page.getByRole('row').filter({hasText:old.code});await oldRow.getByText('Hiệu lực',{exact:true}).waitFor();await page.getByRole('table').getByText('Chờ hiệu lực',{exact:true}).waitFor();report.checks.push('Renewal is planned while previous contract remains active');
  await page.reload();await page.getByRole('button',{name:'Xác nhận bàn giao',exact:true}).click();
  const submit=page.getByRole('button',{name:'Kích hoạt gia hạn',exact:true});assert.ok(await submit.isDisabled());
  await page.getByLabel('Chỉ số điện bàn giao (kWh)',{exact:true}).fill('-1');assert.ok(await submit.isDisabled());
  await page.getByLabel('Chỉ số điện bàn giao (kWh)',{exact:true}).fill('119');
  const rejected=page.waitForResponse(r=>r.url().endsWith('/activate')&&r.request().method()==='POST');await submit.click();assert.equal((await rejected).status(),400);assert.ok(await page.getByRole('dialog').isVisible());report.checks.push('Blank/negative values blocked and API rejects decreasing reading without closing dialog');
  await page.getByLabel('Chỉ số điện bàn giao (kWh)',{exact:true}).fill('160');
  await page.screenshot({path:path.join(out,'handover-1280.png')});await page.setViewportSize({width:360,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'handover-360.png')});report.checks.push('Handover dialog fits 360px and 1280px');
  await submit.click();await page.getByRole('dialog').waitFor({state:'hidden'});await page.setViewportSize({width:1280,height:900});await page.reload();await oldRow.getByText('Đã kết thúc',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Xác nhận bàn giao',exact:true}).count(),0);await page.screenshot({path:path.join(out,'activated-1280.png'),fullPage:true});report.checks.push('Activation persists and previous contract is ended after reload');
  const history=await api.get('admin/contracts/'+old.id,{headers});assert.equal((await history.json()).data.status,'ended');
  assert.equal(report.errors.length,0);report.status='passed';console.log(JSON.stringify(report));
 }finally{if(browser)await browser.close();await api.dispose();}
})().catch(e=>{report.status='failed';report.error=e.message;console.error(e);process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(root,'tasks/week7-renewal-browser-check.json'),JSON.stringify(report,null,2)));
