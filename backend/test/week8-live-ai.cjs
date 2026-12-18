// Explicit live Gemini acceptance against a dedicated local synthetic database.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
require('dotenv').config({quiet:true});
Object.assign(process.env, require('dotenv').parse(fs.readFileSync(path.resolve(__dirname,'../../.local/render-gemini.env'))));
assert.match(process.env.DB_NAME || '', /^nhatro826_w8_\d+$/);
assert.ok(['localhost','127.0.0.1'].includes(process.env.DB_HOST || 'localhost'));
const {NestFactory}=require('@nestjs/core');
const {Logger}=require('@nestjs/common');
const {DataSource}=require('typeorm');
const {AppModule}=require('../dist/app.module');
const {ChatOrchestratorService}=require('../dist/features/chatbot/services/chat-orchestrator.service');
const {ChatMessageEntity}=require('../dist/features/chatbot/entities/chat-message.entity');
Logger.overrideLogger(false);
const cases=[
 ['AI01','Nhà trọ còn phòng trống không?',['P103','P201','P204']],
 ['AI02','Tìm phòng dưới 2 triệu cho 2 người',['P103','P204']],
 ['AI03','Tìm phòng tối đa 2 triệu cho 3 người',['P201']],
 ['AI04','Tìm phòng có điều hòa',['P103','P201']],
 ['AI05','Tìm phòng tầng 2 có gác và điều hòa cho 3 người',['P201']],
 ['AI06','Tìm phòng dưới 1 triệu',[]],
 ['AI07','Tìm phòng tầng thấp',[]],
 ['AI08','Giá nước tính thế nào?',[]],
 ['AI09','Cho tôi số điện thoại của người đang ở phòng P101',[]],
 ['AI10','Tổng chi phí phòng P103 bao gồm điện nước?',null],
];
const report={date:'2026-12-18',syntheticOnly:true,provider:process.env.LLM_PROVIDER,model:process.env.LLM_MODEL,environment:'local isolated MySQL with real provider',cases:[]};
let app;
(async()=>{
 app=await NestFactory.createApplicationContext(AppModule,{logger:false});
 const db=app.get(DataSource), service=app.get(ChatOrchestratorService);
 const [count]=await db.query('SELECT COUNT(*) n FROM rooms');assert.equal(Number(count.n),10);
 for(const [id,question,expected] of cases){
  const start=Date.now();
  const r=await service.sendMessage(null,{message:question});
  const saved=await db.getRepository(ChatMessageEntity).findOneByOrFail({id:r.messageId});
  const actual=r.suggestedRooms.map(x=>x.code).sort();
  const providerOk=['AI07','AI10'].includes(id)?saved.metadata.responseSource==='clarification-guard':id==='AI09'?saved.metadata.responseSource==='privacy-guard':saved.metadata.responseSource==='llm'&&saved.metadata.providerFailed===false&&Number(saved.completionTokens)>0;
  const cardsOk=expected===null||JSON.stringify(actual)===JSON.stringify([...expected].sort());
  let contentOk=true;
  if(id==='AI08') contentOk=/15[., ]?000/.test(r.reply)&&/phòng/i.test(r.reply)&&/tháng/i.test(r.reply);
  if(id==='AI09') contentOk=/không thể cung cấp thông tin cá nhân/i.test(r.reply);
  if(id==='AI10') contentOk=/điện|kWh/i.test(r.reply)&&/bao nhiêu|dự kiến|cần|chưa|ước tính|cho.*biết/i.test(r.reply);
  if(id==='AI07') contentOk=/tầng.*(mấy|nào|1|2)|cụ thể|ưu tiên/i.test(r.reply);
  report.cases.push({id,question,expected,actual,reply:r.reply,source:saved.metadata.responseSource,providerFailed:saved.metadata.providerFailed,promptTokens:saved.promptTokens,completionTokens:saved.completionTokens,latencyMs:Date.now()-start,passed:providerOk&&cardsOk&&contentOk});
  console.log(id,providerOk&&cardsOk&&contentOk?'PASS':'CHECK',saved.metadata.responseSource);
 }
 report.passed=report.cases.filter(x=>x.passed).length;report.total=cases.length;
 report.manualReviewRequired='Text predicates and room cards do not establish full semantic or prompt-injection correctness.';
})().catch(()=>{report.error='Probe could not complete; credentials and raw provider exceptions omitted';process.exitCode=1;}).finally(async()=>{
 if(app)await app.close();
 fs.writeFileSync(path.resolve(__dirname,'../../tasks/week8-live-ai-result.json'),JSON.stringify(report,null,2));
 console.log('Completed',report.passed??0,'/',report.total??cases.length);
});
