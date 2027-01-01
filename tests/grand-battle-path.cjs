// Opt-in ordinary-input extension of the original full Waterline route.
// The only staged data is the existing post-water-account campaign checkpoint
// and previously paid Sentinel ownership. No operation outcome or positions are
// written by this driver: the production marker/helm/ship controls do the work.
const assert=require('node:assert/strict');
const pick=async(p,use,name,speaker)=>{
  const scope=speaker?p.getByRole('dialog',{name:speaker}):p;
  const choice=scope.getByRole('button',{name});
  for(let i=0;i<12&&!(await choice.count()&&await choice.first().isVisible());i++){
    const next=scope.getByRole('button',{name:'Next',exact:true});
    if(await next.count()&&await next.first().isVisible())await use(next.first());
    await p.waitForTimeout(180);
  }
  await use(choice.first());await p.waitForTimeout(220);await p.sim(.25);
};
const chart=async(p,{phone,use},name)=>{
  if(phone)await p.locator('.tb[data-act=map]').tap();else await p.keyboard.press('KeyM');
  await p.sim(.25);await p.waitForTimeout(240);
  const row=p.locator('.places li').filter({has:p.getByText(name,{exact:true})});
  await row.waitFor({state:'visible',timeout:15000});
  const jump=row.getByRole('button',{name:/skip drive/i});
  if(name==='Dry Measure'&&!(await jump.count())){
    // Kharuun arrival is near Dry Measure: the ordinary map intentionally
    // offers local Skip only beyond 2600 m. Fly the real nearby approach.
    const range=await p.evaluate(()=>{const pl=VB.G.api.place('dry-measure');return VB.P.pos.distanceTo(pl.pos);});
    assert.ok(range<=2600,'nearby chart destination only: '+range);
    await use(p.getByRole('button',{name:'Close',exact:true}));await p.sim(.25);
    const approach=await p.evaluate(async()=>{const {G,P}=VB,pl=G.api.place('dry-measure'),v=G.veh;let t=0;
      while(t<45&&G.mode==='fly'&&P.alive&&!/Dock at Dry Measure/.test(B.prompt())){B.flyTo(pl.mouth,.2);B.sim(.08);t+=.08;if(Math.round(t/.08)%10===0)await new Promise(r=>setTimeout(r,0));}
      B.key('KeyW',false);B.key('KeyS',false);return {range:v.pos.distanceTo(pl.mouth),prompt:B.prompt(),alive:P.alive};});
    assert.ok(approach.alive&&/Dock at Dry Measure/.test(approach.prompt),JSON.stringify(approach));
    console.log('PASS nearby Dry Measure ordinary flight approach',JSON.stringify({chartRange:range,...approach}));return;
  }
  await use(jump);
  await p.waitForTimeout(400);
  await p.evaluate(async()=>{for(let i=0;i<900&&(VB.G.skip||i<30);i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});
  await p.sim(.25);
};
const boardActual=async p=>{
  const board=await p.evaluate(async()=>{const pilot=await PILOT,attempts=[];for(let i=0;i<3&&VB.G.mode==='foot';i++){await pilot.board();await pilot.tick(.3);attempts.push({mode:VB.G.mode,prompt:B.prompt(),pos:VB.P.pos.toArray()});}return {mode:VB.G.mode,attempts};});
  assert.ok(board.mode==='fly'||board.mode==='auto',JSON.stringify(board));await p.sim(8);
};
exports.enlistAndDock=async(p,{phone,use,act,walk,measure,getState,independent=false})=>{
  const commander=await p.evaluate(()=>VB.G.handles.find(h=>h.label==='Talk to Warden Hadda Roun')?.pos.toArray());
  assert.ok(commander,'Hadda live commander prompt');await walk(commander,'Talk to Warden Hadda Roun');
  await act();await pick(p,use,/Ask about the water convoy/,/Warden Hadda Roun/);
  await pick(p,use,independent?/Accept as an independent pilot/:/Accept as flagship commander/,/Warden Hadda Roun/);
  const signed=await getState();
  assert.equal(signed.dispatch.pathway,independent?'pilot':'flagship');
  if(!independent)assert.equal(signed.dispatch.objectives['blockade-line'],'dominion');
  assert.equal(signed.dispatch.objectives.picket,'dominion');
  console.log('PASS Hadda ordinary '+(independent?'independent pilot':'commander')+' enrollment');
  await boardActual(p);assert.equal((await getState()).mode,'fly');
  const climbed=await p.evaluate(async()=>{
    const {G,P}=VB,craft=G.veh,V=P.pos.constructor;let t=0;
    while(t<90&&G.zone==='kharuun'&&G.veh&&P.alive){
      if(G.crossing)B.sim(.1);else {B.key('Space',true);B.flyTo(new V(craft.pos.x,craft.pos.y+600,craft.pos.z-600),.9);B.sim(.1);}
      t+=.1;await new Promise(r=>setTimeout(r,0));
    }
    for(const k of ['Space','KeyW','KeyS'])B.key(k,false);
    return {zone:G.zone,mode:G.mode,same:G.veh===craft,alive:P.alive,t};
  });
  assert.ok(climbed.zone==='kharuun-orbit'&&climbed.mode==='fly'&&climbed.same&&climbed.alive,JSON.stringify(climbed));
  await p.settleScene();await measure('Hadda orbital departure');
  await chart(p,{phone,use},independent?'Dry Measure':'Sentinel • your ship');
  assert.match(await p.evaluate(()=>B.prompt()),independent?/Dock at Dry Measure/:/Dock at Sentinel/);
  await act();await p.sim(7);
  assert.equal((await getState()).mode,'foot');
  assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),independent?'dry-measure':'owned-capital-berth');
  if(independent){
    await measure('Dry Measure recovery dock');
    await boardActual(p);assert.equal((await getState()).mode,'fly');
  }
  console.log('PASS Hadda pilot physically reached '+(independent?'Dry Measure and departed':'the same owned flagship'));
};
exports.breakBlockade=async(p,{phone,use,act,walk,measure,getState,berth})=>{
  const status=()=>p.evaluate(()=>{
    const f=VB.G.armada,op=VB.G.flags.militaryOperations['kharuun:waterline'],foe=f.mark;
    return {action:f.action?.id,phase:f.action?.phase,result:f.action?.result,line:op.objectives['blockade-line'],picket:op.objectives.picket,ended:op.ended,flag:f.flag?.alive,byOwn:foe?.by===f.flag,wounded:foe?.faces.some(h=>h<foe.faceMax),target:foe?.name,primary:f.report().primary,side:f.report().side,hulls:f.battle.vessels.length};
  });
  await act();
  assert.equal((await status()).action,'waterline-break-the-line');
  await walk(berth.helm,'Take the helm');await act();
  assert.ok(await p.locator('.helm-panel').isVisible());
  const helm=p.locator('.helm-panel'),panel=p.locator('.fleet-panel');
  if(phone)await use(helm.getByRole('button',{name:'Navigation'}));else await p.keyboard.press('KeyM');
  await p.sim(.25);await pick(p,use,/Set course: Waterline: Break the blockade/);
  let v=await status();
  for(let i=0;i<32&&!v.primary?.range;i++){await p.sim(2,1/20);v=await status();}
  assert.equal(v.target,'Impound Writ',JSON.stringify(v));
  await use(helm.getByRole('button',{name:/All stop/i}));await p.sim(.3);
  const [stick,cdp]=phone?await Promise.all([p.locator('#tl-stick').boundingBox(),p.context().newCDPSession(p)]):[];
  let steering=false;
  const steer=async active=>{
    if(steering===active)return; // Only release a stick we actually engaged.
    if(!phone){await (active?p.keyboard.down('KeyD'):p.keyboard.up('KeyD'));steering=active;return;}
    const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    if(active){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});steering=true;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+48,y}]});}
    else {await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});steering=false;}
  };
  const bearing=s=>s.primary?.range&&s.primary.bearing&&s.primary.ready>=.99;
  try {
    // A moving hostile can evade a single legitimate volley. Require the
    // actual cooldown and actual damage, not an assumed guaranteed hit.
    for(let shot=0;shot<6&&!(v.byOwn&&v.wounded);shot++){
      if(!bearing(v)){await steer(true);for(let i=0;i<35&&!bearing(v);i++){await p.sim(.55,1/24);v=await status();}await steer(false);}
      assert.ok(bearing(v),JSON.stringify(v));
      if(phone)await use(panel.getByRole('button',{name:/Primary/}));else await p.keyboard.press('ControlLeft');
      await p.sim(.35);assert.ok((await status()).primary.ready<.99,'primary volley spends a cooldown');
      await p.sim(4);v=await status();
      console.log('MANUAL VOLLEY',shot+1,JSON.stringify(v));
    }
    assert.ok(v.byOwn&&v.wounded,JSON.stringify(v));assert.ok(v.hulls<=11);
    console.log('PASS linked capital blockade actual manual shot',JSON.stringify(v));
    await measure('flagship blockade combat');
  } finally {await steer(false);await cdp?.detach();}
  // Order the ordinary watch to finish the marked opponent. Player has
  // directly used the helm and mounted primary; the native fleet AI keeps
  // the real battle under the same operation, not a fixture outcome toggle.
  await use(panel.getByRole('button',{name:/Fleet/}));await p.waitForTimeout(230);
  await pick(p,use,/Flagship, while nobody steers/);await pick(p,use,/Attack the marked target/);
  await use(helm.getByRole('button',{name:'Leave the wheel'}));await p.sim(.3);
  v=await status();
  for(let i=0;i<100&&v.line!=='kindling'&&!v.ended&&v.flag;i++){
    await p.sim(2,1/24);v=await status();
    if(i%10===0)console.log('BLOCKADE',i*2,JSON.stringify(v));
  }
  assert.equal(v.line,'kindling',JSON.stringify(v));assert.equal(v.picket,'dominion','fighter objective remains uncompleted');
  assert.ok(v.flag&&!v.ended&&v.result==='won',JSON.stringify(v));
  assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),'owned-capital-berth','ordinary moving-helm release retains deck');
  console.log('PASS real flagship blockade victory and moving helm release');
  await measure('flagship blockade won');
  await walk(berth.dispatch,'Read the Waterline dispatch');await act();
  await pick(p,use,/Prioritize the picket leader/,/Hold the Waterline/);
  assert.equal((await getState()).dispatch.orders.orbit,'priority');
};

exports.reportAtHadda=async(p,{phone,use,act,walk,measure,getState})=>{
  const contact=await p.evaluate(()=>VB.G.handles.find(h=>h.label==='Talk to Warden Hadda Roun')?.pos.toArray());
  assert.ok(contact,'Hadda remains on her live route');
  const walked=await p.evaluate(async point=>{const at=new VB.P.pos.constructor(...point),pilot=await PILOT;return pilot.walk(()=>at,()=>/Talk to Warden Hadda Roun/.test(B.prompt()),180);},contact);
  assert.ok(walked,'returned on foot to Hadda from the Mast');
  await measure('independent ground report approach');
  await act();await pick(p,use,/Discuss Hold the Waterline/,/Warden Hadda Roun/);
  const before=await getState();
  await pick(p,use,/Put the ledger under local witness/,/Warden Hadda Roun/);
  const done=await getState();assert.equal(done.dispatch.settlement,'witnesses');
  assert.equal(done.dispatch.ended,true);assert.equal(done.credits,before.credits+720);
  await act();await pick(p,use,/Discuss Hold the Waterline/,/Warden Hadda Roun/);
  assert.equal((await getState()).credits,done.credits,'repeat report cannot pay twice');
  if(phone) assert.ok(await p.evaluate(()=>B.used.stick>0),'actual touch walking before reload');
  const stored=await p.evaluate(()=>{const n=JSON.parse(localStorage.getItem('veyra-burning-2-last'));const slots=[1,2,3].map(i=>JSON.parse(localStorage.getItem('veyra-burning-2-slot'+i)||'null'));return {active:n,slot:slots[n-1],other:slots.map((s,i)=>({slot:i+1,at:s?.at,used:!!s}))};});
  assert.equal(stored.active,1,JSON.stringify(stored.other));assert.equal(stored.slot.v,2);assert.equal(stored.slot.lastZone,'kharuun');
  assert.equal(stored.slot.flags.militaryOperations['kharuun:waterline'].pathway,'pilot');
  assert.equal(stored.slot.flags.militaryOperations['kharuun:waterline'].settlement,'witnesses');
  assert.equal(stored.slot.flags.militaryOperations['kharuun:waterline'].ended,true);assert.equal(stored.slot.credits,done.credits);
  const fs=require('node:fs'),path=require('node:path');fs.writeFileSync(path.join(__dirname,'shots','waterline-independent-receipt-'+(phone?'phone':'desktop')+'.json'),JSON.stringify(stored.slot,null,2));
  console.log('PASS independent pre-reload real persisted slot',JSON.stringify({active:stored.active,last:stored.slot.last,lastZone:stored.slot.lastZone,credits:stored.slot.credits,settlement:stored.slot.flags.militaryOperations['kharuun:waterline'].settlement,other:stored.other}));
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await use(p.getByRole('button',{name:'Continue',exact:true}));
  // Surface packages load asynchronously before beginPrepared restores the
  // save. Read only after actual foot entry, like the original Hadda test.
  await p.waitForFunction(()=>VB.G.zone==='kharuun'&&VB.G.mode==='foot',null,{polling:150,timeout:30000});await p.settleScene();
  const restored=await getState();assert.ok(restored.dispatch,JSON.stringify({restored,flags:await p.evaluate(()=>Object.keys(VB.G.flags))}));assert.equal(restored.dispatch.pathway,'pilot');assert.equal(restored.dispatch.settlement,'witnesses');
  assert.equal(restored.dispatch.ended,true);assert.equal(restored.credits,done.credits);
  console.log('PASS full independent Hadda→Dry Measure→orbital/atmosphere/ground→Hadda receipt/Continue');
};

// Read-only diagnostic for chart/return failures. Avoid conflating access,
// stale navigation and genuine physical/collision faults.
exports.dockSnapshot=p=>p.evaluate(async()=>{
  const {deck}=await import('/js/capital-frame.js');
  const {chartFacility,dockDecision}=await import('/js/orbit-facilities.js');
  const G=VB.G, v=G.veh, pl=G.places.find(q=>q.id==='owned-capital-berth');
  if(!pl?.cap||!v)return {zone:G.zone,mode:G.mode,berth:pl?.id,craft:v?.type};
  const cap=pl.cap,chart=chartFacility(pl.id,cap,pl),mouth=deck.toWorld(pl.mouth.clone());
  return {zone:G.zone,mode:G.mode,pos:v.pos.toArray(),vel:v.vel.toArray(),
    base:cap.pos.toArray(),at:cap.at?.toArray(),quaternion:cap.group.quaternion.toArray(),
    mouth:mouth.toArray(),range:mouth.distanceTo(v.pos),chartArrival:chart.arrival?.toArray(),
    skip:G.skip&&{t:G.skip.t,dst:G.skip.dst.toArray(),face:G.skip.face.toArray()},
    mooring:G.flags.capitalFleet?.mooring,helm:G.flags.capitalCommand?.helm,
    prompt:B.prompt(),access:dockDecision(pl,G),toast:[...document.querySelectorAll('.toast')].map(q=>q.textContent)};
});
