const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHandler}=require('../api/npc-ambient.js');
const root=path.join(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'js',n),'utf8');
(async()=>{
 const {AMBIENT_ORIGIN,AMBIENT_PATH,AMBIENT_CONTEXTS,ambientFallback,validAmbientLine,validAmbientRequest,validAmbientResponse,readAmbientJson}=await import('../js/npc-ambient-schema.js');
 const {createAmbientClient,applyAmbientLine}=await import('../js/npc-ambient.js');
 const good='Tired mugs outlast the busiest shifts.';
 assert.equal(AMBIENT_CONTEXTS.length,3);
 for(const context of AMBIENT_CONTEXTS){assert.ok(ambientFallback(context));assert.ok(validAmbientRequest({v:1,context}));}
 for(const bad of [{v:1,context:'toString'},{v:1,context:'real address'}, {v:1,context:'quiet-tea',user:'secret'}, {v:2,context:'quiet-tea'}, {v:1,context:['quiet-tea']}, {v:1,context:'quiet-tea',save:{}}])assert.equal(validAmbientRequest(bad),false);
 for(const bad of ['<img src=x onerror=alert(1)>','Click the quest reward to get credits.','https://example.com','This is a dangerous weapon instruction.','A tiny mug.',good+'\nAnother sentence.', 'Tiny.', 'Would you tell me more, please?'])assert.equal(validAmbientLine(bad),false,bad);
 assert.ok(validAmbientLine(good));assert.equal(validAmbientResponse({line:good,secret:'x'}),false);
 let posts=[];const ok=()=>new Response(JSON.stringify({line:good}));
 const ask=createAmbientClient({origin:AMBIENT_ORIGIN,transport:async (url,o)=>{posts.push({url,o});return ok();}});
 for(const origin of [undefined,'https://private.invalid',AMBIENT_ORIGIN+':444','http://localhost:8080']){
  const offline=createAmbientClient({origin,transport:()=>assert.fail('offline origin must not call')});assert.equal(await offline('quiet-tea'),null);}
 const a=ask('quiet-tea'),b=ask('quiet-tea');assert.equal(a,b);assert.equal(await a,good);assert.equal(await ask('quiet-tea'),good);assert.equal(posts.length,1);
 assert.equal(await ask('toString'),null);assert.equal(posts.length,1);
 assert.equal(posts[0].url,AMBIENT_PATH);assert.deepEqual(JSON.parse(posts[0].o.body),{v:1,context:'quiet-tea'});assert.equal(posts[0].o.credentials,'omit');assert.equal(posts[0].o.referrerPolicy,'no-referrer');assert.equal(posts[0].o.redirect,'error');assert.equal(posts[0].o.cache,'no-store');
 let tries=0;const fail=createAmbientClient({origin:AMBIENT_ORIGIN,transport:async()=>{tries++;return new Response('',{status:402});}});assert.equal(await fail('quiet-tea'),null);assert.equal(await fail('quiet-tea'),null);assert.equal(tries,1);
 for(const body of [{line:'<script>unsafe</script>'},{line:good,personal:'x'}]){const invalid=createAmbientClient({origin:AMBIENT_ORIGIN,transport:async()=>new Response(JSON.stringify(body))});assert.equal(await invalid('dock-shift'),null);}
 const huge=createAmbientClient({origin:AMBIENT_ORIGIN,transport:async()=>new Response('x'.repeat(513))});assert.equal(await huge('dock-shift'),null);
 let shown=[],current=true,resolve;const p=applyAmbientLine('quiet-tea',{current:()=>current,show:x=>shown.push(x),ask:()=>new Promise(r=>resolve=r)});current=false;resolve(good);await p;assert.deepEqual(shown,[],'closed or replaced dialog is never changed');
 current=true;await applyAmbientLine('quiet-tea',{current:()=>current,show:x=>shown.push(x),ask:async()=>good});assert.deepEqual(shown,[good]);
 await assert.doesNotReject(()=>applyAmbientLine('quiet-tea',{current:()=>true,show:()=>assert.fail('invalid'),ask:async()=>{throw Error('transport');}}));
 // The actual standalone Vercel handler, always injected transport; no live model call.
 const env={VERCEL_ENV:'production',NPC_AMBIENT_AI:'1',VERCEL_OIDC_TOKEN:'fixture-token-'+'.'.repeat(40)};
 const request=context=>({method:'POST',headers:{host:'veyra-burning.vercel.app',origin:AMBIENT_ORIGIN,'sec-fetch-site':'same-origin','content-type':'application/json','cookie':'private-cookie','user-agent':'real device','referer':'private-url','x-forwarded-for':'private-ip'},body:{v:1,context}});
 const call=async(handler,req)=>{const headers={},res={setHeader(n,v){headers[n]=v;},end(body){this.body=body;}};await handler(req,res);assert.equal(headers['Cache-Control'],'no-store');assert.equal(headers['X-Content-Type-Options'],'nosniff');return {status:res.statusCode,body:res.body,headers};};
 let t=0,calls=[];const reply=(line=good,model='openai/gpt-4.1-nano',reason='stop')=>new Response(JSON.stringify({model,choices:[{finish_reason:reason,message:{role:'assistant',content:line}}]}));
 const handler=createHandler({env,now:()=>t,forward:async (url,o)=>{calls.push({url,o});return reply();}});
 for(const e of [{},{...env,NPC_AMBIENT_AI:'0'},{...env,VERCEL_ENV:'preview'},{...env,VERCEL_OIDC_TOKEN:''}])assert.equal((await call(createHandler({env:e,forward:()=>assert.fail('disabled')}),request('dock-shift'))).status,404);
 const req=request('dock-shift');
 for(const [change,status] of [[{headers:{...req.headers,host:'evil.invalid'}},404],[{headers:{...req.headers,origin:'https://evil.invalid'}},403],[{headers:{...req.headers,'sec-fetch-site':'cross-site'}},403],[{method:'GET'},405],[{headers:{...req.headers,'content-type':'text/plain'}},415],[{body:{...req.body,save:'private'}},400],[{body:' '.repeat(129)},400],[{headers:{...req.headers,'content-length':'129'}},400]])assert.equal((await call(handler,{...req,...change})).status,status);
 assert.equal(calls.length,0);
 const first=await call(handler,req);assert.equal(first.status,200);assert.deepEqual(JSON.parse(first.body),{line:good});assert.equal(calls.length,1);assert.equal((await call(handler,req)).status,200);assert.equal(calls.length,1);
 const sent=calls[0];assert.equal(sent.url,'https://ai-gateway.vercel.sh/v1/chat/completions');assert.deepEqual(Object.keys(sent.o.headers).sort(),['Authorization','Content-Type']);assert.equal(sent.o.redirect,'error');
 const model=JSON.parse(sent.o.body);assert.equal(model.model,'openai/gpt-4.1-nano');assert.equal(model.max_tokens,56);assert.deepEqual(model.providerOptions.gateway.only,['azure']);assert.equal(model.providerOptions.gateway.zeroDataRetention,true);assert.equal(model.stream,false);assert.equal(model.models,undefined);assert.doesNotMatch(sent.o.body,/private-cookie|real device|private-url|private-ip|fixture-token|playerId|missionStarted/);assert.doesNotMatch(first.body,/fixture-token|model|usage/);
 assert.equal((await call(handler,request('quiet-tea'))).status,200);assert.equal((await call(handler,request('old-pipes'))).status,429);assert.equal(calls.length,2);
 t=60000;assert.equal((await call(handler,request('old-pipes'))).status,200);assert.equal(calls.length,3);
 for(let i=0,result;i<31;i++){result=await call(handler,req);if(i===30)assert.equal(result.status,429);}assert.equal(calls.length,3,'inbound rate even for cached responses');
 // Budget/auth/provider failure and invalid response stay deterministic; no retries or provider leakage.
 for(const response of [()=>new Response('budget secret',{status:402}),()=>new Response('auth secret',{status:401}),()=>new Response('',{status:429}),()=>reply('<script>bad</script>'),()=>reply(good,'unexpected/model'),()=>reply(good,'openai/gpt-4.1-nano','length'),()=>new Response('x'.repeat(8193)),()=>{throw Error('private transport');}]){
  let n=0;const failing=createHandler({env,forward:async()=>{n++;return response();}});const r=await call(failing,req);assert.ok([503,429].includes(r.status));assert.equal(r.body,undefined);assert.equal((await call(failing,req)).status,r.status);assert.equal(n,1);
 }
 let concurrent=0,finish;const joined=createHandler({env,forward:()=>{concurrent++;return new Promise(r=>{finish=r;});}});
 const q1=call(joined,req),q2=call(joined,req);while(!finish)await new Promise(r=>setTimeout(r,1));finish(reply());assert.equal((await q1).status,200);assert.equal((await q2).status,200);assert.equal(concurrent,1);
 assert.match(src('interiorlife.js'),/Ask about local life \(optional AI\)/);assert.match(src('ui.js'),/talk === s && s\.el\.isConnected/);assert.match(src('ui.js'),/body\.dataset\.ambientSource = 'authored'/);
 console.log('OK NPC ambient: static schema, no leak, fallback, per-document dedupe, fixed capped model/provider, auth/origin/kill switch, rate/cache/coalescence and stale dialogue guard');
})().catch(e=>{console.error(e);process.exit(1);});
