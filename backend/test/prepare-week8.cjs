// Creates a NEW local test schema only. Does not drop/reset existing databases.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const week = process.env.DEMO_WEEK || '8';
assert.ok(['8', '9'].includes(week), 'Only week 8 or 9 fixture supported');
const name = 'nhatro826_w' + week + '_' + Date.now();
const evidence = { date: new Date().toISOString().slice(0,10), database: name, isolated: true, steps: [] };
function run(args) {
  const result = spawnSync(process.execPath, ['-r','ts-node/register/transpile-only','-r','tsconfig-paths/register',...args], {
    cwd: path.resolve(__dirname,'..'), encoding:'utf8', timeout:120000,
    env:{...process.env,DB_NAME:name,NODE_ENV:'test',ALLOW_DEMO_SEED:'true'},
  });
  if(result.status!==0) throw new Error((result.stderr || result.stdout || String(result.error)).slice(-3000));
  evidence.steps.push(args[args.length-1]); console.log('PASS',args[args.length-1]);
}
(async()=>{
  assert.ok(['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST || 'localhost'),'Only local MySQL allowed');
  const connection=await mysql.createConnection({host:process.env.DB_HOST||'localhost',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,dateStrings:['DATE']});
  try {
    await connection.query('CREATE DATABASE `'+name+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('Created isolated database',name);
    run(['node_modules/typeorm/cli.js','-d','src/core/database/data-source.ts','migration:run']);
    run(['src/core/database/seeds/base.seed.ts']);
    run(['src/core/database/seeds/demo-pi42.seed.ts']);
    await connection.changeUser({database:name});
    const [tables]=await connection.query('SHOW TABLES');evidence.tableCount=tables.length;
    evidence.counts={};
    for(const table of ['rooms','users','tenants','contracts','invoices','invoice_items','payments','room_amenities','knowledge_base']) {
      const [[row]]=await connection.query('SELECT COUNT(*) AS n FROM `'+table+'`');evidence.counts[table]=row.n;
    }
    assert.equal(evidence.counts.rooms,10);assert.equal(evidence.counts.tenants,20);
    assert.equal(evidence.counts.contracts,20);assert.equal(evidence.counts.invoices,20);
    const [[invalid]]=await connection.query(`SELECT COUNT(*) AS n FROM invoices i WHERE i.total_amount != (SELECT COALESCE(SUM(amount),0) FROM invoice_items WHERE invoice_id=i.id) OR i.paid_amount != (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id=i.id)`);
    assert.equal(invalid.n,0,'Invoice totals/payment sums must match rows');
    const [[missing]]=await connection.query('SELECT COUNT(*) AS n FROM rooms r WHERE NOT EXISTS(SELECT 1 FROM room_amenities ra WHERE ra.room_id=r.id)');
    assert.equal(missing.n,0,'All demo rooms require explicit amenities');
    const [[water]]=await connection.query("SELECT pricing_method,unit_price FROM utility_prices WHERE type='water' ORDER BY effective_from DESC LIMIT 1");
    assert.equal(water.pricing_method,'per_room');assert.equal(Number(water.unit_price),15000);
    evidence.status='passed';console.log(JSON.stringify(evidence));
  } finally {await connection.end();}
})().catch(e=>{evidence.status='failed';evidence.error=e.message;console.error(e.message);process.exitCode=1;}).finally(()=>{
  fs.writeFileSync(path.resolve(__dirname,'../../tasks/week'+week+(week === '9' ? '-demo' : '')+'-db-evidence.json'),JSON.stringify(evidence,null,2));
});
