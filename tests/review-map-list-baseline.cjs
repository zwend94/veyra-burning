// Initial registered Elyndra dock checkpoint only; all further chart choices,
// walking, boarding, skip-drive, final piloted approaches, survey, docking,
// turn-in, archive and Continue use normal gameplay input. No combat route.
const path=require('node:path'),phone=process.argv.includes('phone'),tag=phone?'phone':'desktop';
require('./lib.cjs').run(async p=>{
 const wait=ms=>p.waitForTimeout(ms), tap=async sel=>{await (phone?p.tap(sel):p.click(sel));await wait(170);};
 await p.evaluate(async()=>{
  VB.G.story=99;VB.G.flags.flown=1;VB.spawnAt('open-water-station','elyndra-orbit');
  window.O=await import('/js/universe.js');window.L=await import('/js/orbital-ledger.js');window.R=await import('/js/rpg.js');
  window.opState=id=>L.operationStage(VB.G.flags,'elyndra-orbit',id);
 });
 if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
 await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.sim(.5);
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
 const start=await p.evaluate(()=>({credits:VB.G.credits,xp:R.rpgState().xp}));
 await map();
 const unknown=await pick('Cloud Reading');
 p.ok(/Unrecorded prospect/.test(unknown)&&!/out of calibration/.test(unknown)&&/90 m.*48 m\/s/.test(unknown),'chart hints at undiscovered reading without revealing lore '+unknown);await p.shot(tag+'-orbit-unrecorded');
 await closeMap();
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
 let step=await walk('Read Open Water Observatory dispatch');p.ok(step.ok,'ordinary corridor walk to existing dispatch '+JSON.stringify(step));if(!step.ok)throw Error('dispatch inaccessible');
 await act();p.ok(await p.evaluate(()=>opState('ocean-drift')===1),'normal station contact accepts the existing peaceful dispatch');
 step=await walk('Board the Kestrel');p.ok(step.ok,'ordinary walk to parked ship '+JSON.stringify(step));if(!step.ok)throw Error('boarding inaccessible');await act();
 await p.evaluate(async()=>{for(let i=0;i<400&&VB.G.mode!=='fly';i++){B.sim(.08);if(i%20===0)await new Promise(r=>setTimeout(r,5));}});await p.sim(.4);
 p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh?.owned&&VB.G.zone==='elyndra-orbit'),'normal ship boarding and automated dock departure');
 const skip=async name=>{
  await map();const text=await pick(name);await tap('.map .pick button:text-is("Skip drive")');
  const r=await p.evaluate(async()=>{
   let t=0,started=!!VB.G.skip;while(VB.G.skip&&t<12){B.sim(.08);t+=.08;if(Math.round(t/.08)%8===0)await new Promise(r=>setTimeout(r,8));}
   for(let i=0;i<17;i++)B.sim(.08);
   return {started,finished:!VB.G.skip,zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive};
  });
  p.ok(r.started&&r.finished&&r.alive&&r.mode==='fly'&&r.zone==='elyndra-orbit','normal chart skip to '+name+' '+JSON.stringify(r));if(!r.started||!r.finished)throw Error('skip failed '+name);return text;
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
 const beforeCloud=await skip('Cloud Reading');p.ok(/Unrecorded prospect/.test(beforeCloud),'uncollected site remains a real skip destination');
 let a=await approach('cloud-reading','Read the Cloud Reading');p.ok(a.ready&&a.d<90&&a.speed<=48&&a.alive,'actual slow flight to observation '+JSON.stringify(a));if(!a.ready)throw Error('survey approach');await act();
 p.ok(await p.evaluate(()=>opState('cloud-reading')===4&&R.rpgState().xp>=0),'actual interaction records discovery');
 await map();const found=await pick('Cloud Reading');p.ok(/Survey recorded/.test(found),'ordinary earned Cloud selection '+found);
 const layout=()=>p.evaluate(()=>{
  const panel=document.querySelector('.map .panel-list'),list=panel.querySelector('.places'),card=panel.querySelector('.pick'),clear=[...card.querySelectorAll('button')].find(b=>b.textContent.trim()==='Clear');
  const rect=el=>{const r=el?.getBoundingClientRect();return r&&{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
  const pr=rect(panel),cr=rect(card),br=rect(clear),lr=rect(list),clip={left:Math.max(0,pr.left,cr.left),right:Math.min(innerWidth,pr.right,cr.right),top:Math.max(0,pr.top,cr.top),bottom:Math.min(innerHeight,pr.bottom,cr.bottom)};
  const x=(br.left+br.right)/2,y=(br.top+br.bottom)/2,hit=clear.contains(document.elementFromPoint(x,y))&&x>=clip.left&&x<=clip.right&&y>=clip.top&&y<=clip.bottom;
  return {sheet:panel.dataset.sheet,listHeight:list.clientHeight,list:lr,card:cr,cardClip:clip,cardScroll:card.scrollTop,clear:br,clearHit:hit?{x,y}:null};
 });
 let state=await layout();console.log('BASELINE selected Cloud detail',JSON.stringify(state));await p.shot('baseline-map-selected-detail');
 if(state.sheet!=='open'){await p.locator('.map .grip').tap();await wait(250);state=await layout();console.log('BASELINE open grip',JSON.stringify(state));}
 if(!state.clearHit){
  const cdp=await p.context().newCDPSession(p);
  try{for(let i=0;i<5&&!state.clearHit;i++){
   const q=state.cardClip;if(q.bottom-q.top<25)break;
   const down=(state.clear.top+state.clear.bottom)/2>(q.top+q.bottom)/2,x=(q.left+q.right)/2,from=down?q.bottom-8:q.top+8,to=down?q.top+8:q.bottom-8;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
   for(let n=1;n<=6;n++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*n/6}]});await wait(35);}
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(250);state=await layout();
  }}finally{await cdp.detach();}
 }
 let method=null;
 if(state.clearHit){await p.touchscreen.tap(state.clearHit.x,state.clearHit.y);await wait(250);const cleared=await p.evaluate(()=>({height:document.querySelector('.map .places').clientHeight,hidden:document.querySelector('.map .pick').hidden}));console.log('BASELINE ordinary Clear',JSON.stringify(cleared));if(cleared.hidden&&cleared.height>0)method='clear';}
 if(!method){await closeMap();await map();const reopened=await p.evaluate(()=>({height:document.querySelector('.map .places').clientHeight,hidden:document.querySelector('.map .pick').hidden}));console.log('BASELINE ordinary close/reopen',JSON.stringify(reopened));if(reopened.height>0)method='reopen';}
 p.ok(!!method,'normal control can restore visible list after selected card '+method);
 if(!method)throw Error('no ordinary list workaround');
 const still=await pick('Reef Lens');p.ok(/Unrecorded prospect/.test(still)&&!/vulnerable habitat coordinates/.test(still),'ordinary Reef Lens selection after '+method+' '+still);await p.shot('baseline-map-list-workaround');
},{w:844,h:390,touch:true,tap:true}).catch(e=>{console.error(e);process.exit(1)});
