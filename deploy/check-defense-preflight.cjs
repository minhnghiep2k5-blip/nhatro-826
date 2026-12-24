const fs=require('fs'),assert=require('assert/strict');
const base='https://nhatro-826-api.onrender.com/api/v1';
(async()=>{
 const result={checkedAt:new Date().toISOString(),scope:'Read-only demo preflight; login only, no business writes',checks:[]};
 async function get(route,token){const r=await fetch(base+route,{headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(45000)});assert.equal(r.status,200,route);return (await r.json()).data;}
 const health=await get('/health');result.revision=health.revision;
 const web=await fetch('https://nhatro-826.vercel.app/login',{signal:AbortSignal.timeout(30000)});assert.equal(web.status,200);result.checks.push('Frontend login page and API health reachable');
 const c=require('../backend/node_modules/dotenv').parse(fs.readFileSync('.local/hosting-admin-check.env'));
 const login=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:c.ADMIN_EMAIL,password:c.ADMIN_PASSWORD}),signal:AbortSignal.timeout(45000)});assert.equal(login.status,200);const token=(await login.json()).data.accessToken;
 const paid=await get('/admin/invoices/22',token),cancelled=await get('/admin/invoices/25',token);
 assert.equal(Number(paid.totalAmount),1655000);assert.equal(Number(paid.paidAmount),1655000);assert.equal(paid.status,'paid');assert.equal(paid.payments.length,2);assert.deepEqual(paid.payments.map(p=>Number(p.amount)).sort((a,b)=>a-b),[155000,1500000]);
 result.checks.push('Invoice 22: two receipts total 1655000, paid');
 assert.equal(cancelled.status,'cancelled');assert.equal(Number(cancelled.paidAmount),0);assert.equal(cancelled.payments.length,2);assert.ok(cancelled.payments.every(p=>p.reversedAt));result.checks.push('Invoice 25: cancelled, both synthetic receipts reversed, net zero');
 result.invoices=[{id:22,total:1655000,paid:1655000,status:paid.status},{id:25,paid:0,status:cancelled.status}];result.status='passed';
 fs.writeFileSync('tasks/defense-preflight-20261224.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1;});
