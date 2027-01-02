const assert=require('node:assert/strict');
const {smoke,paths}=require('../tools/production-smoke.cjs');
(async()=>{
  const expected=path=>Buffer.from('fixture '+path);
  const serve=async url=>new Response(expected(url.pathname.slice(1)));
  let r=await smoke('https://example.invalid',serve,expected);
  assert.equal(r.pass,true);assert.equal(r.checks.length,paths.length);
  r=await smoke('https://example.invalid',async url=>new Response(url.pathname==='/js/main.js'?'stale':expected(url.pathname.slice(1))),expected);
  assert.equal(r.pass,false);assert.equal(r.checks.filter(x=>!x.match).length,1);
  await assert.rejects(smoke('https://example.invalid',async()=>new Response('not found',{status:404}),expected),/HTTP 404/);
  console.log('Production static smoke fixture checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
