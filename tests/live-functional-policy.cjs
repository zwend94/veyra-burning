const assert=require('node:assert/strict');
const {checkProgress}=require('./live-functional.cjs');
const a={frames:3,clock:1,renders:2,frozen:false,hidden:false,lost:false},b={...a,frames:6,clock:1.1,renders:5};
checkProgress(a,b);checkProgress({...a,frozen:true},{...b,clock:1,frozen:true},true);
for(const z of [{...b,frames:3},{...b,clock:1},{...b,renders:2},{...b,lost:true},{...b,hidden:true}])assert.throws(()=>checkProgress(a,z));
assert.throws(()=>checkProgress(a,b,true));assert.throws(()=>checkProgress({...a,frozen:true},{...b,frozen:true},true));
console.log('Functional gate rejects no frames/clock/render, lost context, hidden page and invalid pause; no software FPS threshold.');
