// Offline fixture of actual build config, static HTML startup and privacy hook.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),release='a'.repeat(40),origin='https://veyra-burning.vercel.app',scriptPath='/example_provider/script.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'veyra-basic-speed-'));
const build=vars=>{
  execFileSync(process.execPath,[path.join(root,'tools/sentry-config.cjs')],{cwd:dir,env:{PATH:process.env.PATH,...vars}});
  return JSON.parse(fs.readFileSync(path.join(dir,'speed-insights-config.json'),'utf8'));
};
const prod={VERCEL:'1',VERCEL_ENV:'production',VERCEL_GIT_COMMIT_SHA:release};
const opt={SPEED_INSIGHTS_ENABLE_BASIC:'1',SPEED_INSIGHTS_SCRIPT_PATH:scriptPath};
const on={enabled:true,tier:'basic',environment:'production',release,scriptPath};
try{
  for(const vars of [{},{...prod},{...prod,SPEED_INSIGHTS_ENABLE_BASIC:'1'}, {...prod,...opt,VERCEL_ENV:'preview'}, {...prod,...opt,VERCEL_GIT_COMMIT_SHA:'latest'}, {...prod,...opt,VERCEL:''}, {...prod,...opt,SPEED_INSIGHTS_ENABLE_BASIC:'0'}])assert.deepEqual(build(vars),{enabled:false});
  assert.deepEqual(build({...prod,...opt}),on);
  for(const bad of ['https://third.example/script.js','//third.example/script.js','/../script.js','/a/script.js?secret=1','/a/script.js#secret','/a%2fb/script.js','/script.js','/a/b/c/d/script.js'])assert.deepEqual(build({...prod,...opt,SPEED_INSIGHTS_SCRIPT_PATH:bad}),{enabled:false});
}finally{fs.rmSync(dir,{recursive:true,force:true});}
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'speed-insights-config.json'),'utf8')),{enabled:false});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),source=html.match(/<script id="vb-speed-insights">([\s\S]*?)<\/script>/)[1];
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert.match(sw,/MONITOR_CONFIG\.test\(url\.pathname\)/);
assert.equal((sw.match(/MONITOR_CONFIG\.test\(url\.pathname\)/g)||[]).length,2,'fetch and offline cache warm paths exclude monitoring config');
async function fixture(url=origin+'/index.html?token=private#save',config=on,{boot=false,ok=true,networkFailure=false,preexisting=false}={}){
  let fetches=0;const scripts=[],window={},page={window,URL,location:new URL(url),document:{
    readyState:'complete',getElementById:id=>id==='boot'&&boot?{}:null,
    createElement:tag=>({tag,dataset:{},remove(){this.removed=true;}}),
    head:{appendChild:s=>scripts.push(s)}
  },fetch:async(url,opts)=>{fetches++;assert.equal(url,'/speed-insights-config.json');assert.equal(opts.cache,'no-store');assert.equal(opts.referrerPolicy,'no-referrer');if(networkFailure)throw Error('no connection');return {ok,json:async()=>config};}};
  if(preexisting)window.si=()=>{};
  vm.runInNewContext(source,page);await new Promise(r=>setImmediate(r));
  return {window,scripts,fetches};
}
(async()=>{
  for(const url of ['http://localhost:8000/','https://stage.example/','https://veyra-burning-development.glowingnylon128.chatgpt.site/','https://veyra-burning.vercel.app/sensitive']){const f=await fixture(url);assert.equal(f.fetches,0);assert.equal(f.scripts.length,0);}
  for(const options of [{boot:true},{ok:false},{networkFailure:true},{preexisting:true}])assert.equal((await fixture(undefined,on,options)).scripts.length,0);
  for(const invalid of [{enabled:false},{...on,tier:'plus'},{...on,scriptPath:'//outside.test/script.js'},{...on,release:'latest'},{...on,environment:'development'}])assert.equal((await fixture(undefined,invalid)).scripts.length,0);
  const f=await fixture();assert.equal(f.scripts.length,1);assert.equal(f.scripts[0].src,scriptPath);assert.equal(f.scripts[0].dataset.sampleRate,'0.1');assert.equal(f.scripts[0].dataset.softNavs,'false');assert.equal(f.scripts[0].referrerPolicy,'no-referrer');
  const [action,filter]=Array.from(f.window.siq[0]);assert.equal(action,'beforeSend');
  assert.deepEqual(JSON.parse(JSON.stringify(filter({type:'vital',url:origin+'/index.html?secret=123#private',route:'/private/123',user:'private'}))),{type:'vital',url:origin+'/',route:'/'});
  assert.equal(filter({type:'vital',url:origin+'/private'}),null);assert.equal(filter({type:'vital',url:'https://other.test/'}),null);assert.equal(filter({type:'custom',url:origin+'/'}),null);
  f.scripts[0].onerror();assert.equal(f.window.si,undefined);assert.equal(f.scripts[0].removed,true);
  console.log('PASS free Basic production-only configuration, no preview/local instrumentation, canonical URL privacy and fail-open loader');
})().catch(e=>{console.error(e);process.exitCode=1;});
