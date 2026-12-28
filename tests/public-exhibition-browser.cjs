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
  await p.evaluate(()=>{B.key('KeyW',false);B.key('ShiftLeft',false);B.mouse(0,false);});await p.sim(.4);
  const before=await p.evaluate(()=>VB.P.pos.toArray());
  if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');
  await p.sim(.2);await p.waitForSelector('iframe[title="Cast and models"]');
  const f=p.frameLocator('iframe[title="Cast and models"]');
  await f.locator('body[data-mode="inspect"][data-ready="true"]').waitFor({timeout:60000});
  const model=await f.locator('#asset-model').inputValue();
  p.ok(await f.locator('#asset-category').inputValue()==='Spacecraft','physical exhibit opens same category viewer');
  await f.locator('body').evaluate(()=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('first model not drawn')),30000);const loop=()=>document.body.dataset.ready==='true'&&assetShowroom.metrics().scene===document.body.dataset.scene&&Number.isFinite(assetShowroom.metrics().distance)?(clearTimeout(t),resolve()):requestAnimationFrame(loop);loop();}));
  let m=await f.locator('body').evaluate(()=>assetShowroom.metrics());await (touch?f.locator('#zoom-in').tap():f.locator('#zoom-in').click());
  const n=await f.locator('body').evaluate((_,distance)=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('rendered zoom unchanged')),15000);const loop=()=>assetShowroom.metrics().distance<distance?(clearTimeout(t),resolve(assetShowroom.metrics())):requestAnimationFrame(loop);loop();}),m.distance);
  p.ok(n.distance<m.distance,'zoom changes actual rendered camera');
  await (touch?f.locator('#asset-next').tap():f.locator('#asset-next').click());
  await f.locator('body').evaluate((_,old)=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('model switch timeout')),30000);const loop=()=>document.body.dataset.ready==='true'&&document.body.dataset.scene!=='model-'+old&&assetShowroom.metrics().scene===document.body.dataset.scene?(clearTimeout(t),resolve()):requestAnimationFrame(loop);loop();}),model);
  p.ok((await f.locator('#metadata').innerText()).includes('License'),'actual asset provenance and license visible');
  await f.locator('#asset-category').selectOption('Characters');await f.locator('body[data-mode="inspect"]').waitFor();await wait(300);
  await f.locator('body').evaluate(()=>new Promise((resolve,reject)=>{const end=setTimeout(()=>reject(Error('character model timeout')),30000);const loop=()=>assetShowroom.metrics().scene?.startsWith('model-')&&document.body.dataset.ready==='true'&&assetShowroom.metrics().scene===document.body.dataset.scene?(clearTimeout(end),resolve()):requestAnimationFrame(loop);loop();}));
  const y0=await f.locator('body').evaluate(()=>assetShowroom.metrics().yaw);const screenshot=await f.locator('#view').boundingBox();
  const spot=await f.locator('#view').evaluate(c=>{const r=c.getBoundingClientRect();for(const yy of [.44,.5,.37,.58,.64,.7,.31])for(const xx of [.1,.18,.28,.4]){const x=r.left+r.width*xx,y=r.top+r.height*yy;if(document.elementFromPoint(x,y)===c&&document.elementFromPoint(x+60,y+10)===c)return {x:x-r.left,y:y-r.top};}throw Error('No clear canvas drag corridor');});
  if(touch){const c=await p.context().newCDPSession(p),x=screenshot.x+spot.x,y=screenshot.y+spot.y;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+50,y:y+10}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
  else{await p.mouse.move(screenshot.x+spot.x,screenshot.y+spot.y);await p.mouse.down();await p.mouse.move(screenshot.x+spot.x+60,screenshot.y+spot.y+15,{steps:5});await p.mouse.up();}
  await f.locator('body').evaluate((_,y)=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('drag did not rotate: '+JSON.stringify(assetShowroom.metrics()))),12000);const loop=()=>Math.abs(assetShowroom.metrics().yaw-y)>.1?(clearTimeout(t),resolve()):requestAnimationFrame(loop);loop();}),y0);p.ok(true,'pointer/touch drag rotates rendered model');
  await p.screenshot({path:path.join(__dirname,'shots','public-gallery-'+tag+'-catalogue.png')});
  await (touch?p.getByRole('button',{name:'Back to the game'}).tap():p.getByRole('button',{name:'Back to the game'}).click());
  try{await p.waitForFunction(()=>!VB.ui.covered()&&!VB.G.frozen,null,{timeout:15000,polling:100});}catch(e){console.log('return diagnostic',await p.evaluate(()=>({covered:VB.ui.covered(),frozen:VB.G.frozen,modal:document.body.classList.contains('modal'),screens:[...document.querySelectorAll('#ui .screen')].map(n=>n.className),button:!!document.querySelector('.models > button')})));throw e;}
  const returned=await p.evaluate(before=>({covered:VB.ui.covered(),frozen:VB.G.frozen,pos:VB.P.pos.toArray(),before,delta:Math.hypot(...VB.P.pos.toArray().map((x,i)=>x-before[i]))}),before);p.ok(!returned.covered&&!returned.frozen&&returned.delta<.1,'returns to same physical place with controls intact '+JSON.stringify(returned));
},touch?{w:390,h:844,touch:true,tap:true,live:true}:{live:true}).catch(e=>{console.error(e);process.exit(1);});
