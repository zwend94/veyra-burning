const path=require('node:path'),touch=process.argv[2]==='phone',tag=touch?'phone':'desktop';
require('./lib.cjs').run(async p=>{
  const wait=ms=>p.waitForTimeout(ms);
  await p.evaluate(()=>{VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.spawnAt('halden');});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.sim(.6);
  const target=await p.evaluate(()=>{const h=VB.G.handles.find(h=>h.label==='Browse Spacecraft · Cast & Models');return h.pos.toArray();});
  const walk=await p.evaluate(async xyz=>{const q=await PILOT,at={x:xyz[0],y:xyz[1],z:xyz[2]},ok=()=>/Browse Spacecraft · Cast & Models/.test(document.querySelector('.prompt')?.innerText||'');await q.walk(()=>at,ok,150);return {ok:ok(),pos:VB.P.pos.toArray(),prompt:document.querySelector('.prompt')?.innerText};},target);
  p.ok(walk.ok,'walked actual Halden street to public gallery '+JSON.stringify(walk));if(!walk.ok)throw Error('public gallery approach failed');
  await p.waitForFunction(()=>{const group=VB.renderer&&VB.G.places.find(x=>x.id==='halden')?.group?.parent?.getObjectByName('Halden exhibit assets');return group&&group.children.length>1;},null,{timeout:30000});
  await p.shot('public-gallery-'+tag+'-street');
  const before=await p.evaluate(()=>VB.P.pos.toArray());
  if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
  await p.sim(.2);await p.waitForSelector('iframe[title="Cast and models"]');
  const f=p.frameLocator('iframe[title="Cast and models"]');
  await f.locator('body[data-mode="inspect"][data-ready="true"]').waitFor({timeout:60000});
  const model=await f.locator('#asset-model').inputValue();
  p.ok(await f.locator('#asset-category').inputValue()==='Spacecraft','physical exhibit opens same category viewer');
  let m=await f.locator('body').evaluate(()=>assetShowroom.metrics());await f.locator('#zoom-in').click();await wait(250);
  let n=await f.locator('body').evaluate(()=>assetShowroom.metrics());p.ok(n.distance<m.distance,'zoom changes actual rendered camera');
  await (touch?f.locator('#asset-next').tap():f.locator('#asset-next').click());
  await f.locator('body').evaluate(old=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('model switch timeout')),30000);const loop=()=>document.body.dataset.ready==='true'&&document.body.dataset.scene!=='model-'+old?(clearTimeout(t),resolve()):requestAnimationFrame(loop);loop();}),model);
  p.ok((await f.locator('#metadata').innerText()).includes('License'),'actual asset provenance and license visible');
  await f.locator('#asset-category').selectOption('Characters');await f.locator('body[data-mode="inspect"]').waitFor();await wait(300);
  await f.locator('body').evaluate(()=>new Promise((resolve,reject)=>{const end=setTimeout(()=>reject(Error('character model timeout')),30000);const loop=()=>assetShowroom.metrics().scene?.startsWith('model-')&&document.body.dataset.ready==='true'&&assetShowroom.metrics().scene===document.body.dataset.scene?(clearTimeout(end),resolve()):requestAnimationFrame(loop);loop();}));
  const y0=await f.locator('body').evaluate(()=>assetShowroom.metrics().yaw);const screenshot=await f.locator('#view').boundingBox();
  if(touch){const c=await p.context().newCDPSession(p),x=screenshot.x+screenshot.width*.5,y=screenshot.y+screenshot.height*.35;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+50,y:y+10}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
  else{await p.mouse.move(screenshot.x+screenshot.width*.5,screenshot.y+screenshot.height*.35);await p.mouse.down();await p.mouse.move(screenshot.x+screenshot.width*.5+60,screenshot.y+screenshot.height*.35+15,{steps:5});await p.mouse.up();}
  await wait(400);p.ok(await f.locator('body').evaluate(y=>Math.abs(assetShowroom.metrics().yaw-y)>.1,y0),'pointer/touch drag rotates rendered model');
  await p.screenshot({path:path.join(__dirname,'shots','public-gallery-'+tag+'-catalogue.png')});
  await (touch?p.getByRole('button',{name:'Back to the game'}).tap():p.getByRole('button',{name:'Back to the game'}).click());
  p.ok(await p.evaluate(before=>!VB.ui.covered()&&VB.P.pos.toArray().every((x,i)=>Math.abs(x-before[i])<.01),before),'returns to same physical place with controls intact');
},touch?{w:390,h:844,touch:true,tap:true,live:true}:{live:true}).catch(e=>{console.error(e);process.exit(1);});
