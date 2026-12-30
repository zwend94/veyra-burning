// Focused model-only matched visual acceptance. Run only on the combined
// runtime candidate: node tests/vehicle-visual-fidelity.cjs [phone].
// Historical source is read from the exact reachable Git commit, not from
// mutated fixtures, reused screenshots, remote deployment, or user saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {execFileSync}=require('node:child_process');
const ROOT=path.resolve(__dirname,'..'),SOURCE=process.env.VB_VEHICLE_BASE_SOURCE_ROOT||ROOT,BASE='5a932823e614a3895c998c9586c57651a5a81d01';
const phone=process.argv[2]==='phone',profile=phone?'phone':'desktop';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'vehicle-fidelity-'));
const type={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.png':'image/png','.glb':'model/gltf-binary'};
async function main(){
 try{execFileSync('git',['cat-file','-e',`${BASE}^{commit}`],{cwd:SOURCE,stdio:'ignore'});}catch{execFileSync('git',['fetch','--depth=1','--filter=blob:none','origin',BASE],{cwd:SOURCE,timeout:120000,stdio:'inherit'});}
 assert.equal(execFileSync('git',['rev-parse',`${BASE}^{commit}`],{cwd:SOURCE,encoding:'utf8'}).trim(),BASE,'exact baseline history required; fetch baseline before running');
 const archive=execFileSync('git',['archive',BASE,'js'],{cwd:SOURCE,maxBuffer:10*1024*1024});
 execFileSync('tar',['-x','-C',temp],{input:archive});
 console.log('exact baseline',BASE,'archive bytes',archive.length,'candidate',execFileSync('git',['rev-parse','HEAD'],{cwd:SOURCE,encoding:'utf8'}).trim());
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost').pathname;
  let base,file;
  if(u==='/') {base=__dirname;file='dustrunner-matched-review.html'}
  else if(u.startsWith('/before/js/')){base=temp;file=u.slice('/before/'.length)}
  else if(u.startsWith('/after/js/')){base=ROOT;file=u.slice('/after/'.length)}
  else{res.writeHead(404);res.end();return}
  const target=path.resolve(base,file);if(!target.startsWith(base+path.sep)){res.writeHead(403);res.end();return}
  fs.readFile(target,(err,data)=>{res.writeHead(err?404:200,{'content-type':type[path.extname(target)]||'application/octet-stream'});res.end(err?'':data)});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  const {chromium}=require('playwright'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'];
  browser=await chromium.launch({args}).catch(()=>chromium.launch({args,channel:'chrome'}));
  const shots=path.join(__dirname,'shots');fs.mkdirSync(shots,{recursive:true});
  const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:1,hasTouch:phone});
  const errors=[];page.on('pageerror',e=>errors.push(e.stack));
  // Each sheet uses the same baseline + 3 candidate variants per model,
  // single renderer and matched framing, then fresh page for isolation.
  for(let sheet=0;sheet<1;sheet++){
   await page.goto(`http://127.0.0.1:${server.address().port}/?sheet=${sheet}`);
   await page.waitForFunction(()=>window.vehicleFidelityComplete,{},{timeout:90000});
   const result=await page.evaluate(()=>window.vehicleFidelityComplete);
   assert.equal(result.errors.length,0,JSON.stringify(result.errors));
   assert.equal(result.done,result.expected);assert.ok(result.done>0);
   assert.ok(result.rows.every(({views})=>views.length===4&&views.every(v=>v.triangles>100&&v.calls>0&&v.pixelColors>16)),'four genuinely rendered nonblank views per model');
   for(const {id,views:[before,low,med,high]} of result.rows){
     if(id==='kestrel')assert.equal(before.triangles,high.triangles,'unchanged benchmark');else assert.ok(low.triangles<med.triangles&&med.triangles<high.triangles,id+' runtime quality geometry strictly ordered');
     // One comparison floor contributes exactly one draw and two triangles.
     if(id.startsWith('capital:')){assert.ok([low,med,high].every(v=>v.calls<=5),id+' bounded packed batches');assert.ok(high.triangles-before.triangles<=1000,id+' bounded cosmetic geometry delta');}
     else if(id.startsWith('ground:'))assert.ok([low,med,high].every(v=>v.triangles<=15002&&v.calls<=15),id+' bounded existing ground geometry');
     else assert.ok([low,med,high].every(v=>v.triangles<=6002&&v.calls<=3),id+' bounded native flight/vehicle batches');
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'contact sheet fits profile width');
   assert.deepEqual(result.rows.map(r=>r.id),['ground:dustrunner']);
   const [before,low,med,high]=result.rows[0].views;
   assert.deepEqual([before.triangles,before.calls],[high.triangles,high.calls],'exact matching before/high renderer counts');
   assert.deepEqual([low.triangles,med.triangles,high.triangles],[1986,2058,2182],'same production native tiers plus two floor triangles');
   assert.deepEqual([low.calls,med.calls,high.calls],[9,9,9],'same existing eight rover draws plus floor');
   const delta=await page.evaluate(()=>{const [a,,,b]=document.querySelectorAll('.comparison canvas'),x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let changed=0;for(let i=0;i<x.length;i+=4)if(Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))>8)changed++;return {changed,pixels:x.length/4,ratio:changed/(x.length/4)}});
   assert.ok(delta.ratio>.005,'same framed image shows actual changed rendered geometry');console.log('matched before/high pixel delta',JSON.stringify(delta));
   const output=path.join(shots,`dustrunner-fidelity-${profile}-${sheet+1}.png`);await page.screenshot({path:output,fullPage:true});
   console.log(profile,'sheet',sheet+1,JSON.stringify(result));
  }
  assert.equal(errors.length,0,errors.join('\n'));console.log('Matched model-only native render acceptance complete:',profile,'not ordinary gameplay/hardware FPS.');
 }finally{try{if(browser)await browser.close();}finally{server.closeIdleConnections?.();await new Promise(resolve=>server.close(resolve));}}
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(temp,{recursive:true,force:true}));
