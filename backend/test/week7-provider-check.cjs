// Live provider probe with synthetic public data only; never prints credentials.
require('dotenv').config({quiet:true});
const fs=require('node:fs'),path=require('node:path');
const {ConfigService}=require('@nestjs/config');
const {Logger}=require('@nestjs/common');
const {classifyProviderFailure}=require('./provider-diagnostics.cjs');
const {LlmClientService}=require('../dist/features/chatbot/providers/llm-client.service');
Logger.overrideLogger(false);
const report={date:new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'}),syntheticOnly:true,httpStatuses:[],smtp:{credentialsPresent:Boolean(process.env.SMTP_USER&&process.env.SMTP_PASS),transportImplemented:fs.readFileSync(path.join(__dirname,'../src/core/mail/mail.service.ts'),'utf8').includes('nodemailer.createTransport'),sent:false},hosting:{checkedByThisScript:false}};
const original=global.fetch;
global.fetch=async(...args)=>{const res=await original(...args);report.httpStatuses.push(res.status);if(!res.ok){let body={};try{body=await res.clone().json();}catch{}report.failure=classifyProviderFailure(res.status,body);}return res;};
(async()=>{
 const client=new LlmClientService(new ConfigService({llm:{provider:process.env.LLM_PROVIDER,model:process.env.LLM_MODEL,apiKey:process.env.LLM_API_KEY,geminiBackend:process.env.LLM_GEMINI_BACKEND,timeoutMs:20000}}));
 if(!client.isConfigured())throw Error('MISSING_KEY');
 report.provider=process.env.LLM_PROVIDER;report.model=process.env.LLM_MODEL;report.endpointFamily=report.provider==='gemini'?(process.env.LLM_GEMINI_BACKEND==='vertex-express'?'vertex-express':'gemini-developer'):'openai';
 const tools=[{name:'get_water_price',description:'Read the public monthly water price. Must call for a water-price question.',parameters:{type:'object',properties:{}}}];
 const prompt='Bạn kiểm thử công cụ với dữ liệu mô phỏng. Khi được hỏi giá nước, bắt buộc gọi get_water_price rồi trả lời đúng kết quả công cụ, không đoán.';
 const messages=[{role:'user',content:'Tiền nước cho một phòng mỗi tháng là bao nhiêu?'}];
 const first=await client.chat({systemPrompt:prompt,messages,tools});
 report.toolCalled=first.toolCalls.some(t=>t.name==='get_water_price');
 if(!report.toolCalled)throw Error('TOOL_NOT_CALLED');
 const second=await client.chat({systemPrompt:prompt,messages:[...messages,{role:'tool',toolName:'get_water_price',content:JSON.stringify({amount:15000,currency:'VND',unit:'room/month',simulated:true})}],tools});
 report.answerUsesWaterPrice=/15[., ]?000|15\s*(nghìn|ngàn|k)/i.test(second.text);report.status=report.answerUsesWaterPrice?'passed':'failed';
 if(!report.answerUsesWaterPrice)process.exitCode=1;
})().catch(error=>{report.status=error?.message==='TOOL_NOT_CALLED'?'failed':'blocked';report.reason=error?.message==='MISSING_KEY'?'Missing provider key':error?.message==='TOOL_NOT_CALLED'?'Provider did not call required tool':report.failure?'Provider HTTP '+report.failure.httpStatus+' ('+report.failure.category+')':'Provider connection failed or timed out';process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(__dirname,'../../tasks/week7-provider-check.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));});
