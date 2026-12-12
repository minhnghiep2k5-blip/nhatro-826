// Live provider probe with synthetic public data only; never prints credentials.
require('dotenv').config({quiet:true});
const fs=require('node:fs'),path=require('node:path');
const {ConfigService}=require('@nestjs/config');
const {Logger}=require('@nestjs/common');
const {LlmClientService}=require('../dist/features/chatbot/providers/llm-client.service');
Logger.overrideLogger(false);
const report={date:'2026-12-13',syntheticOnly:true,httpStatuses:[],smtp:{credentialsPresent:Boolean(process.env.SMTP_USER&&process.env.SMTP_PASS),transportImplemented:fs.readFileSync(path.join(__dirname,'../src/core/mail/mail.service.ts'),'utf8').includes('nodemailer.createTransport'),sent:false},hosting:{adminBrowserAvailable:false,migrationApplied:false}};
const original=global.fetch;
global.fetch=async(...args)=>{const res=await original(...args);report.httpStatuses.push(res.status);return res;};
(async()=>{
 const client=new LlmClientService(new ConfigService({llm:{provider:process.env.LLM_PROVIDER,model:process.env.LLM_MODEL,apiKey:process.env.LLM_API_KEY,timeoutMs:20000}}));
 report.provider=process.env.LLM_PROVIDER;report.model=process.env.LLM_MODEL;
 const tools=[{name:'get_water_price',description:'Read the public monthly water price. Must call for a water-price question.',parameters:{type:'object',properties:{}}}];
 const prompt='Bạn kiểm thử công cụ với dữ liệu mô phỏng. Khi được hỏi giá nước, bắt buộc gọi get_water_price rồi trả lời đúng kết quả công cụ, không đoán.';
 const messages=[{role:'user',content:'Tiền nước cho một phòng mỗi tháng là bao nhiêu?'}];
 const first=await client.chat({systemPrompt:prompt,messages,tools});
 report.toolCalled=first.toolCalls.some(t=>t.name==='get_water_price');
 if(!report.toolCalled)throw Error('TOOL_NOT_CALLED');
 const second=await client.chat({systemPrompt:prompt,messages:[...messages,{role:'tool',toolName:'get_water_price',content:JSON.stringify({amount:15000,currency:'VND',unit:'room/month',simulated:true})}],tools});
 report.answerUsesWaterPrice=/15[., ]?000|15\s*(nghìn|ngàn|k)/i.test(second.text);report.status=report.answerUsesWaterPrice?'passed':'failed';
 if(!report.answerUsesWaterPrice)process.exitCode=1;
})().catch(()=>{report.status='blocked';report.reason=report.httpStatuses.length?'Provider HTTP '+report.httpStatuses.at(-1):'Provider connection failed or timed out';process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(__dirname,'../../tasks/week7-provider-check.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));});
