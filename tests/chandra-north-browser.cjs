// Actual ordinary-input traversal from Orchard's existing registered recovery,
// through Folded Sky to the new northern public circuit and three field sites.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
 const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms),shader=[];
 p.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|VALIDATE_STATUS/i.test(m.text()))shader.push(m.text());});
 const walk=async(goal,label='')=>p.evaluate(async([goal,label])=>{const {height}=await import('/js/chandra-data.js'),pilot=await PILOT,at=new VB.P.pos.constructor(goal[0],height(...goal),goal[1]),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(label?2.8:1.5)&&(!label||B.prompt().includes(label));return await pilot.walk(()=>at,stop,115);},[goal,label]);
 const go=async pts=>{for(const pt of pts){const ok=await walk(pt);p.ok(ok,'ordinary path '+pt.join(',')+' '+JSON.stringify(await p.evaluate(()=>VB.P.pos.toArray())));assert.ok(ok);}};
 const tap=async el=>{await el.waitFor({timeout:7000});await wait(200);if(phone)await el.tap();else await el.click();await run(.13);await wait(200);};
 const use=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(250);};
 const choose=async t=>{const next=p.locator('.talk .next');for(let i=0;i<12&&await next.isVisible();i++)await tap(next);await tap(p.locator('.talk .opts button').filter({hasText:t}));};
 const interact=async(q,label)=>{const ok=await walk(q,label);p.ok(ok,'native interaction '+label);assert.ok(ok);await use();};
 const stats=async n=>{
  await p.shot('chandra-north-'+tag+'-'+n);
  const s=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
  const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};
  p.ok(Object.keys(lim).every(k=>s[k]!=null&&s[k]<=lim[k]),'unchanged strict '+n+' '+JSON.stringify(s));
 };
 await p.evaluate(()=>{VB.G.flags.chandra={step:9,response:'mediate',reform:'sunset'};VB.G.credits=5000;return VB.spawnAt('chandra-orchard','chandra');});await p.settleScene();
 const {S,R,W}=await p.evaluate(async()=>{const n=await import('/js/chandra-northern-data.js'),w=await import('/js/chandra-wilds-data.js');return {S:n.NORTHERN_SITES,R:n.NORTHERN_ROAD,W:w.WILD_ROAD};});
 if(phone){const b=await p.locator('#tl-stick').boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.55,cdp=await p.context().newCDPSession(p),old=await p.evaluate(()=>VB.P.pos.toArray());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-35}]});await run(.45);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();p.ok(await p.evaluate(old=>Math.hypot(VB.P.pos.x-old[0],VB.P.pos.z-old[2])>.2,old),'actual phone joystick movement');}
 await go([[-336,245],[-319,245],[-310,223],[-310,205],[-309,171],[-320,160],...W.slice(0,9),...W.slice(9,11),[-445,-248],...R.slice(0,5)]);
 await go([R[5]]);await interact(S.ridge,'Inspect Amethyst Ridge');await choose('Record this field observation');await stats('woodland-ridge');
 await go(R.slice(6,10));await interact(S.shelter,'Inspect Slate Hollow');await choose('Record this field observation');await stats('slate-hollow');
 await go(R.slice(10,15));await interact(S.village,'Talk to Mira Solen');await choose('Publish observations; protect the fragile site');await stats('watershed-hamlet');
 await interact(S.village,'Talk to Mira Solen');await choose('Browse refuge supplies');await p.waitForSelector('.sheeted.shop');const cr=await p.evaluate(()=>VB.G.credits);await tap(p.locator('[data-k="row-medkit"]'));await tap(p.locator('[data-k="do-buy"]'));p.ok(await p.evaluate(cr=>VB.G.credits<cr,cr),'actual local medkit purchase');await tap(p.locator('[data-k="close"]'));
 await go(R.slice(15));await stats('lakecrest-return');
 const saved=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k))));
 p.ok(saved.some(s=>s.flags?.chandra?.northern?.seen===7&&s.flags?.chandra?.northern?.decision==='protected'&&s.flags?.chandra?.reform==='sunset'),'actual format-2 records preserve three discoveries, visitor decision, original civic outcome');
 const mounted=await p.evaluate(async()=>{const {roots}=await import('/js/world.js');return roots.chandra.children.find(g=>g.name==='placed models')?.children.map(g=>g.userData.placementId);});
 p.ok(!mounted?.some(x=>['ruin-stela','listener-chime','cargo-crate'].includes(x)),'all northern leases evict after ordinary journey');
 p.ok(p.errs.length===0&&shader.length===0,'zero page/shader errors');
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1);});
