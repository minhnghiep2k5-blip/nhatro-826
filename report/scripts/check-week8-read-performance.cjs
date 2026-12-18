const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {performance}=require('node:perf_hooks');
const report={date:'2026-12-18',environment:'local API 3007 with isolated week7 MySQL fixture',node:process.version,platform:os.platform(),cpu:os.cpus()[0]?.model,concurrency:1,warmup:3,samples:[],hosting:[]};
(async()=>{
 for(let i=0;i<28;i++){
  const start=performance.now();const r=await fetch('http://127.0.0.1:3007/api/v1/rooms',{signal:AbortSignal.timeout(15000)});await r.text();
  if(i>=3)report.samples.push({status:r.status,ms:Math.round((performance.now()-start)*100)/100});
 }
 const sorted=report.samples.map(x=>x.ms).sort((a,b)=>a-b);report.p95Ms=sorted[Math.ceil(.95*sorted.length)-1];report.errorCount=report.samples.filter(x=>x.status!==200).length;
 for(const url of ['https://nhatro-826.vercel.app','https://nhatro-826-api.onrender.com/api/v1/rooms']) {
  const start=performance.now();try{const r=await fetch(url,{signal:AbortSignal.timeout(25000)});await r.text();report.hosting.push({url,status:r.status,ms:Math.round(performance.now()-start)});}catch{report.hosting.push({url,status:'timeout-or-network-error'});}
 }
 report.limitation='Small sequential local read sample, not a load test, LLM latency or proof of deployed revision.';
})().catch(()=>{report.error='Local measurement incomplete';}).finally(()=>{fs.writeFileSync(path.resolve(__dirname,'../../tasks/week8-read-performance.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({p95Ms:report.p95Ms,errors:report.errorCount,hosting:report.hosting}));});
