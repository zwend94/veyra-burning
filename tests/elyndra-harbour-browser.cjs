// Emberstrand Harbour in the real game: ordinary walking down the causeway,
// the real act button on the hall desk, a sealed consignment delivered by
// public ferry, matched Low/desktop captures and the budget ceilings.
// node tests/elyndra-harbour-browser.cjs [phone]
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.evaluate(()=>{window.movementKeys=0;addEventListener('keydown',e=>{if(/^Key[WASD]$/.test(e.code))window.movementKeys++;});});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{
  const pilot=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.9:1.85)&&(!label||B.prompt().includes(label));
  return await pilot.walk(()=>at,stop,100);
 },[goal,label]);
 const go=async pts=>{for(const pt of pts){const ok=await walk(pt);const at=await p.evaluate(()=>VB.P.pos.toArray().map(n=>+n.toFixed(1)));p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(at));assert.ok(ok);}};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(260);};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(220);if(phone)await el.tap();else await el.click();await run(.13);await wait(220);};
 const choose=async t=>{const next=p.locator('.talk .next');if(await next.isVisible())await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const speak=async(goal,label,choice)=>{const ok=await walk(goal,label);p.ok(ok,'ordinary '+label);assert.ok(ok);await use();await choose(choice);};
 const stats=async n=>{
  await run(1.5);await wait(900);await run(.3);await p.shot('elyndra-harbour-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  console.log('STATS',tag,n,JSON.stringify(s));
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 // Fixture: an early charter state, arriving on the Cinder ridge above the harbour.
 await p.evaluate(async()=>{VB.G.flags.elyndra={step:0};VB.G.credits=500;await VB.spawnAt('silent-basin','elyndra');});await p.settleScene();
 await p.evaluate(()=>VB.P.pos&&import('/js/player.js').then(m=>m.placePlayer(-690,18,764,Math.PI/2)));await p.settleScene();
 await stats('ridge');
 await go([[-672,8,764],[-650,8,773],[-622,8,787],[-598,8,797],[-573,8,803]]);await stats('gate');
 await go([[-564,4,806],[-551,4,806]]);await stats('promenade');
 await go([[-551,4,793]]);await speak([-551,4,784],'Ask at the Harbour Hall desk','Carry thermal clay');await stats('hall');
 p.ok(await p.evaluate(()=>VB.G.flags.elyndra.harbour.cargo==='clay'),'consignment accepted at the real desk');
 await go([[-551,4,793],[-551,4,806],[-525,4,806],[-500,4,809],[-492,4,809],[-486,4,806]]);await speak([-483.5,4,806],'Take the Emberstrand ferry','Shattered Coast');await p.settleScene();
 p.ok(await p.evaluate(()=>VB.G.last==='shattered-coast'&&VB.G.credits===470),'real ferry to Shattered Coast, one fare');
 await p.evaluate(()=>import('/js/player.js').then(m=>m.placePlayer(670,6,-468,Math.PI)));await p.settleScene();
 await speak([670,6,-474],'Emberstrand consignment desk','Hand over the thermal clay');
 p.ok(await p.evaluate(()=>VB.G.credits===610&&VB.G.flags.elyndra.harbour.cargo===null&&VB.G.flags.elyndra.harbour.trips===1),'delivered and paid once');
 const recovered=await p.evaluate(async()=>{const {upgrade}=await import('/js/saves.js'),{VEH}=await import('/js/ships.js');return upgrade(JSON.parse(JSON.stringify({v:2,story:VB.G.story,ship:VB.G.ship,owned:VB.G.owned,credits:VB.G.credits,cargo:{},flags:VB.G.flags})),VEH).flags.elyndra.harbour;});
 p.ok(recovered.trips===1&&recovered.shipped!==null,'format-2 harbour record round trip');
 p.ok(await p.evaluate(()=>!window.movementKeys&&(!B.used||B.used.stick===1))||!phone,'phone locomotion used touch stick without movement keys');
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 await tap(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing,null,{polling:100,timeout:20000});await p.settleScene();
 assert.ok(await p.evaluate(()=>VB.G.last==='shattered-coast'&&VB.G.credits===610&&VB.G.flags.elyndra.harbour.trips===1&&VB.G.flags.elyndra.harbour.cargo===null),'real Continue retained completed consignment and fare');

 for(const [name,x,y,z,yaw] of [['station',-521,4,801,Math.PI],['tea',-532,4,813,0],['chandlery',-554,4,813,0],['loft',-510,4,813,0],['mole',-512,4,806,Math.PI/2],['overview',-592,6,801,Math.PI/2],['reef',-497,4,817,Math.PI/2],['beacon',-656,14.63,768,Math.PI/2],['inside-station',-521,4,791,Math.PI],['inside-tea',-532,4,821.5,0]]){
  await p.evaluate(([x,y,z,yaw])=>import('/js/player.js').then(m=>m.placePlayer(x,y,z,yaw)),[x,y,z,yaw]);await p.settleScene();await stats(name);
 }
assert.equal(p.errs.length,0);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone,freePointer:true}).catch(e=>{console.error(e);process.exit(1);});
