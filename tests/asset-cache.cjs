// Real Chromium service worker / exact manifest models; counts actual server
// requests rather than assuming a cache hit from a successful render.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),records=JSON.parse(fs.readFileSync(path.join(root,'assets/manifest.json'))).assets;
const model=records.find(a=>a.id==='witness-terminal'),body=fs.readFileSync(path.join(root,model.path));
const layout=process.argv[2]||'desktop',phone=layout==='phone';
let requests=0,failedNetworkAttempts=0,networkDown=false,bad=false,served=body;const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/probe.html'){res.writeHead(200,{'content-type':'text/html'});return res.end('<!doctype html><body></body>');}
  const f=path.join(root,url.pathname);
  if(url.pathname==='/'+model.path){if(networkDown){failedNetworkAttempts++;req.socket.destroy();return;}requests++;const bytes=Buffer.from(served);if(bad)bytes[bytes.length-1]^=1;res.writeHead(200,{'content-type':'model/gltf-binary','cache-control':'no-store'});return res.end(bytes);}
  try{const bytes=fs.readFileSync(f);res.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'application/octet-stream','cache-control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const opts={args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']};
 let browser;
 try{
  browser=await chromium.launch(opts).catch(()=>chromium.launch({...opts,executablePath:'/usr/bin/chromium'}));
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:960,height:540},hasTouch:phone});
  const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/probe.html');
  await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
  const load=()=>p.evaluate(async id=>{
    const {createAssetLibrary}=await import('/js/asset-library.js');
    const T=await import('/js/vendor/three/build/three.module.min.js');
    // New library per visit demonstrates persistent byte reuse, not a retained RAM lease.
    const lib=createAssetLibrary(),start=performance.now(),lease=await lib.get(id),elapsed=performance.now()-start;
    const renderer=new T.WebGLRenderer(),scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,0.1,100);
    renderer.setSize(128,128);scene.add(new T.HemisphereLight(0xffffff,0x888888,3),lease.scene);
    const box=new T.Box3().setFromObject(lease.scene),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()).length();
    camera.position.copy(center).add(new T.Vector3(1,1,2).normalize().multiplyScalar(size*2));camera.lookAt(center);
    renderer.render(scene,camera);const calls=renderer.info.render.calls,triangles=renderer.info.render.triangles;lease.release();renderer.dispose();renderer.forceContextLoss();
    return {elapsed,calls,triangles,usage:lib.usage()};
  },model.id);
  const first=await load();assert.equal(requests,1);assert.ok(first.calls>0&&first.triangles>0);
  const second=await load();assert.equal(requests,1,'new library reuses validated persistent bytes');assert.equal(second.triangles,first.triangles);
  assert.equal(second.usage.bytes,0);assert.equal(first.usage.bytes,0);
  const href=origin+'/'+model.path+'?sha256='+model.sha256;
  const fetchModel=cache=>p.evaluate(async ({href,cache})=>(await fetch(href,{cache})).status,{href,cache});
  await context.setOffline(true);assert.equal(await fetchModel('default'),200,'offline exact version reuse');
  await context.setOffline(false);
  bad=true;assert.equal(await fetchModel('reload'),502,'forced refresh refuses mismatched bytes');assert.equal(requests,2);
  assert.equal(await fetchModel('default'),200,'verified prior version remains available after failed refresh');
  bad=false;assert.equal(await fetchModel('reload'),200);assert.equal(requests,3);
  await p.evaluate(async href=>{const c=await caches.open('veyra-glb-sha256-v1');await c.put(href,new Response(new Uint8Array(32)));},href);
  assert.equal(await fetchModel('default'),200,'corrupt cached bytes repaired from verified network');assert.equal(requests,4);
  // Upgrade from a prior service worker that cached the unversioned URL.
  await p.evaluate(async href=>{const c=await caches.open('veyra-glb-sha256-v1'),r=await c.match(href),old=await caches.open('veyra-v1');await old.put(href.split('?')[0],r);await c.delete(href);},href);
  networkDown=true;assert.equal(await fetchModel('default'),200,'verified legacy offline bytes promoted');networkDown=false;assert.equal(requests,4);assert.ok(failedNetworkAttempts>0,'upstream unavailable confirmed beyond page-only offline emulation');
  // Keep an open previous release's exact hash usable offline after updating.
  served=Buffer.from(body);served[served.length-1]^=2;
  const updated=href.split('?')[0]+'?sha256='+createHash('sha256').update(served).digest('hex');
  const requestURL=url=>p.evaluate(async url=>(await fetch(url)).status,url);
  assert.equal(await requestURL(updated),200);assert.equal(requests,5);
  networkDown=true;await context.setOffline(true);assert.equal(await requestURL(href),200);assert.equal(await requestURL(updated),200);await context.setOffline(false);networkDown=false;
  assert.equal(requests,5);
  // Warming an initial pre-control resource uses a verified versioned cache.
  await p.evaluate(async url=>{await (await caches.open('veyra-glb-sha256-v1')).delete(url);navigator.serviceWorker.controller.postMessage({keep:[url]});},updated);
  await p.waitForFunction(async url=>!!await (await caches.open('veyra-glb-sha256-v1')).match(url),updated);
  assert.equal(requests,6);assert.equal(await requestURL(updated),200);assert.equal(requests,6);
  assert.equal(errors.length,0);
  console.log(JSON.stringify({layout,first,second,firstNetworkRequests:1,repeatNetworkRequests:0,offlineAndCorruptRecovery:true,failedNetworkAttempts,requests}));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
