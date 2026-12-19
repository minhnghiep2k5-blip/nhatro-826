const fs=require('fs');const path=require('path');const assert=require('assert/strict');
const mysql=require('../backend/node_modules/mysql2/promise');const dotenv=require('../backend/node_modules/dotenv');
const {databaseSsl}=require('../backend/dist/core/database/database-ssl');
(async()=>{const env=dotenv.parse(fs.readFileSync(path.resolve(__dirname,'../.local/hosting-week7.env')));const options={host:env.DB_HOST,port:Number(env.DB_PORT),user:env.DB_USERNAME,password:env.DB_PASSWORD,database:env.DB_NAME,connectTimeout:15000};const ssl=databaseSsl({DB_SSL:'true'});assert.equal(ssl.rejectUnauthorized,true);assert.equal(ssl.verifyIdentity,true);
const result={checkedAt:new Date().toISOString(),configuration:'Compiled shared helper; bundled project CA; certificate and hostname verification',readOnly:true};
const db=await mysql.createConnection({...options,ssl});try{await db.query('SELECT 1');result.validCaConnected=true;}finally{await db.end()}
try{const wrong=await mysql.createConnection({...options,ssl:{...ssl,ca:require('tls').rootCertificates[0]}});await wrong.end();throw Error('Incorrect CA was accepted');}catch(e){if(e.message==='Incorrect CA was accepted')throw e;result.wrongCaRejected=true;result.wrongCaError=e.code;assert.match(String(e.code),/CERT|VERIFY|SSL|HANDSHAKE/)}
fs.writeFileSync(path.resolve(__dirname,'../tasks/week9-ca-integration.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));})().catch(e=>{console.error(e.code||e.name);process.exitCode=1});
