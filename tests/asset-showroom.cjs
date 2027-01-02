// Hardware confirmation for the isolated workbench; no campaign changes.
const { chromium }=require('playwright'),assert=require('node:assert/strict');
const {createServer}=require('node:http'),{readFile,mkdir}=require('node:fs/promises');
const {resolve,extname,sep}=require('node:path'),{hardwareRenderer}=require('./gpu-check.cjs');
const root=resolve(__dirname,'..'),path=resolve(__dirname,'shots','asset-showroom');
const content={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.svg':'image/svg+xml'};
(async()=>{
  await mkdir(path,{recursive:true});
  const server=createServer(async(q,r)=>{
    try{
      const url=new URL(q.url,'http://127.0.0.1'),f=resolve(root,'.'+url.pathname);
      if(!f.startsWith(root+sep))throw Error('outside test root');
      const b=await readFile(f);r.writeHead(200,{'Content-Type':content[extname(f)]??'text/plain'});r.end(b);
    }catch{r.writeHead(404);r.end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    const hw=process.env.VB_HARDWARE==='1';
    const opts={args:hw?['--ignore-gpu-blocklist','--no-sandbox']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']};
    browser=await chromium.launch(opts).catch(()=>chromium.launch({...opts,channel:'chrome'}));
    for(const mobile of [false,true]){
      const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile});
      const errors=[];page.on('pageerror',e=>errors.push(String(e)));
      const base='http://127.0.0.1:'+server.address().port+'/asset-showroom.html';
      for(const mode of ['before','after']){
        await page.goto(base+'?scene=bridge&mode='+mode);
        await page.waitForFunction(()=>document.body.dataset.ready==='true'&&window.assetShowroom.metrics().frames>2);
        if(hw)assert.ok(hardwareRenderer(await page.evaluate(()=>window.assetShowroom.hardware())),'actual GPU required');
        const m=await page.evaluate(()=>window.assetShowroom.metrics());
        assert.equal(m.fallbacks,0);assert.ok(m.draws>0&&m.draws<=36&&m.triangles>0&&m.triangles<=15000,'showroom local budget');
        await page.screenshot({path:resolve(path,(mobile?'mobile':'desktop')+'-bridge-'+mode+'.png')});
      }
      const start=await page.evaluate(()=>window.assetShowroom.metrics().z);
      if(!mobile){await page.keyboard.down('w');await page.waitForTimeout(375);await page.keyboard.up('w');}
      else{
        const b=await page.getByRole('button',{name:'Forward'}).boundingBox();
        const c=await page.context().newCDPSession(page);
        await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.5,y:b.y+b.height*.5}]});
        await page.waitForTimeout(375);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();
      }
      assert.ok(start-(await page.evaluate(()=>window.assetShowroom.metrics().z))>.15,'input moves walking camera');
      if(mobile){
        // A thumb swipe that starts on a set button must scroll the row.
        const nav=page.locator('header nav'),b=await page.getByRole('button',{name:'Flagship',exact:true}).boundingBox();
        const c=await page.context().newCDPSession(page);
        const at=dx=>[{x:b.x+b.width/2-dx,y:b.y+b.height/2}];
        await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(0)});
        for(let dx=20;dx<=240;dx+=20){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(dx)});await page.waitForTimeout(30);}
        await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await c.detach();
        await page.waitForTimeout(400);
        assert.ok(await nav.evaluate(e=>e.scrollLeft)>150,'the set list swipes on a phone');
        assert.equal(await page.evaluate(()=>document.body.dataset.scene),'bridge','a swipe is not a tap');
      }
      for(const [label,set] of [['Cast','cast'],['Flagship','flagship'],['Flight hangar','fleet'],['Exchange','exchange'],['Kharuun','kharuun'],['Consoles','consoles'],['Industry','industry'],['Interiors','interiors'],['Streets','streets'],['Towers','metropolis'],['Sidewalk','sidewalk'],['Tavern','tavern'],['Station','station'],['Hangar bay','hangar'],['Ruins','ruins'],['Regions','regions'],['Settlement','settlement'],['Zenith retail','zenithRetail'],['Zenith leisure','zenithLeisure'],['Metro amenities','metroAmenities'],['Command bridge','bridge']]){
        await page.getByRole('button',{name:label,exact:true}).click();
        await page.waitForFunction(s=>document.body.dataset.ready==='true'&&document.body.dataset.scene===s,set);
        await page.waitForTimeout(150);
        assert.equal(await page.evaluate(()=>window.assetShowroom.metrics().fallbacks),0);
        await page.screenshot({path:resolve(path,(mobile?'mobile':'desktop')+'-'+set+'-walkthrough.png')});
      }
      // Landmark kit sets.
      for(const set of ['government','assembly','temple','sanctum','transit','homes']){
        await page.locator(`button[data-set="${set}"]`).click();
        await page.waitForFunction(s=>document.body.dataset.ready==='true'&&document.body.dataset.scene===s,set);
        await page.waitForTimeout(150);
        assert.equal(await page.evaluate(()=>window.assetShowroom.metrics().fallbacks),0);
        await page.screenshot({path:resolve(path,(mobile?'mobile':'desktop')+'-'+set+'-walkthrough.png')});
      }
      assert.deepEqual(errors,[]);await page.close();
    }
    process.stdout.write('Desktop/mobile screenshots and walking checks passed; releasing test resources.\n');
  } finally {
    // All screenshot/input assertions are above. Stop accepting HTTP work and
    // release this fixture's own remaining connections before Playwright
    // shutdown; otherwise stale Chromium keep-alive requests can retain the
    // runner even after both device walks finish. No assertion, runner limit
    // or failure exit is relaxed; surface teardown failures explicitly.
    const serverClosed=new Promise((resolve,reject)=>{
      server.close(e=>e?reject(e):resolve());
      server.closeAllConnections();
    });
    const closed=(label,promise)=>Promise.resolve(promise).then(()=>process.stdout.write(label+' closed.\n'));
    const teardown=await Promise.allSettled([closed('Browser',browser?.close()),closed('Fixture HTTP server',serverClosed)]);
    const failed=teardown.find(r=>r.status==='rejected');
    if(failed)throw failed.reason;
  }
})().catch(e=>{process.stderr.write(String(e)+'\n');process.exitCode=1;});
