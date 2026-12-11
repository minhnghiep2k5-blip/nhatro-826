// Render reproducible Graphviz diagrams from reviewed schema evidence.
// Install @viz-js/viz and sharp in a temporary tools directory; provide module paths below.
const fs = require('node:fs');
const path = require('node:path');
const { instance } = require(process.env.VIZ_MODULE_PATH || '@viz-js/viz');
const sharp = require(process.env.SHARP_MODULE_PATH || 'sharp');
const report = path.resolve(__dirname, '..');
const evidence = JSON.parse(fs.readFileSync(path.join(report, '../tasks/week4-schema-evidence.json'), 'utf8'));
const output = path.join(report, 'images');
const sources = path.join(report, 'diagrams');
fs.mkdirSync(sources, {recursive:true});
const q = x => JSON.stringify(x).replaceAll('\\\\l', '\\l');
const base = 'graph [bgcolor="white", pad=0.3, nodesep=0.45, ranksep=0.8, fontname="Arial", fontsize=18]; node [shape=record, fontname="Arial", fontsize=12, style="filled", fillcolor="#f0f7f3", color="#27624d"]; edge [fontname="Arial", fontsize=10, color="#65766e"];';
const cols = table => evidence.columns.filter(c => c.tableName === table);
const unique = (table,column) => evidence.indexes.some(i=>i.tableName===table && i.nonUnique===0 && i.columnsList===column);
function relation(f, uml=false) {
  const c = cols(f.child).find(c=>c.name===f.columnName);
  const parentMultiplicity = c.nullable==='YES'?'0..1':'1';
  const childMultiplicity = unique(f.child,f.columnName)?'0..1':'0..*';
  return `${f.child} -> ${f.parent} [dir=none, taillabel=${q(childMultiplicity)}, headlabel=${q(parentMultiplicity)}, label=${q(f.columnName)}, labeldistance=1.7];`;
}
function schema(names,uml=false) {
 let dot='digraph G { rankdir=TB; '+base+'\n';
 for(const name of names) {
  const list=cols(name);
  const selected=list.filter(c=>c.keyType==='PRI' || evidence.foreignKeys.some(f=>f.child===name&&f.columnName===c.name)).slice(0,5);
  const extra=list.filter(c=>!selected.includes(c)&&!c.name.includes('password')&&!c.name.includes('token')).slice(0,2);
  const attrs=[...selected,...extra].map(c=> (uml?'+ ':'')+c.name+' : '+c.type.replace(/[{}<>|]/g,'')+(c.keyType==='PRI'?' [PK]':'')).join('\\l')+'\\l';
  const singular={amenities:'Amenity',room_amenities:'RoomAmenity',utility_prices:'UtilityPrice',knowledge_base:'KnowledgeBase'};
  const title=uml?(singular[name] || name.split('_').map((x,i,a)=>{const y=i===a.length-1&&x.endsWith('s')?x.slice(0,-1):x;return y[0].toUpperCase()+y.slice(1)}).join('')):name;
  dot+=`${name} [label=${q('{'+title+'|'+attrs+'}')}];\n`;
 }
 for(const f of evidence.foreignKeys) if(names.includes(f.child)&&names.includes(f.parent))dot+=relation(f,uml)+'\n';
 return dot+'}';
}
(async()=>{
 const viz=await instance();
 async function render(name,dot) {
   fs.writeFileSync(path.join(sources,name+'.dot'),dot);
   const svg=viz.renderString(dot,{format:'svg'});
   fs.writeFileSync(path.join(sources,name+'.svg'),svg);
   await sharp(Buffer.from(svg),{density:160,limitInputPixels:false}).resize({width:3600,height:3600,fit:"inside",withoutEnlargement:true}).png().toFile(path.join(output,name+'.png'));
 }
 const names=evidence.tables.map(t=>t.name);
 await render('erd_24_bang_mysql',schema(names));
 await render('uml_1_class_diagram',schema(names,true));
 const groups={auth:['roles','users','refresh_tokens','password_reset_tokens','tenants'],rooms:['rooms','room_images','amenities','room_amenities','rental_requests'],contracts:['rooms','rental_requests','tenants','contracts','contract_tenants','contract_services','services'],billing:['contracts','rooms','meter_readings','invoices','invoice_items','payments','utility_prices','services'],ai_system:['users','knowledge_base','chat_sessions','chat_messages','notifications','settings']};
 for(const [name,tables] of Object.entries(groups))await render('week4_erd_'+name,schema(tables));
 await render('uml_2_kien_truc_soa',`digraph G { rankdir=TB; ${base}
 node [shape=box, style="rounded,filled"];
 user [label="Guest / Customer / Tenant / Admin"];
 web [label="<<component>> React Web Client\nVite / Router / Query / Forms / Chat widget"];
 subgraph cluster_api { label="<<deployment unit>> NestJS Modular Monolith"; color="#27624d";
 gateway [label="<<component>> Web API /api/v1\nJWT / Roles / Ownership / Validation / Throttle"];
 domain [label="<<component>> Business modules\nauth | room | rental-request | tenant | contract\nbilling | dashboard | system"];
 ai [label="<<component>> AI integration\nChatOrchestrator / ToolRegistry / KB / LlmClient"];
 data [label="<<component>> Persistence boundary\nRepositories / TypeORM EntityManager\nTransactions and row locks"];
 gateway -> domain; gateway -> ai; domain -> data; ai -> domain [label="exported read services"]; ai -> data [label="KB / session history"];
 }
 db [shape=cylinder,label="MySQL 8 / InnoDB\n24 current business tables\nFK / UNIQUE / CHECK / snapshots"];
 files [label="Storage\nPublic room images / Private documents\nPersistent storage required on hosting"];
 llm [label="<<external>> LLM provider\nGemini or OpenAI, configured server-side"];
 mail [label="<<external>> SMTP / QR image service"];
 user -> web;web -> gateway [label="HTTPS JSON / SSE; JWT + cookie"];
 data -> db [label="SQL; production TLS validation required"];
 domain -> files; ai -> llm [label="HTTPS tools / results, no direct SQL"];
 domain -> mail;
 }`);
 // Graphviz layout of sequence lifelines with aligned time rows.
 const actors=['Client','API','Orchestrator','Tools','MySQL','LLM'];
 let seq='digraph G { rankdir=TB; splines=line; '+base+' node [shape=box,width=1.65,height=0.3]; edge [arrowsize=0.7];\n';
 seq+='{rank=same;'+actors.map((a,i)=>`a${i} [label=${q(a)}];`).join('')+'}\n';
 const steps=[['request + session/JWT',0,1],['validate ownership / input / rate',1,2],['guardrails; choose provider or fallback',2,2],['prompt + tool definitions (if configured)',2,5],['tool call (provider branch)',5,2],['allowlisted query + trusted userId',2,3],['read permitted room / price / KB',3,4],['grounded data',4,3],['tool result',3,2],['results for synthesis (provider branch)',2,5],['complete answer (provider branch)',5,2],['local DB-grounded reply (fallback only)',2,2],['persist authorized session / message',2,4],['reply + suggestedRooms',2,1],['JSON or chunks of completed reply',1,0]];
 for(let t=0;t<steps.length;t++){
  seq+='{rank=same;'+actors.map((a,i)=>`n${t}_${i} [label="",shape=point,width=0.02,group="g${i}"];`).join('')+'}\n';
  for(let i=0;i<actors.length;i++)seq+=`${t?`n${t-1}_${i}`:`a${i}`} -> n${t}_${i} [style=dashed,arrowhead=none,weight=10];\n`;
  const [label,from,to]=steps[t];seq+=`n${t}_${from} -> n${t}_${to} [label=${q((t+1)+'. '+label)},constraint=false,color="#27624d",fontcolor="#173c32"];\n`;
 }
 seq+='label="AI sequence: PII denial exits before tools; fallback skips LLM calls. SSE is not live provider token streaming.";labelloc=b;}';
 await render('uml_3_sequence_ai_chatbot',seq);
 console.log('Generated class, full ERD, 5 group ERDs, component and sequence diagrams');
})().catch(e=>{console.error(e.message);process.exitCode=1});
