const fs=require('fs'),assert=require('assert/strict');
const mysql=require('../backend/node_modules/mysql2/promise');
const dotenv=require('../backend/node_modules/dotenv');
(async()=>{
 const env=dotenv.parse(fs.readFileSync('backend/.env'));
 assert.ok(['localhost','127.0.0.1','::1'].includes(env.DB_HOST||'localhost'));
 const database=JSON.parse(fs.readFileSync('tasks/week9-demo-db-evidence.json')).database;
 assert.match(database,/^nhatro826_w9_\d+$/);
 const db=await mysql.createConnection({host:env.DB_HOST||'localhost',port:Number(env.DB_PORT||3306),user:env.DB_USERNAME,password:env.DB_PASSWORD,database});
 try{
  const [[sums]]=await db.query(`SELECT COUNT(*) n FROM invoices i WHERE i.total_amount != (SELECT COALESCE(SUM(amount),0) FROM invoice_items WHERE invoice_id=i.id)-i.discount_amount OR i.paid_amount != (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_id=i.id AND reversed_at IS NULL)`);
  const [[missing]]=await db.query('SELECT COUNT(*) n FROM invoices i WHERE NOT EXISTS(SELECT 1 FROM invoice_items x WHERE x.invoice_id=i.id)');
  const [[amenities]]=await db.query('SELECT COUNT(*) n FROM rooms r WHERE NOT EXISTS(SELECT 1 FROM room_amenities ra WHERE ra.room_id=r.id)');
  const counts={};for(const table of ['invoices','invoice_items','payments']){const [[row]]=await db.query('SELECT COUNT(*) n FROM '+table);counts[table]=row.n;}
  const result={checkedAt:new Date().toISOString(),database,invoiceAmountMismatches:sums.n,invoicesWithoutItems:missing.n,roomsWithoutAmenities:amenities.n,counts,hostedDataChanged:false};
  fs.writeFileSync('tasks/week9-demo-consistency.json',JSON.stringify(result,null,2)+'\n');
  assert.equal(sums.n,0);assert.equal(missing.n,0);assert.equal(amenities.n,0);
  console.log(JSON.stringify(result));
 }finally{await db.end();}
})().catch(e=>{console.error(e.code||e.name);process.exitCode=1;});
