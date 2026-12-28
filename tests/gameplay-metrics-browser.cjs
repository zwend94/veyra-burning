// Exact disabled source plus an isolated, explicitly modified collector fixture:
// only consent/sampling/origin/metric clock are injected, game runtime and
// ordinary Begin/Skip/UI controls untouched. Every attempted POST is intercepted,
// never contacting production or Railway. No physical FPS claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),touch=process.argv.includes('phone');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const startServer=()=>new Promise(ok=>{const s=http.createServer((req,res)=>{
  const p=path.resolve(root,'.'+(new URL(req.url,'http://local').pathname==='/'?'/index.html':new URL(req.url,'http://local').pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  fs.readFile(p,(e,data)=>{res.writeHead(e?404:200,{'content-type':MIME[path.extname(p)]||'application/octet-stream'});res.end(e?'':data);});
});s.listen(0,'127.0.0.1',()=>ok(s));});
(async()=>{
 const srv=await startServer(),url='http://127.0.0.1:'+srv.address().port;
 const args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'];
 let b;
 try{
  b=await chromium.launch({args,...(process.env.VB_CHROMIUM_EXECUTABLE?{executablePath:process.env.VB_CHROMIUM_EXECUTABLE}:{})});
  for(const enabled of [false,true]){
   const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:960,height:540},hasTouch:touch,deviceScaleFactor:1});
   const errs=[],posts=[];page.on('pageerror',e=>errs.push(String(e)));
   await page.addInitScript(touch=>{
    localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));
    window.__metricTime=0;
    if(touch){const mm=matchMedia.bind(window);window.matchMedia=q=>/pointer:\s*coarse/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){}}:mm(q);}
   },touch);
   await page.route('**/api/gameplay-metrics',r=>{posts.push(r.request().postDataJSON());return r.fulfill({status:204,body:''});});
   if(enabled)await page.route('**/js/gameplay-metrics.js',r=>{
     const original=fs.readFileSync(path.join(root,'js/gameplay-metrics.js'),'utf8');
     const fixture=original.replace('GAMEPLAY_METRICS_ENABLED = false','GAMEPLAY_METRICS_ENABLED = true')
       .replace('origin:globalThis.location?.origin,','origin:METRICS_ORIGIN,random:()=>0,now:()=>globalThis.__metricTime,');
     assert.notEqual(fixture,original);return r.fulfill({status:200,contentType:'text/javascript',body:fixture});
   });
   await page.goto(url);
   await page.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000});
   const click=async name=>{const el=page.getByRole('button',{name,exact:true});await el.waitFor({timeout:30000});await page.waitForTimeout(220);if(touch)await el.tap();else await el.click();};
   await click('Settings');
   const toggle=page.getByRole('button',{name:'Share anonymous gameplay statistics'});
   assert.equal(await toggle.count(),enabled?1:0,'consent control only available on enabled fixture');
   if(enabled){assert.equal(await toggle.getAttribute('aria-pressed'),'false');await page.waitForTimeout(220);if(touch)await toggle.tap();else await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'true');}
   // Existing Settings uses its ordinary Back control.
   await click('Back');
   await click('Begin story');
   await click('Skip briefing');
   await page.waitForFunction(()=>VB.G.mode==='fly'&&!VB.ui.isOpen(),null,{timeout:30000});
   // Live play is intentionally brief; only collector clock advances, never the engine clock.
   await page.evaluate(()=>window.__metricTime=1000);
   await page.waitForTimeout(2000);
   await page.evaluate(()=>window.__metricTime=61000);
   if(enabled){for(let attempts=0;!posts.length&&attempts<20;attempts++)await page.waitForTimeout(1000);}
   else await page.waitForTimeout(5000);
   assert.equal(posts.length,enabled?1:0,JSON.stringify({enabled,posts,errors:errs,mode:await page.evaluate(()=>VB.G.mode)}));
   if(enabled){
     const p=posts[0];assert.equal(p.sessions,1);assert.equal(p.device,touch?'touch':'desktop');
     assert.equal(p.events.missionStarted.prologue,1);assert.equal(p.events.missionCompleted.prologue,undefined);
     assert.equal(p.events.sceneTransitions.space,1);assert.ok(p.events.load.count>0);
     assert.ok(p.events.frame.count>0,'real foreground frame timing sample');
     assert.doesNotMatch(JSON.stringify(p),/sessionId|save|userAgent|private|timestamp/);
     const {validGameplayMetrics}=await import('../js/gameplay-metrics-schema.js');assert.ok(validGameplayMetrics(p));
   }
   assert.equal(errs.length,0,errs.join('\n'));
   console.log(JSON.stringify({enabled,touch,posts:posts.length,playing:await page.evaluate(()=>({mode:VB.G.mode,alive:VB.P.alive,zone:VB.G.zone})),metrics:enabled?posts[0]:null,pageErrors:errs.length}));
   await page.close();
  }
 }finally{await b?.close();await new Promise(resolve=>srv.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
