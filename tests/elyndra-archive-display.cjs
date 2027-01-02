// Initial registered Chart Assembly arrival only. All archive readings, trips and filing use ordinary controls.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms), tap=async sel=>{await (phone?p.tap(sel):p.click(sel));await wait(170);};
 await p.evaluate(async()=>{
  VB.G.story=99;VB.G.flags.flown=1;await VB.spawnAt('chart-assembly','elyndra-orbit');
  window.O=await import('/js/universe.js');window.L=await import('/js/orbital-ledger.js');window.R=await import('/js/rpg.js');
  window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);
 });
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.5);await p.settleScene();
 const map=async()=>{
  await p.evaluate(()=>{B.tap('KeyM');B.sim(.2)});await wait(250);
  await p.waitForSelector('.map',{timeout:7000});
 };
 // Phone destinations are a real scrollable bottom sheet. A selected card
 // may reduce the peek list height, so use the visible sheet expander and
 // ordinary touch swipes; never force a covered Playwright locator.
 const touchDestination=async name=>{
  const inspect=()=>p.evaluate(name=>{
   const panel=document.querySelector('.map .panel-list'),list=panel?.querySelector('.places'),row=[...(list?.querySelectorAll('li')||[])].find(el=>el.querySelector('b')?.textContent===name);
   const rect=el=>{const q=el?.getBoundingClientRect();return q?{left:q.left,right:q.right,top:q.top,bottom:q.bottom,width:q.width,height:q.height}:null;};
   if(!row||!list||!panel)return {missing:name};
   const pr=rect(panel),lr=rect(list),rr=rect(row);
   const clipped={left:Math.max(0,pr.left,lr.left),right:Math.min(innerWidth,pr.right,lr.right),top:Math.max(0,pr.top,lr.top),bottom:Math.min(innerHeight,pr.bottom,lr.bottom)};
   let hit=null;
   for(const el of [row.querySelector('b'),row.querySelector('.lvl')]){
    const z=rect(el);if(!z)continue;
    const x=(z.left+z.right)/2,y=(z.top+z.bottom)/2,top=document.elementFromPoint(x,y);
    if(x>=clipped.left&&x<=clipped.right&&y>=clipped.top&&y<=clipped.bottom&&el.contains(top)){hit={x,y};break;}
   }
   return {sheet:panel.dataset.sheet,clipped,row:rr,scrollTop:list.scrollTop,scrollHeight:list.scrollHeight,clientHeight:list.clientHeight,hit};
  },name);
  let v=await inspect();console.log('TOUCH MAP target',name,JSON.stringify(v));
  for(let i=0;!v.hit&&v.sheet!=='open'&&i<2;i++){await p.locator('.map .grip').tap();await wait(250);v=await inspect();}
  // On short landscape screens the selected card can leave the destination
  // list with zero height. Use the actual card's Clear control, scrolling its
  // own viewport first if the button is below the fold. This is an existing
  // ordinary workaround, independently proven on unchanged current main.
  if(!v.hit&&v.clientHeight===0){
   const detail=()=>p.evaluate(()=>{
    const panel=document.querySelector('.map .panel-list'),card=panel.querySelector('.pick'),clear=[...card.querySelectorAll('button')].find(b=>b.textContent.trim()==='Clear');
    const rect=el=>{const r=el?.getBoundingClientRect();return r&&{left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
    if(!clear)return {missing:true};
    const pr=rect(panel),cr=rect(card),br=rect(clear),clip={left:Math.max(0,pr.left,cr.left),right:Math.min(innerWidth,pr.right,cr.right),top:Math.max(0,pr.top,cr.top),bottom:Math.min(innerHeight,pr.bottom,cr.bottom)};
    const x=(br.left+br.right)/2,y=(br.top+br.bottom)/2,hit=clear.contains(document.elementFromPoint(x,y))&&x>=clip.left&&x<=clip.right&&y>=clip.top&&y<=clip.bottom;
    return {clip,clear:br,hit:hit?{x,y}:null};
   });
   let c=await detail();
   if(!c.hit){
    const cdp=await p.context().newCDPSession(p);
    try{for(let i=0;i<5&&!c.hit&&!c.missing;i++){
     const q=c.clip;if(q.bottom-q.top<25)break;
     const down=(c.clear.top+c.clear.bottom)/2>(q.top+q.bottom)/2,x=(q.left+q.right)/2,from=down?q.bottom-8:q.top+8,to=down?q.top+8:q.bottom-8;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
     for(let n=1;n<=6;n++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*n/6}]});await wait(35);}
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(250);c=await detail();
    }}finally{await cdp.detach();}
   }
   if(!c.hit){await p.shot('phone-map-clear-obstruction');throw Error('ordinary selected detail Clear unavailable '+JSON.stringify(c));}
   await p.touchscreen.tap(c.hit.x,c.hit.y);await wait(250);v=await inspect();
   console.log('TOUCH MAP ordinary Clear restored list',name,JSON.stringify(v));
   if(!v.clientHeight)throw Error('ordinary Clear did not restore list');
  }
  if(!v.hit){
   const cdp=await p.context().newCDPSession(p);
   try {
    for(let i=0;i<12&&!v.hit;i++){
     const q=v.clipped;if(!q||q.bottom-q.top<25||q.right-q.left<20)break;
     const down=(v.row.top+v.row.bottom)/2>(q.top+q.bottom)/2,x=(q.left+q.right)/2,from=down?q.bottom-8:q.top+8,to=down?q.top+8:q.bottom-8;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
     for(let n=1;n<=6;n++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*n/6}]});await wait(35);}
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(250);v=await inspect();
    }
   }finally{await cdp.detach();}
  }
  console.log('TOUCH MAP final',name,JSON.stringify(v));
  if(!v.hit){await p.shot('phone-map-list-obstruction');throw Error('ordinary visible list touch unavailable '+name+' '+JSON.stringify(v));}
  await p.touchscreen.tap(v.hit.x,v.hit.y);await wait(220);
 };
 const pick=async name=>{
  if(phone)await touchDestination(name);
  else {let sel=`.map .places li:has(b:text-is("${name}")) .lvl`;await tap(sel);}
  return p.evaluate(()=>document.querySelector('.map .pick')?.innerText.replace(/\s+/g,' '));
 };
 const closeMap=()=>tap('.map header .top button:text-is("Close")');
 const walk=async pattern=>p.evaluate(async pattern=>{
  const {G,P}=VB, re=new RegExp(pattern), h=G.handles.find(h=>h.zone===G.zone&&re.test(h.label));
  const craft=G.vehicles.find(v=>v.owned&&v.parked&&v.zone===G.zone);
  const target=h?.pos || (pattern.includes('Board')&&craft?craft.pos.clone().setY(craft.pos.y-craft.D.rest):null);
  if(!target)return {ok:false,prompt:B.prompt(),missing:pattern};
  const q=await PILOT,ok=await q.walk(()=>target,()=>re.test(B.prompt()),95);
  for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);
  return {ok,prompt:B.prompt(),distance:P.pos.distanceTo(target),used:B.used};
 },pattern);
 const act=async()=>{await p.evaluate(()=>{B.tap('KeyE');B.sim(.2)});await wait(300);};
 const skip=async name=>{
  const before=await p.evaluate(()=>({zone:VB.G.zone,mode:VB.G.mode,skip:!!VB.G.skip,crossing:!!VB.G.crossing,pos:VB.G.veh?.pos?.toArray(),prompt:B.prompt()}));
  await map();const text=await pick(name);
  const detail=await p.evaluate(name=>{const {G}=VB,c=document.querySelector('.map .pick'),row=[...document.querySelectorAll('.map .places li')].find(el=>el.querySelector('b')?.textContent===name);return {mode:G.mode,zone:G.zone,selected:c?.querySelector('strong')?.textContent,text:c?.innerText,buttons:[...(c?.querySelectorAll('button')||[])].map(b=>({text:b.textContent,visible:!!b.offsetParent})),rowButtons:[...(row?.querySelectorAll('button')||[])].map(b=>b.textContent),used:B.used,blocked:B.blocked};},name);
  console.log('ARCHIVE MAP READINESS',tag,name,JSON.stringify({before,detail}));
  assert.equal(detail.mode,'fly');assert.equal(detail.zone,'elyndra-orbit');assert.equal(detail.selected,name,'ordinary selected actual destination');
  const drive=p.locator('.map .pick button:text-is("Skip drive")');
  if(await drive.count()&&await drive.isVisible()){
    await tap('.map .pick button:text-is("Skip drive")');
    const r=await p.evaluate(async()=>{let t=0,started=!!VB.G.skip;while(VB.G.skip&&t<12){B.sim(.08);t+=.08;if(Math.round(t/.08)%8===0)await new Promise(r=>setTimeout(r,8));}for(let i=0;i<17;i++)B.sim(.08);return {started,finished:!VB.G.skip,zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive};});
    assert.ok(r.started&&r.finished&&r.alive&&r.mode==='fly'&&r.zone==='elyndra-orbit','ordinary chart skip '+JSON.stringify(r));return text;
  }
  // This independent archive feature does not require a skip-drive journey.
  // If the ordinary map permits a plot but offers no skip control, follow
  // that visible waypoint by the existing manual flight inputs instead.
  assert.equal(await p.locator('.map .pick button:text-is("Set waypoint")').count(),1,'ordinary waypoint must be offered');
  await tap('.map .pick button:text-is("Set waypoint")');
  const route=await p.evaluate(async name=>{
   const {G,P}=VB,row=O.orbitFor(G.zone).chart().places.find(x=>x.name===name),w=G.waypoint;
   if(!row||w?.zone!==G.zone||w?.label!==name||G.mode!=='fly')return {ready:false,reason:'waypoint/flight not established',waypoint:w?.label,mode:G.mode};
   const target=row.arrival?.clone?.()||row.p.clone(),first=G.veh.pos.distanceTo(target);let elapsed=0;
   // Ordinary throttle/steering to the registered arrival point, then
   // existing slow-interaction/docking approach does the final leg.
   while(G.mode==='fly'&&P.alive&&elapsed<180&&G.veh.pos.distanceTo(target)>200){
    const d=G.veh.pos.distanceTo(target);B.flyTo(target,d>1000?.88:d>450?.48:.2);B.sim(.1);elapsed+=.1;if(Math.round(elapsed/.1)%15===0)await new Promise(r=>setTimeout(r,4));
   }
   for(const k of ['KeyW','KeyS','ShiftLeft'])B.key(k,false);B.releaseFlightTouch?.();
   return {ready:G.mode==='fly'&&P.alive&&G.veh.pos.distanceTo(target)<=200,first,remaining:G.veh.pos.distanceTo(target),elapsed,zone:G.zone,mode:G.mode,used:B.used,blocked:B.blocked};
  },name);
  console.log('ARCHIVE ORDINARY PLOTTED FLIGHT',tag,name,JSON.stringify(route));assert.ok(route.ready,'ordinary plotted flight '+JSON.stringify(route));return text;
 };
 const approach=async(id,prompt)=>p.evaluate(async([id,prompt])=>{
  const {G,P}=VB,re=new RegExp(prompt),site=O.orbitFor(G.zone).chart().places.find(x=>x.id===id),v=G.veh;
  const target=site.p.clone();let t=0;
  while(G.mode==='fly'&&P.alive&&t<50){
   const d=v.pos.distanceTo(target),speed=v.vel.length();if(d<90&&speed<=48&&re.test(B.prompt()))break;
   B.flyTo(target,Math.min(.45,Math.max(0,(d-25)/520)));B.sim(.08);t+=.08;
   if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,3));
  }
  for(const k of ['KeyW','KeyS','ShiftLeft'])B.key(k,false);
  return {d:v.pos.distanceTo(target),speed:v.vel.length(),prompt:B.prompt(),ready:re.test(B.prompt()),alive:P.alive,used:B.used};
 },[id,prompt]);

 const origin=await p.evaluate(async()=>{const {orbitOrigin}=await import('/js/orbit-interiors.js');return orbitOrigin(VB.G.places.find(p=>p.id==='chart-assembly'&&p.zone==='elyndra-orbit'));});
 const state=()=>p.evaluate(async()=>{const {G}=VB,J=await import('/js/journal.js');return{zone:G.zone,last:G.last,credits:G.credits,cloud:opState('cloud-reading'),reef:opState('reef-lens'),filed:J.unlocked('chart-assembly-comparison')};});
 const initial=await state();assert.equal(initial.zone,'elyndra-orbit');assert.equal(initial.cloud,0);assert.equal(initial.reef,0);assert.equal(initial.filed,false);
 const go=async points=>{for(const [x,z] of points){const r=await p.evaluate(async([o,x,z])=>{const target=new VB.P.pos.constructor(o[0]+x,o[1],o[2]+z),q=await PILOT,ok=await q.walk(()=>target,()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<1.6,95);for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])B.key(k,false);return{ok,relative:[VB.P.pos.x-o[0],VB.P.pos.y-o[1],VB.P.pos.z-o[2]],used:B.used};},[origin,x,z]);assert.ok(r.ok,'ordinary archive interior walk '+JSON.stringify({target:[x,z],...r}));}};
 const enterRoom=()=>go([[0,-26],[0,-80],[0,-101],[8,-100]]);
 const leaveRoom=()=>go([[0,-101],[0,-80],[0,-26]]);
 const board=async(n,filed,label)=>{
  await p.sim(.7);await wait(250);await p.sim(.3);
  const result=await p.evaluate(async o=>{const {liveDisplayStats}=await import('/js/live-displays.js'),{cam,renderer,draw}=VB;cam.position.set(o[0]+10.5,o[1]+2.8,o[2]-99.5);cam.lookAt(o[0]+20.39,o[1]+3.4,o[2]-94);cam.updateMatrixWorld();draw();const s=liveDisplayStats(),m=renderer.info;return {page:s.pages.find(q=>q?.title==='PUBLIC SURVEY ARCHIVE'),showing:s.showing,draws:m.render.calls,ktris:Math.round(m.render.triangles/1000),geometries:m.memory.geometries,textures:m.memory.textures,heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null};},origin);
  assert.ok(result.showing.includes('elyndra:chart-assembly-archive'),'actual board holder');assert.equal(result.page?.sub,filed?'FILED · 2/2':`${n}/2 RECEIVED`);
  assert.deepEqual(result.page.rows,[['Cloud Reading',n>=1?'Received':'Pending',n>=1?'good':'dim'],['Reef Lens',n===2?'Received':'Pending',n===2?'good':'dim'],['Comparison',filed?'Filed':n===2?'Ready to file':'Await observations',filed?'good':n===2?'accent':'dim']]);
  assert.ok(!/calibration|coordinates/i.test(JSON.stringify(result.page)));
  const caps=phone?{draws:210,ktris:1460,geometries:550,textures:85,heapMiB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMiB:245};
  console.log('ARCHIVE BOARD',tag,label,JSON.stringify(result));assert.ok(Object.keys(caps).every(k=>result[k]!=null&&result[k]<=caps[k]),'unchanged orbit room ceilings');
  await p.shot('chart-archive-'+tag+'-'+label);
 };
 const depart=async()=>{await leaveRoom();const w=await walk('Board the Kestrel');assert.ok(w.ok,'ordinary board ship '+JSON.stringify(w));await act();await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='fly';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.4);assert.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh?.owned&&VB.P.alive));};
 const returnDock=async()=>{await skip('Chart Assembly');const d=await p.evaluate(async()=>{const {G,P}=VB,pl=G.places.find(q=>q.id==='chart-assembly'&&q.zone===G.zone),v=G.veh;let t=0;while(G.mode==='fly'&&P.alive&&t<45&&!/Dock at Chart Assembly/.test(B.prompt())){B.flyTo(pl.mouth,.2);B.sim(.08);t+=.08;if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,5));}return{ready:/Dock at Chart Assembly/.test(B.prompt()),prompt:B.prompt(),distance:v.pos.distanceTo(pl.mouth)};});assert.ok(d.ready,'ordinary dock prompt '+JSON.stringify(d));await act();await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='foot';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.3);await p.settleScene();assert.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.recoveryPlace()?.id==='chart-assembly'&&VB.P.alive));};
 await enterRoom();await board(0,false,'pending');
 await depart();await skip('Cloud Reading');let a=await approach('cloud-reading','Read the Cloud Reading');assert.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive,JSON.stringify(a));await act();assert.equal((await state()).cloud,4);
 await returnDock();await enterRoom();await board(1,false,'partial');
 await depart();await skip('Reef Lens');a=await approach('reef-lens','Read the Reef Lens');assert.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive,JSON.stringify(a));await act();assert.equal((await state()).reef,4);
 await returnDock();await enterRoom();await board(2,false,'ready');await leaveRoom();
 const read=await walk('Read Chart Assembly public archive');assert.ok(read.ok,'actual archive desk '+JSON.stringify(read));await act();
 const next=async()=>{for(let i=0;i<12;i++){if(await p.locator('.talk .next:visible').count())await tap('.talk .next:visible');else return;}};
 await next();const filing=p.locator('.talk .opt:has-text("File the independent comparison")');assert.equal(await filing.count(),1);await tap('.talk .opt:has-text("File the independent comparison")');await next();
 const done=await state();assert.equal(done.filed,true);assert.equal(done.cloud,4);assert.equal(done.reef,4);assert.equal(done.credits,initial.credits);assert.equal(await filing.count(),0,'no repeat filing');await tap('.talk .opt:has-text("Leave")');await p.sim(.2);
 await enterRoom();await board(2,true,'filed');
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await tap('button:text-is("Continue")');await wait(900);await p.sim(.5);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.G.crossing,null,{polling:50,timeout:20000});await p.settleScene();
 await p.evaluate(async()=>{window.L=await import('/js/orbital-ledger.js');window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);});
 const restored=await state();assert.deepEqual(restored,done);console.log('ARCHIVE CONTINUE',tag,JSON.stringify(restored));
 assert.equal(p.errs.length,0);
},{w:phone?844:960,h:phone?390:540,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exit(1)});
