// Read-only comparison: never infer historical invoice lines from a total.
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const mysql = require('../backend/node_modules/mysql2/promise');
const dotenv = require('../backend/node_modules/dotenv');
const { databaseSsl } = require('../backend/dist/core/database/database-ssl');
const root = path.resolve(__dirname, '..');
const readEnv = file => dotenv.parse(fs.readFileSync(path.join(root, file)));
const fields = ['code', 'period', 'type', 'subtotal', 'discount_amount', 'total_amount', 'paid_amount', 'status', 'rent', 'electric_old', 'electric_new'];
const query = `SELECT i.id,i.code,i.period,i.type,i.subtotal,i.discount_amount,i.total_amount,i.paid_amount,i.status,
 c.monthly_rent AS rent,m.electric_old,m.electric_new,
 (SELECT COUNT(*) FROM invoice_items x WHERE x.invoice_id=i.id) AS item_count,
 (SELECT COUNT(*) FROM payments p WHERE p.invoice_id=i.id) AS payment_count,
 (SELECT COALESCE(SUM(x.amount),0) FROM invoice_items x WHERE x.invoice_id=i.id) AS item_sum
 FROM invoices i JOIN contracts c ON c.id=i.contract_id LEFT JOIN meter_readings m ON m.id=i.meter_reading_id ORDER BY i.id`;
(async () => {
 const remote = readEnv('.local/hosting-week7.env'), local = readEnv('backend/.env');
 assert.ok(['localhost','127.0.0.1','::1'].includes(local.DB_HOST || 'localhost'));
 const db = JSON.parse(fs.readFileSync(path.join(root,'tasks/week9-demo-db-evidence.json'))).database;
 assert.match(db,/^nhatro826_w9_\d+$/);
 const connections = [];
 try {
  const source = await mysql.createConnection({host:remote.DB_HOST,port:Number(remote.DB_PORT),user:remote.DB_USERNAME,password:remote.DB_PASSWORD,database:remote.DB_NAME,ssl:databaseSsl({DB_SSL:'true'}),connectTimeout:20000}); connections.push(source);
  const reference = await mysql.createConnection({host:local.DB_HOST||'localhost',port:Number(local.DB_PORT||3306),user:local.DB_USERNAME,password:local.DB_PASSWORD,database:db}); connections.push(reference);
  await source.query('START TRANSACTION READ ONLY');
  const [online] = await source.query(query), [seed] = await reference.query(query);
  const missing = online.filter(x=>Number(x.item_count)===0);
  const comparisons = missing.map(row=>{
   const candidate=seed.find(x=>x.code===row.code);
   const mismatchedFields=candidate ? fields.filter(key=>String(row[key])!==String(candidate[key])) : ['noMatchingSeedCode'];
   return {invoiceId:row.id,code:row.code,itemCount:Number(row.item_count),paymentCount:Number(row.payment_count),candidateFound:!!candidate,mismatchedFields,canRestoreAutomatically:false};
  });
  const legacyStatuses=['paid','paid','unpaid','partially_paid','overdue','draft'];
  const legacyHeaderMatches=missing.filter(row=>{
   const i=Number(row.code.replace('HDN-2026-',''))-1;
   if(!Number.isInteger(i)||i<0||i>=20)return false;
   const status=legacyStatuses[i%6],paid=status==='paid'?2350000:status==='partially_paid'?1000000:0;
   return row.period===`2026-${String(i%12+1).padStart(2,'0')}`&&Number(row.total_amount)===2350000&&Number(row.paid_amount)===paid&&row.status===status;
  }).length;
  const result={checkedAt:new Date().toISOString(),mode:'SELECT only; read-only source transaction',onlineInvoiceCount:online.length,missingItemCount:missing.length,referenceDatabase:db,referenceInvoiceCount:seed.length,comparisons,legacySeed:{commits:['055234b','563beca'],path:'backend/src/core/database/seeds/demo-pi42.seed.ts',finding:'Old seed inserted invoice headers only; no invoice_items or payments inserts',matchingLegacyHeaders:legacyHeaderMatches},productionWrites:false,decision:'No source-proven historical line snapshots; preserve originals. Fresh isolated seed is a replacement demonstration dataset, not a restoration of hosting invoices.'};
  await source.rollback();
  fs.writeFileSync(path.join(root,'tasks/legacy-invoice-source-audit.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({onlineInvoiceCount:online.length,missingItemCount:missing.length,matchingSeedCodes:comparisons.filter(x=>x.candidateFound).length,exactHeaderMatches:comparisons.filter(x=>x.mismatchedFields.length===0).length,matchingLegacyHeaders:legacyHeaderMatches,productionWrites:false}));
 } finally {for(const connection of connections) await connection.end();}
})().catch(e=>{console.error(e.code||e.name);process.exitCode=1;});
