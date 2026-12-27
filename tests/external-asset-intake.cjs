const {chromium}=require('playwright'),assert=require('node:assert/strict'),{createServer}=require('node:http'),{readFile,mkdir}=require('node:fs/promises'),{resolve,extname,sep}=require('node:path');
const root=resolve(__dirname,'..'),out=resolve(__dirname,'shots','external-intake');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp'};
(async()=>{
 const mobile=process.argv[2]==='phone';await mkdir(out,{recursive:true});const server=createServer(async(q,r)=>{try{const f=resolve(root,'.'+new URL(q.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+sep))throw Error('outside root');const data=await readFile(f);r.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});r.end(data)}catch{r.writeHead(404);r.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
 try{
  b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1000,height:650},hasTouch:mobile,isMobile:mobile});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const base='http://127.0.0.1:'+server.address().port+'/asset-showroom.html';
  const wait=async s=>p.waitForFunction(s=>document.body.dataset.ready==='true'&&document.body.dataset.scene===s&&window.assetShowroom.metrics().frames>2,s,{timeout:90000});
  const metrics=()=>p.evaluate(()=>window.assetShowroom.metrics());
  await p.goto(base+'?scene=external-samples&mode=before');await wait('external-samples');
  await p.screenshot({path:resolve(out,(mobile?'phone':'desktop')+'-before.png')});
  await p.locator('#compare').click();await wait('external-samples');assert.equal(await p.evaluate(()=>document.body.dataset.mode),'after');await p.waitForTimeout(350);
  const a=await metrics();assert.equal(a.fallbacks,0);assert.ok(a.draws>0&&a.draws<=36&&a.triangles>0&&a.triangles<=15000);
  await p.screenshot({path:resolve(out,(mobile?'phone':'desktop')+'-after.png')});
  if(!mobile){await p.keyboard.down('w');await p.waitForTimeout(350);await p.keyboard.up('w');}
  else{const r=await p.getByRole('button',{name:'Forward'}).boundingBox(),c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await p.waitForTimeout(375);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
  assert.ok(a.z-(await metrics()).z>.12,'ordinary input moves walkable room');
  for(let i=0;i<2;i++){await p.locator('button[data-set="industry"]').click();await wait('industry');await p.locator('button[data-set="external-samples"]').click();await wait('external-samples');await p.waitForTimeout(150);const q=await metrics();assert.equal(q.fallbacks,0);assert.equal(q.draws,a.draws);assert.equal(q.triangles,a.triangles);}
  assert.deepEqual(errors,[]);console.log('PASS imported source-derived models loaded, walked, switched and reloaded with unchanged draws/triangles: '+JSON.stringify(a));
 }finally{await b?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
