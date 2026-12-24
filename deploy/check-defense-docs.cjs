const fs=require('fs'),assert=require('assert/strict');
const matrix=fs.readFileSync('report/weekly/DOI_CHIEU_H01_TRUOC_BAO_VE.md','utf8');
const refs=[...new Set(matrix.match(/(?:report|tasks|share-docs|backend|frontend)\/[A-Za-z0-9_./-]+\.(?:md|json|html|png)/g)||[])];
const missing=refs.filter(p=>!fs.existsSync(p));assert.deepEqual(missing,[]);
const pis=[...matrix.matchAll(/^\| (\d\.\d) \|/gm)].map(m=>m[1]);assert.equal(new Set(pis).size,12);
const script=fs.readFileSync('report/weekly/KICH_BAN_BAO_VE_8_PHUT.md','utf8');const slots=[...script.matchAll(/^\| (\d+):(\d+)–(\d+):(\d+) \|/gm)].map(m=>({start:Number(m[1])*60+Number(m[2]),end:Number(m[3])*60+Number(m[4])}));assert.equal(slots[0].start,0);for(let i=1;i<slots.length;i++)assert.equal(slots[i].start,slots[i-1].end);assert.equal(slots.at(-1).end,480);
const questions=(fs.readFileSync('report/weekly/CAU_HOI_ON_BAO_VE.md','utf8').match(/^\| [^|]+\? \|/gm)||[]).length;assert.equal(questions,16);
const result={checkedAt:new Date().toISOString(),piCount:12,referencedFilesChecked:refs.length,missingFiles:missing,plannedSeconds:480,questionCount:questions,scope:'Document reference and timing checks only; not oral rehearsal or H01 acceptance',status:'passed'};fs.writeFileSync('tasks/defense-doc-check-20261224.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
