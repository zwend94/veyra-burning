const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHandler}=require('../api/gameplay-metrics.js');
const root=path.join(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'js',n),'utf8');
(async()=>{
  const {createGameplayMetrics,GAMEPLAY_METRICS_ENABLED}=await import('../js/gameplay-metrics.js');
  const {METRICS_ORIGIN,METRICS_PATH,METRICS_MISSIONS,METRICS_SCENES,validGameplayMetrics}=await import('../js/gameplay-metrics-schema.js');
  assert.equal(GAMEPLAY_METRICS_ENABLED,false);
  let t=0,draws=0,sends=[];
  const opts={enabled:true,origin:METRICS_ORIGIN,now:()=>t,random:()=>{draws++;return .01;},
    transport:async(url,o)=>{sends.push({url,o,p:JSON.parse(o.body)});return{ok:true};},device:()=> 'touch'};
  for(const change of [{enabled:false},{origin:'https://example.invalid'},{origin:METRICS_ORIGIN+':8443'}]){
    const m=createGameplayMetrics({...opts,...change});m.begin(true,90);m.mission('start','prologue');t+=61000;m.frame(16,true);
    assert.equal(m.available,false);assert.equal(m.active,false);
  }
  const noConsent=createGameplayMetrics(opts);noConsent.begin(false,40);assert.equal(noConsent.active,false);
  const unsampled=createGameplayMetrics({...opts,random:()=>.1});unsampled.begin(true,40);unsampled.begin(true,40);assert.equal(unsampled.active,false);
  assert.equal(draws,0);assert.equal(sends.length,0);
  t=0;
  const m=createGameplayMetrics(opts);m.begin(true,100);m.begin(true,245);assert.equal(draws,1);
  m.mission('start','prologue');m.mission('complete','prologue');m.mission('start','veyra-main-1');
  m.mission('complete','secret@person.example');m.mission('start','toString');m.scene('kharuun');m.scene('player-identifier');
  m.load(99999999);m.load(-7);m.frame(2000,false);m.frame(2000,true); // pause resume excluded
  for(let i=1;i<=60;i++){t=i*1000;m.frame(33,true);}
  assert.equal(sends.length,1);let {p,o,url}=sends[0];assert.equal(url,METRICS_PATH);
  assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');assert.equal(o.redirect,'error');
  assert.equal(p.sessions,1);assert.equal(p.windowSeconds,60);assert.equal(p.device,'touch');
  assert.deepEqual(p.events.missionStarted,{prologue:1,'veyra-main-1':1});
  assert.deepEqual(p.events.missionCompleted,{prologue:1});assert.deepEqual(p.events.sceneTransitions,{kharuun:1});
  assert.deepEqual(p.events.load,{count:2,sumMs:120100,maxMs:120000});
  assert.equal(p.events.frame.maxMs,33);assert.equal(p.events.frame.count,59);assert.ok(validGameplayMetrics(p));
  assert.doesNotMatch(o.body,/secret|person|identifier|timestamp|sessionId|url|ipAddress|userAgent|save/);
  m.mission('start','side');t=119999;m.frame(16,true);assert.equal(sends.length,1);
  t=120000;m.frame(16,true);assert.equal(sends.length,2);assert.equal(sends[1].p.sessions,0);
  m.consent(false);assert.equal(m.active,false);m.begin(true,10);assert.equal(m.active,false);
  t=240000;m.frame(16,true);assert.equal(sends.length,2);
  let requests=[];
  const env={VERCEL_ENV:'production',GAMEPLAY_METRICS_FORWARD:'1',GAMEPLAY_METRICS_FORWARD_URL:'https://veyra-command-center-production.up.railway.app/internal/gameplay-metrics',GAMEPLAY_METRICS_INGEST_TOKEN:'a'.repeat(40)};
  const handler=createHandler({env,now:()=>0,forward:async(url,o)=>{requests.push({url,o});return{ok:true};}});
  const req={method:'POST',headers:{host:'veyra-burning.vercel.app',origin:METRICS_ORIGIN,'sec-fetch-site':'same-origin','content-type':'application/json','x-forwarded-for':'private-ip',cookie:'private','user-agent':'private'},body:p};
  const call=async(h,r)=>{const res={setHeader(n,v){assert.equal(n,'Cache-Control');assert.equal(v,'no-store');},end(){}};await h(r,res);return res.statusCode;};
  assert.equal(await call(createHandler({env:{},forward:()=>assert.fail('disabled forwarding')}),req),404);
  for(const bad of ['https://different.up.railway.app/internal/gameplay-metrics','http://veyra-command-center-production.up.railway.app/internal/gameplay-metrics','https://evil.example/internal/gameplay-metrics','https://veyra-command-center-production.up.railway.app/internal/gameplay-metrics?secret=1','https://a:b@veyra-command-center-production.up.railway.app/internal/gameplay-metrics','https://veyra-command-center-production.up.railway.app:443/internal/gameplay-metrics']){
    assert.equal(await call(createHandler({env:{...env,GAMEPLAY_METRICS_FORWARD_URL:bad},forward:()=>assert.fail('bad forwarding')}),req),404);
  }
  assert.equal(await call(handler,{...req,headers:{...req.headers,host:'preview.example'}}),404);
  assert.equal(await call(handler,{...req,headers:{...req.headers,origin:'https://evil.example'}}),403);
  assert.equal(await call(handler,{...req,headers:{...req.headers,'sec-fetch-site':'cross-site'}}),403);
  assert.equal(await call(handler,{...req,method:'GET'}),405);
  assert.equal(await call(handler,{...req,headers:{...req.headers,'content-type':'text/plain'}}),415);
  assert.equal(await call(handler,{...req,body:{...p,player:'private'}}),400);
  assert.equal(await call(handler,{...req,body:{...p,events:{...p.events,missionStarted:{'secret':1}}}}),400);
  assert.equal(await call(handler,{...req,body:{...p,events:{...p.events,frame:{count:1,sumMs:90000,maxMs:90000}}}}),400);
  assert.equal(await call(handler,{...req,body:' '.repeat(4097)}),400);
  assert.equal(await call(handler,req),204);
  assert.equal(requests.length,1);assert.deepEqual(JSON.parse(requests[0].o.body),p);
  assert.deepEqual(Object.keys(requests[0].o.headers).sort(),['Authorization','Content-Type','Origin']);
  assert.equal(requests[0].o.redirect,'error');
  for(let i=0;i<115;i++) await call(handler,req);
  assert.equal(await call(handler,req),429);
  const failing=createHandler({env,forward:async()=>{throw Error('private network failure');}});
  assert.equal(await call(failing,req),503);
  let hidden=false, hiddenPosts=0;
  const hiddenMetric=createGameplayMetrics({...opts,visible:()=>!hidden,transport:async()=>{hiddenPosts++;return{ok:true}}});
  t=0;hiddenMetric.begin(true,1);hidden=true;t=61000;hiddenMetric.mission('start','side');
  assert.equal(hiddenPosts,0,'no send while document hidden');hidden=false;
  t=180000;hiddenMetric.frame(16,true);assert.equal(hiddenPosts,0,'old idle bucket dropped');
  const rate=createGameplayMetrics({...opts,random:()=>0,transport:()=>{throw Error('private') }});
  t=0;rate.begin(true,1);t=60000;assert.doesNotThrow(()=>rate.frame(16,true));
  assert.equal(METRICS_MISSIONS.length,29);assert.equal(METRICS_SCENES.length,10);
  // Hook anchors intentionally capture real mission transitions, never UI text or persisted flags snapshots.
  for(const [file,pattern] of Object.entries({'main.js':/metricMission: gameplayMetrics.mission/,'missions.js':/metricMission\?\.\('complete','veyra-main-'/,'prologue.js':/next === 'done'.*metricMission/,'khstory.js':/metricMission\?\.\('start','kharuun-main-1'/,'khact2.js':/metricMission\?\.\('complete','kharuun-main-2'/,'khact3.js':/metricMission\?\.\('complete','kharuun-main-3'/,'khact45.js':/metricMission\?\.\('complete','kharuun-main-5'/,'elyndra-runtime.js':/metricMission\?\.\('complete','elyndra-main'/,'chandra-campaign.js':/metricMission\?\.\('complete','chandra-main-'/,'habes-story.js':/metricMission\?\.\('complete','habes-main-3'/,'ui.js':/gameplayMetrics.available/})) assert.match(src(file),pattern,file);
  console.log('gameplay metrics: disabled/consent/sample, 60s batching, actual callback anchors, strict relay schema/host/method/bounds, failure isolation and no identity passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
