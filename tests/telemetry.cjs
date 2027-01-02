// No network, no browser dependency. Exercise the actual classic startup wrapper.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/telemetry.js'),'utf8');
const config={enabled:true,release:'a'.repeat(40),environment:'development',dsn:'https://abc@o123.ingest.us.sentry.io/456',test:true};
const sleep=()=>new Promise(resolve=>setImmediate(resolve));
async function fixture(conf=config,host='localhost') {
  let opts,loads=0, attempts=0;const sent=[],listeners={};
  const page={URL,Error,location:new URL('http://'+host+'/'),addEventListener:(n,f)=>listeners[n]=f,
    fetch:async()=>({ok:true,json:async()=>conf}),document:{currentScript:{src:'http://'+host+'/js/telemetry.js'},createElement:()=>({}),head:{appendChild(s){loads++;assert.match(s.integrity,/^sha384-/);s.onload()}}},
    Sentry:{init(o){opts=o},captureException(err,{tags}){attempts++;const event=opts.beforeSend({event_id:'123',timestamp:3,tags,exception:{values:[{value:err.message,stacktrace:{frames:[{filename:'http://'+host+'/js/main.js?token=secret',lineno:4,colno:7},{filename:'https://external.test/private.js',lineno:2}]}}]},user:{email:'private@example.invalid'},request:{url:'private'},extra:{save:'secret'},breadcrumbs:[{message:'secret'}]});if(event)sent.push(event);return 'id'},flush:async()=>true}};
  page.window=page;vm.runInNewContext(source,page);await sleep();
  return {page,sent,listeners,get loads(){return loads},get opts(){return opts},get attempts(){return attempts}};
}
(async()=>{
  const f=await fixture();assert.equal(f.loads,1);assert.equal(f.sent.length,1);assert.equal(f.page.VBTelemetryTest.eventId,'id');assert.equal(f.opts.sendDefaultPii,false);assert.equal(f.opts.tracesSampleRate,0);assert.equal(f.opts.defaultIntegrations,false);
  f.page.VBTelemetry.setContext(()=>({mode:'fly',zone:'habes-orbit',quality:2,save:'secret'}));
  f.listeners.error({error:new Error('secret')});f.listeners.error({error:new Error('duplicate')});
  assert.equal(f.sent.length,2);const e=f.sent[1];assert.equal(e.tags.zone,'habes-orbit');assert.equal(e.tags.mode,'fly');assert.equal(e.tags.quality,'2');
  assert.equal(e.exception.values[0].stacktrace.frames[0].filename,'app:///js/main.js');assert.equal(e.exception.values[0].stacktrace.frames.length,1);assert.doesNotMatch(JSON.stringify(e),/secret|private|external/);
  f.listeners.unhandledrejection({reason:new Error('secret')});f.page.VBTelemetry.capture('webgl-init',new Error('secret'));f.page.VBTelemetry.capture('asset-load',new Error('secret'));assert.equal(f.sent.length,5);
  f.page.VBTelemetry.capture('development-test',new Error('not allowed'));assert.equal(f.sent.length,5);
  for(let i=0;i<5000;i++) f.listeners.error({error:new Error('loop')});
  assert.equal(f.attempts,17); // sixteen ordinary attempts and one explicitly local-only test
  assert.equal(f.sent.length,5);
  // A registered world is named without a list here; anything else stays 'other'.
  for(const [context,tag] of [[{zone:'saltmere',registered:true},'saltmere'],[{zone:'saltmere'},'other'],[{zone:'my save/../x',registered:true},'other']]){
    const w=await fixture();w.page.VBTelemetry.setContext(()=>context);w.listeners.error({error:new Error('secret')});assert.equal(w.sent[1].tags.zone,tag);
  }
  const disabled=await fixture({enabled:false});assert.equal(disabled.loads,0);
  const prodOnLocal=await fixture({...config,environment:'production'});assert.equal(prodOnLocal.loads,0);
  const prod=await fixture({...config,environment:'production'},'veyra-burning.vercel.app');assert.equal(prod.loads,1);assert.equal(prod.sent.length,0);assert.equal(prod.page.VBTelemetryTest,undefined);
  console.log('telemetry: opt-in, development-only test, sanitization, dedup, filtering and production isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});
