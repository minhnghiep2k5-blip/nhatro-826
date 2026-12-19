const fs = require('fs');
const path = require('path');
const mysql = require('../../backend/node_modules/mysql2/promise');
const dotenv = require('../../backend/node_modules/dotenv');
const root = path.resolve(__dirname,'../..');
(async()=>{
const result={checkedAt:new Date().toISOString(),scope:'Read-only public HTTP and database counts; no business mutations',http:[]};
for(const [name,url,options] of [
 ['frontend','https://nhatro-826.vercel.app',{}],
 ['rooms','https://nhatro-826-api.onrender.com/api/v1/rooms',{}],
 ['pricing','https://nhatro-826-api.onrender.com/api/v1/pricing',{}],
 ['corsAllowed','https://nhatro-826-api.onrender.com/api/v1/rooms',{method:'OPTIONS',headers:{Origin:'https://nhatro-826.vercel.app','Access-Control-Request-Method':'GET'}}],
 ['corsUnlisted','https://nhatro-826-api.onrender.com/api/v1/rooms',{method:'OPTIONS',headers:{Origin:'https://example.invalid','Access-Control-Request-Method':'GET'}}]
]){const start=Date.now();try{const r=await fetch(url,{...options,signal:AbortSignal.timeout(55000)});const body=await r.text();const item={name,status:r.status,https:new URL(r.url).protocol==='https:',elapsedMs:Date.now()-start,allowOrigin:r.headers.get('access-control-allow-origin'),allowCredentials:r.headers.get('access-control-allow-credentials')}; if(name==='pricing') {try{item.publicPricing=JSON.parse(body)}catch{item.parseError=true}}result.http.push(item)}catch(e){result.http.push({name,error:e.name})}}
try {
const env=dotenv.parse(fs.readFileSync(path.join(root,'.local/hosting-week7.env')));
const db=await mysql.createConnection({host:env.DB_HOST,port:Number(env.DB_PORT),user:env.DB_USERNAME,password:env.DB_PASSWORD,database:env.DB_NAME,ssl:{ca:fs.readFileSync(path.join(root,'.local/aiven-ca.pem')),rejectUnauthorized:true},connectTimeout:15000});
try{result.database={tlsVerified:true,counts:{}};for(const table of ['rooms','tenants','contracts','invoices']){const [rows]=await db.query('SELECT COUNT(*) AS count FROM `'+table+'`');result.database.counts[table]=rows[0].count;} const [states]=await db.query('SELECT status,COUNT(*) AS count FROM rooms GROUP BY status');result.database.roomStates=states;}finally{await db.end()}
}catch(e){result.database={error:e.code||e.name}}
fs.writeFileSync(path.join(root,'tasks/week9-hosting-readonly-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e.name);process.exitCode=1});
