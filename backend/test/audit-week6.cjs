require('dotenv').config({quiet:true});
const mysql=require('mysql2/promise'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const file=path.resolve(__dirname,'../../tasks/week6-db-evidence.json'),e=JSON.parse(fs.readFileSync(file));
(async()=>{assert.match(e.database,/^nhatro826_w6_\d+$/);assert.ok(['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST||'localhost'));const c=await mysql.createConnection({host:process.env.DB_HOST||'localhost',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:e.database});try{
 const [rows]=await c.query('SELECT CONSTRAINT_TYPE AS type,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=? GROUP BY CONSTRAINT_TYPE',[e.database]);e.constraints=Object.fromEntries(rows.map(r=>[r.type,r.n]));assert.equal(e.constraints['FOREIGN KEY'],34);assert.equal(e.constraints.CHECK,8);
 const [[before]]=await c.query('SELECT COUNT(*) AS n FROM rooms');
 const r=spawnSync(process.execPath,['-r','ts-node/register/transpile-only','-r','tsconfig-paths/register','src/core/database/seeds/demo-pi42.seed.ts'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8',timeout:120000,env:{...process.env,NODE_ENV:'test',DB_NAME:e.database,ALLOW_DEMO_SEED:'true'}});
 assert.notEqual(r.status,0);assert.match(r.stderr,/Seed demo chỉ chạy|đã có dữ liệu|chưa có dữ liệu|rỗng/);
 const [[after]]=await c.query('SELECT COUNT(*) AS n FROM rooms');assert.equal(after.n,before.n);e.reseedGuard='passed, rejects populated database and preserves room count';
 const [[dates]]=await c.query("SELECT COUNT(*) AS n FROM payments WHERE paid_at > '2026-12-11 23:59:59'");assert.equal(dates.n,0);e.paymentDates='No payment later than actual report date 2026-12-11';
 console.log(JSON.stringify({constraints:e.constraints,reseedGuard:e.reseedGuard}));fs.writeFileSync(file,JSON.stringify(e,null,2));
}finally{await c.end();}})().catch(err=>{console.error(err.message);process.exitCode=1;});
