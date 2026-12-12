const {test}=require('node:test');
const assert=require('node:assert/strict');
const {classifyProviderFailure:classify}=require('./provider-diagnostics.cjs');
test('classifies leaked-key response without exposing secret metadata',()=>{
 const body={error:{message:'Your API key was reported as leaked. Secret abc123 user@example.invalid',details:[{apiKey:'abc123'}]}};
 assert.deepEqual(classify(403,body),{httpStatus:403,category:'KEY_REPORTED_LEAKED'});
});
test('does not infer invalid credentials from generic 403',()=>assert.deepEqual(classify(403,{error:{message:'Forbidden'}}),{httpStatus:403,category:'ACCESS_DENIED'}));
test('classifies disabled API and quota with fixed labels',()=>{
 assert.equal(classify(403,{error:{message:'API has not been used in project before or it is disabled'}}).category,'API_NOT_ENABLED');
 assert.equal(classify(429,{}).category,'RATE_OR_QUOTA_LIMIT');
});
