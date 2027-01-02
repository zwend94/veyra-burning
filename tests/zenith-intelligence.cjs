// Explicit city/space relocation fixtures, ordinary named interaction, walking,
// deck lifts, evidence input, checkpoints and completion in the real runner.
const assert=require('node:assert/strict'),path=require('node:path'),phone=process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
 await p.emulateMedia({reducedMotion:'reduce'});
 const install=async()=>{await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.evaluate(async()=>{window.Z=await import('/js/zenith.js');window.I=await import('/js/zenith-intelligence.js');});};
 await install();
 const pause=()=>p.waitForTimeout(250);
 const click=async l=>{await(phone?l.tap():l.click());await pause();await p.sim(.25);};
 const option=async text=>{const next=p.locator('.talk .next');if(await next.isVisible())await click(next);await click(p.locator('.talk .opt').filter({hasText:text}).first());};
 const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await pause();};
 const prompt=()=>p.evaluate(()=>document.querySelector('.msgs .prompt')?.textContent||'');
 const stepTo=async(point,re,seconds=.8,fixedHeading=false)=>{
  const before=await p.evaluate(([at,fixed])=>{if(!fixed)B.face(at[0],at[1]+1,at[2],.6);return VB.P.pos.toArray();},[point,fixedHeading]);
  const move=async duration=>{
   if(phone){const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2,cdp=await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-48}]});
    try{await p.sim(duration);}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
   }else{await p.keyboard.down('KeyW');try{await p.sim(duration);}finally{await p.keyboard.up('KeyW');}}
  };
  await move(seconds);await p.sim(.1);
  for(let i=0;re&&!re.test(await prompt())&&i<4;i++){
   const d=await p.evaluate(at=>{B.face(at[0],at[1]+1,at[2],.6);return Math.hypot(VB.P.pos.x-at[0],VB.P.pos.z-at[2]);},point);
   if(d<.8)break;
   await move(.3);await p.sim(.1);
  }
  const moved=await p.evaluate(a=>Math.hypot(VB.P.pos.x-a[0],VB.P.pos.z-a[2]),before);
  assert.ok(moved>.25,'ordinary actual input moved player');
  if(re){console.log('physical prompt',JSON.stringify({phone,expected:re.source,text:await prompt(),moved,pos:await p.evaluate(()=>VB.P.pos.toArray()),point}));assert.match(await prompt(),re);}
 };
 const walk=async(point,re)=>{
  if(!phone)return p.evaluate(async ([at,re])=>{const q=await PILOT,v=VB.P.pos.clone().fromArray(at);const ok=await q.walk(()=>v,()=>Math.hypot(VB.P.pos.x-v.x,VB.P.pos.z-v.z)<(re?2.8:1.8)&&(!re||new RegExp(re).test(B.prompt())),150);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;},[point,re||'']);
  // Ordinary directional joystick input (no key fallback on touch). Existing
  // authored aisle points are waypoints, not player relocation.
  const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2,cdp=await p.context().newCDPSession(p);
  try{
   let still=0,best=Infinity;
   for(let i=0;i<65;i++){
    const q=await p.evaluate(at=>{const P=VB.P,dx=at[0]-P.pos.x,dz=at[2]-P.pos.z,d=Math.hypot(dx,dz),c=Math.cos(P.camYaw),s=Math.sin(P.camYaw);return{d,x:(c*dx-s*dz)/(d||1),y:(-s*dx-c*dz)/(d||1),point:P.pos.toArray()};},point);
    if(q.d<(re?2.6:1.6)&&(!re||new RegExp(re).test(await prompt())))return true;
    if(q.d<best-.1){best=q.d;still=0;}else if(++still>8){console.log('touch walk stalled',JSON.stringify({point,q,re}));return false;}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+q.x*48,y:y-q.y*48}]});
    try{await p.sim(Math.max(.13,Math.min(.65,(q.d-1)/5)));}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await p.sim(.1);
   }
   return false;
  }finally{await cdp.detach();}
 };
 const stageMoth=async()=>{await p.evaluate(async()=>{await VB.spawnAt('sump','city');const q=VB.G.npcs.moth.pos,yaw=VB.G.npcs.moth.yaw||0;VB.G.api.placeAtPoint(q.x+Math.sin(yaw)*3.8,q.y+.1,q.z+Math.cos(yaw)*3.8);});await p.settleScene();await p.sim(.2);
  const pt=await p.evaluate(()=>VB.G.npcs.moth.pos.toArray());await stepTo(pt,/Talk to moth/i,.55);await act();};
 const atPoint=id=>p.evaluate(id=>Z.zenithPoint(id).toArray(),id);
 const local=id=>p.evaluate(id=>I.clearancePoint(id).toArray(),id);
 const objective=()=>p.evaluate(()=>VB.missions.jobObjective()?.text||'');
 const snapshot=()=>p.evaluate(()=>({credits:VB.G.credits,story:VB.G.story,receipt:VB.G.flags.granted?.roadZenithClearance,job:VB.missions.jobState(),standing:VB.G.rpg?.standing?.kindling}));
 const reload=async()=>{await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const cont=p.getByRole('button',{name:'Continue',exact:true});await cont.waitFor({timeout:15000});await click(cont);await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});await p.sim(.3);await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50});await install();};
 await p.evaluate(async()=>{const G=VB.G,{awardStartingCredits}=await import('/js/starting-credits.js'),{earn}=await import('/js/commerce.js');G.story=1;awardStartingCredits(G,0,earn);G.story=2;G.joined=true;G.flags.orbit=1;VB.missions.start();});
 await stageMoth();await option('Ask about the Zenith clearance');await option('Investigate the clearance (240 cr)');
 assert.match(await objective(),/Meridian freight clearance/);let started=await snapshot();assert.equal(started.job.kind,'road_zenith_clearance');
 // Staged interplanetary travel only; exact real station access and retained job.
 await p.evaluate(async()=>{await VB.spawnAt('zenith','space');const q=Z.zenithPoint('hub-exchange-front'),{placePlayer}=await import('/js/player.js');placePlayer(q.x-4.2,q.y,q.z,Math.PI/2);});await p.settleScene();await p.sim(.2);
 await stepTo(await atPoint('hub-exchange-front'),/[Ee]xpress lift/,.8,true);
 const lift=async label=>{await act();const d=p.getByRole('dialog',{name:'Zenith Express Lift'});await d.waitFor();const next=d.getByRole('button',{name:'Next',exact:true});if(await next.isVisible())await click(next);await click(d.getByText(label,{exact:true}));await p.sim(.3);};
 await lift('The Meridian');
 assert.ok(await p.evaluate(()=>Math.abs(VB.P.pos.y-Z.zenithPoint('hub-meridian-front').y-1.1)<.8),'actual lift reaches Meridian');
 assert.ok(await walk(await atPoint('hub-records-approach')),'ordinary Meridian aisle reaches record desk');
 const rec=await local('records');assert.ok(await walk(rec,/Read the Meridian freight clearance/),'actual record prompt reachable');await act();
 assert.match(await p.locator('.talk').textContent(),/Z-17/);await p.shot('zenith-intelligence-'+(phone?'phone':'desktop')+'-meridian-record');await option('Copy clearance Z-17');
 assert.match(await objective(),/Grand Concourse navigation register/);const partial=await snapshot();assert.equal(partial.job.i,1);
 await reload();assert.equal((await snapshot()).job.i,1);assert.match(await objective(),/Grand Concourse navigation register/);
 // Continue preserves job checkpoint; public station save can resume at hangar.
 await p.evaluate(async()=>{const pos=Z.zenithPoint('hub-meridian-front'),{placePlayer}=await import('/js/player.js');if(VB.G.api.dockedAt()!=='zenith')throw Error('Continue did not retain station');placePlayer(pos.x-4.2,pos.y,pos.z,Math.PI/2);});await p.sim(.3);
 await stepTo(await atPoint('hub-meridian-front'),/[Ee]xpress lift/,.8,true);await lift('The Grand Concourse');
 assert.ok(await p.evaluate(()=>Math.abs(VB.P.pos.y-Z.zenithPoint('hub-grand-front').y-1.1)<.8),'actual lift reaches Grand floor');
 assert.ok(await walk(await atPoint('hub-observatory-approach')),'ordinary Grand aisle reaches observatory');
 assert.ok(await walk(await local('observatory'),/Compare the Grand navigation register/));await act();await p.shot('zenith-intelligence-'+(phone?'phone':'desktop')+'-grand-record');await option('Z-71: recipient signed');
 assert.match(await objective(),/Grand Concourse/);await act();await option('Z-17: authorised, departure denied');assert.match(await objective(),/back to Moth/);
 const prior=await snapshot(),expectedPayout=await p.evaluate(async()=>{const j=VB.missions.jobState(),F=await import('/js/factions.js');return j.reward+(j.free?F.jobBonus(j.reward):0)+(VB.G.flags.tip?Math.round(j.reward*.05):0);});await stageMoth();await option('Z-17 never departed.');await option('Keep the record intact.');await p.sim(.5);
 const paid=await snapshot();assert.equal(paid.story,prior.story);assert.equal(paid.receipt,1);assert.equal(paid.job,null);assert.equal(paid.credits,prior.credits+expectedPayout,'exact ordinary job quote plus existing eligibility/tip, no duplicate payout');
 await reload();assert.deepEqual(await snapshot(),paid);await stageMoth();const opts=await p.locator('.talk .opt').allTextContents();assert.ok(!opts.some(s=>s.includes('Ask about the Zenith clearance'))&&opts.some(s=>s.includes('What happened to the Zenith copy')));
 await option('What happened to the Zenith copy?');await option('Understood.');assert.deepEqual(await snapshot(),paid);
 console.log('zenith intelligence actual PASS',JSON.stringify({phone,started,partial,paid,travel:'city/space staged; real local input, lift, evidence, Continue and completion'}));
},{w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone});
