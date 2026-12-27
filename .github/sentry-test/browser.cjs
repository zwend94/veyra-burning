const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const config=JSON.parse(fs.readFileSync(path.join(root,'telemetry-config.json'),'utf8'));
assert.equal(config.release,'fc91fbfd3e03802f555276285901fc68f4f925ff');assert.equal(config.environment,'development');assert.equal(config.test,true);assert.equal(config.enabled,true);
const server=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(root,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:960,height:540}});let uncaught=0;const events=[];let privacy=true,requests=0;
  page.on('pageerror',()=>uncaught++);
  page.on('request',req=>{if(!req.url().includes('.ingest.us.sentry.io/api/'))return; requests++;try{for(const line of (req.postData()||'').split('\n')){let e;try{e=JSON.parse(line)}catch{continue}if(e?.exception){events.push({event_id:e.event_id,release:e.release,environment:e.environment,channel:e.tags?.channel});privacy&&=!e.user&&!e.request&&!e.extra&&!e.breadcrumbs&&Object.keys(e.tags||{}).every(k=>['channel','zone','quality','mode'].includes(k));}}}catch{privacy=false}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'commit'});
  await page.waitForFunction(()=>window.VBTelemetryTest?.eventId,null,{timeout:90000});
  const t=await page.evaluate(()=>({eventId:window.VBTelemetryTest.eventId,flushed:window.VBTelemetryTest.flushed}));
  console.log(JSON.stringify({controlledEvent:t,release:config.release,environment:config.environment}));
  assert.match(t.eventId,/^[a-f0-9]{32}$/);
  await page.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000});
  const renderer=await page.evaluate(()=>!!VB.renderer?.getContext?.());assert(renderer);
  await page.getByRole('button',{name:'Begin story',exact:true}).click();
  await page.getByRole('button',{name:'Skip briefing',exact:true}).waitFor({timeout:25000});
  await page.waitForTimeout(300);
  await page.getByRole('button',{name:'Skip briefing',exact:true}).click();
  await page.waitForFunction(()=>VB.G.mode==='fly'&&!VB.ui.isOpen(),null,{timeout:25000});
  await page.waitForTimeout(5000);
  console.log(JSON.stringify({webglInitialized:renderer,ordinaryPlay:'five-second live opening in disposable context',requests,events,privacy,uncaught}));
  assert.equal(privacy,true);assert.equal(uncaught,0);assert.equal(events.length,1);assert.equal(events[0].event_id,t.eventId);assert.equal(events[0].release,config.release);assert.equal(events[0].environment,'development');assert.equal(events[0].channel,'development-test');
 } finally {await browser.close();server.close();}
})().catch(e=>{console.error('Browser receipt test failed:',e.name);process.exitCode=1;server.close();});
