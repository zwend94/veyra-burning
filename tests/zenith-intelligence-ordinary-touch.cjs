// No runtime staging: import a specific hash-verified, naturally earned
// touch story2 slot through the shipped save import UI. All travel, ship
// boarding, skip, docking, lift, records and return are existing controls.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const fixture=process.env.VB_EARNED_SLOT;
if(!fixture)throw Error('Authenticated earned story2 slot unavailable');
const raw=fs.readFileSync(fixture),hash=crypto.createHash('sha256').update(raw).digest('hex');
assert.equal(hash,'b178dd68e3efeccd76d7a44471389e06d59e7544973b03c1b984544266739c25');
const save=JSON.parse(raw);
assert.equal(save.v,2);assert.equal(save.story,2);assert.equal(save.credits,10001550);assert.equal(save.joined,true);assert.ok(!save.job&&!save.flags?.granted?.roadZenithClearance);
console.log('AUTHENTIC EARNED SLOT',JSON.stringify({hash,story:save.story,last:save.last,zone:save.lastZone,ship:save.ship,credits:save.credits,orbit:save.flags?.orbit,joined:save.joined}));
const {open}=require('./lib.cjs');
(async()=>{
 const [browser,p]=await open({w:844,h:390,touch:true,tap:true});
 const touchEvidence=[];const wait=ms=>p.waitForTimeout(ms),press=async l=>{await l.waitFor({timeout:15000});await l.scrollIntoViewIfNeeded();await l.tap();await wait(250);await p.sim(.18);};
 const exact=n=>p.getByRole('button',{name:n,exact:true});
 const objective=()=>p.evaluate(()=>VB.missions.jobObjective()?.text||'');
 const snapshot=()=>p.evaluate(()=>({story:VB.G.story,step:VB.missions.step(),credits:VB.G.credits,joined:VB.G.joined,orbit:!!VB.G.flags.orbit,job:VB.missions.jobState(),receipt:VB.G.flags.granted?.roadZenithClearance,standing:VB.G.rpg?.standing?.kindling,zone:VB.G.zone,mode:VB.G.mode,last:VB.G.last,dock:VB.G.api.dockedAt(),place:VB.G.api.placeAt(VB.P.pos)?.id,pos:VB.P.pos.toArray(),alive:VB.P.alive,heat:VB.G.heat,ui:VB.ui.isOpen(),frozen:!!VB.G.frozen,ship:VB.G.ship,hull:VB.G.veh?.hull,prompt:window.B?.prompt()}));
 const audit=async label=>{const a=await p.evaluate(()=>({used:window.B?.used||{},blocked:window.B?.blocked||{},controls:window.MOTH_TOUCH||{}}));touchEvidence.push({label,...a});console.log('VISIBLE TOUCH CONTROLS '+label,JSON.stringify(a));return a;};
 const log=async label=>{const s=await snapshot(); console.log(label,JSON.stringify(s));assert.ok(s.alive,'player alive '+label);await audit(label);return s;};
 const install=async()=>{await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50});await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.evaluate(async()=>{window.Z=await import('/js/zenith.js');window.I=await import('/js/zenith-intelligence.js');window.U=await import('/js/universe.js');
 window.MOTH_TOUCH={};document.addEventListener('touchstart',e=>{const el=e.target.closest?.('#tl-stick,#tl-thr,#tl-look,.tb[data-act]');if(!el)return;const key=el.id||el.dataset.act,stats=MOTH_TOUCH[key]||(MOTH_TOUCH[key]={count:0,unreachable:0,samples:[]});for(const t of e.changedTouches||[]){const top=document.elementFromPoint(t.clientX,t.clientY),reachable=!!top&&el.contains(top);stats.count++;if(!reachable)stats.unreachable++;if(stats.samples.length<4)stats.samples.push({id:t.identifier,x:t.clientX,y:t.clientY,reachable});}},true);
 });};
 const boot=()=>p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
 const resume=async()=>{await boot();await exact('Continue').waitFor();await press(exact('Continue'));await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:15000});await p.settleScene();await install();await p.sim(.25);};
 const inputTap=async act=>{const el=p.locator('.tb[data-act="'+act+'"]');await el.waitFor({timeout:10000});assert.ok(await el.isVisible(),'visible touch control '+act);await el.tap();await p.sim(.2);await wait(250);};const action=()=>inputTap('act');
 const option=async text=>{for(let i=0;i<10;i++){const q=p.locator('.talk .opt').filter({hasText:text}).first();if(await q.isVisible()){await press(q);return;}const n=p.locator('.talk .next');if(await n.isVisible())await press(n);else await wait(200);}throw Error('missing actual option: '+text+' '+JSON.stringify(await snapshot()));};
 const walk=async(point,re='',max=85)=>{const r=await p.evaluate(async({point,re,max})=>{const q=await PILOT,v=VB.P.pos.clone().fromArray(point);const done=()=>Math.hypot(VB.P.pos.x-v.x,VB.P.pos.z-v.z)<(re?2.8:1.8)&&(!re||new RegExp(re,'i').test(B.prompt()));const ok=await q.walk(()=>v,done,max);q.free();return {ok,pos:VB.P.pos.toArray(),prompt:B.prompt(),alive:VB.P.alive,stalls:q.T.stalls?.slice(-3)};},{point,re,max});console.log('ordinary walk',JSON.stringify({point,re,r}));assert.ok(r.ok,JSON.stringify(r));await p.sim(.25);};
 const atPoint=id=>p.evaluate(id=>Z.zenithPoint(id).toArray(),id);
 const local=id=>p.evaluate(id=>I.clearancePoint(id).toArray(),id);
 const walkZ=async(id,re='')=>walk(await atPoint(id),re);
 const walkMoth=async()=>{await walk(await p.evaluate(()=>VB.G.npcs.moth.pos.toArray()),'Talk to moth');await action();};
 const taxi=async(name,id)=>{const before=await snapshot();if(before.place===id)return;assert.equal(before.zone,'city');assert.equal(before.mode,'foot');assert.ok(before.heat<1&&before.credits>=40);
   await inputTap('map');
   const item=p.locator('.places li').filter({hasText:name}).filter({has:p.getByRole('button',{name:/sky-taxi/i})});const button=item.getByRole('button',{name:/sky-taxi/i});await button.waitFor({timeout:10000});await button.tap();
   await p.waitForFunction(id=>VB.G.last===id&&VB.G.zone==='city'&&VB.G.mode==='foot',id,{polling:50,timeout:15000});await p.settleScene();const after=await log('actual taxi '+id);assert.equal(after.credits,before.credits-40);
 };
 const board=async()=>{const before=await snapshot();assert.equal(before.mode,'foot');const r=await p.evaluate(async()=>{const q=await PILOT;await q.board();return {mode:VB.G.mode,zone:VB.G.zone,ship:VB.G.veh?.type,alive:VB.P.alive,prompt:B.prompt(),pos:VB.P.pos.toArray(),stalls:q.T.stalls?.slice(-3)};});console.log('ordinary board',JSON.stringify(r));assert.ok(r.mode==='fly'||r.mode==='auto',JSON.stringify(r));await p.sim(3);let waited=0;while(waited<8&&await p.evaluate(()=>VB.G.mode==='auto'&&VB.P.alive)){await p.sim(.25);waited+=.25;}console.log('ordinary auto-departure incorporated modeled time',JSON.stringify({extraSeconds:waited,mode:await p.evaluate(()=>VB.G.mode)}));await p.waitForFunction(()=>VB.G.mode==='fly',null,{polling:100,timeout:15000});await log('owned ship boarded');};
 const flyZone=async zone=>{const r=await p.evaluate(async zone=>{const q=await PILOT,V=VB.P.pos.constructor,G=VB.G;const until=performance.now()+180000;let loops=0;
   while(G.zone!==zone&&VB.P.alive&&performance.now()<until&&loops++<1400){if(G.frozen||G.crossing||G.skip||G.mode==='auto'){q.free();await q.tick(.1);continue;}if(G.mode!=='fly'||VB.ui.isOpen())break;const v=G.veh;let aim;if(zone==='space'){const f=new V(0,0,-1).applyQuaternion(v.q);aim=v.pos.clone().add(new V(f.x*300,900,f.z*300));}else{const target=U.surfaceFor('city');if(!target)break;aim=target.center.clone?target.center.clone():new V(...target.center);}
     B.flyTo(aim,1);B.key('ShiftLeft',true);await q.tick(.1);
   }q.free();return{zone:G.zone,mode:G.mode,loops,alive:VB.P.alive,ui:VB.ui.isOpen(),pos:VB.P.pos.toArray(),hull:G.veh?.hull,heat:G.heat};},zone);console.log('ordinary flight zone',JSON.stringify(r));assert.equal(r.zone,zone,JSON.stringify(r));assert.equal(r.mode,'fly');assert.ok(r.alive);await p.settleScene();};
 const skip=async name=>{assert.ok(['The Zenith Exchange','Veyra'].includes(name));await p.evaluate(async()=>{const q=await PILOT;q.free();B.releaseFlightTouch();});await inputTap('map');const target=p.locator('.places li').filter({has:p.locator('b',{hasText:new RegExp('^'+name+'$','i')})});const button=target.getByRole('button',{name:/skip/i});await target.waitFor({timeout:10000});if(await button.isVisible()){await press(button);const q=await p.evaluate(()=>({hit:true,skip:!!VB.G.skip,mode:VB.G.mode,zone:VB.G.zone,ui:VB.ui.isOpen()}));console.log('actual touch chart travel',JSON.stringify({name,q}));assert.ok(q.skip,'actual selected chart initiates skip');await p.sim(5.6);await p.waitForFunction(()=>!VB.G.skip&&!VB.G.crossing,null,{polling:100,timeout:15000});await p.settleScene();}else{const back=p.getByRole('button',{name:/^(back|close)$/i}).first();await press(back);assert.ok(await p.evaluate(()=>!VB.ui.isOpen()),'map closed without selection');}await audit('touch-chart-'+name);};
 const dockZenith=async()=>{const r=await p.evaluate(async()=>{const q=await PILOT,G=VB.G,V=VB.P.pos.constructor,pl=G.api.place('zenith'),until=performance.now()+150000;let n=0,used=false;
   while(VB.P.alive&&performance.now()<until&&n++<1100){if(G.mode==='foot'&&G.api.dockedAt()==='zenith')break;if(G.frozen||G.crossing||G.mode==='auto'||G.skip){q.free();await q.tick(.1);continue;}if(G.mode!=='fly'||VB.ui.isOpen())break;
     if(/Dock at (The )?Zenith Exchange/i.test(B.prompt())){q.free();await q.press('KeyE');used=true;await q.tick(.6);continue;}
     const v=G.veh,at=pl.mouth.clone().add(new V(0,20,320)),d=v.pos.distanceTo(at);B.flyTo(at,d>1800?.95:d>600?.55:.25);B.key('ShiftLeft',d>1800);await q.tick(.1);
   }q.free();return{mode:G.mode,zone:G.zone,dock:G.api.dockedAt(),used,n,alive:VB.P.alive,ui:VB.ui.isOpen(),pos:VB.P.pos.toArray(),prompt:B.prompt(),hull:G.veh?.hull};});console.log('ordinary Zenith docking',JSON.stringify(r));assert.ok(r.used&&r.alive&&r.mode==='foot'&&r.dock==='zenith',JSON.stringify(r));await p.settleScene();};
 const lift=async label=>{await action();const d=p.getByRole('dialog',{name:'Zenith Express Lift'});await d.waitFor();const next=d.getByRole('button',{name:'Next',exact:true});if(await next.isVisible())await press(next);await press(d.getByText(label,{exact:true}));await p.sim(.3);};
 const fromSavedStation=async()=>{const deck=await p.evaluate(async()=>{const H=await import('/js/zenith-hub.js'),y=VB.P.pos.y-1.1;return [...H.HUB_DISTRICTS].sort((a,b)=>Math.abs(Z.zenithPoint('hub-'+a.id+'-front').y-y)-Math.abs(Z.zenithPoint('hub-'+b.id+'-front').y-y))[0].id;});
   if(deck==='exchange')await walkZ('marketGate');await walkZ('hub-'+deck+'-front','[Ee]xpress lift');return deck;};
 const landSump=async()=>{const r=await p.evaluate(async()=>{const q=await PILOT,V=VB.P.pos.constructor,G=VB.G,pl=G.api.place('sump'),m=G.npcs.moth.pos,pad=[...pl.pads].sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0],at=new V(pad.x,pad.y,pad.z),until=performance.now()+180000;let n=0;
  while(VB.P.alive&&performance.now()<until&&n++<1500){if(G.mode==='foot')break;if(G.frozen||G.crossing||G.mode==='auto'){q.free();await q.tick(.1);continue;}if(G.mode!=='fly'||VB.ui.isOpen())break;await q.land(at);}q.free();return{alive:VB.P.alive,mode:G.mode,zone:G.zone,last:G.last,place:G.api.placeAt(VB.P.pos)?.id,pos:VB.P.pos.toArray(),target:at.toArray(),prompt:B.prompt(),n,ui:VB.ui.isOpen(),hull:G.veh?.hull};});console.log('ordinary Sump landing',JSON.stringify(r));assert.ok(r.alive&&r.mode==='foot'&&r.zone==='city'&&r.place==='sump',JSON.stringify(r));await p.settleScene();};
 try{
   await p.emulateMedia({reducedMotion:'reduce'});
   await press(exact('Settings'));
   const importer=exact('Import save');await importer.waitFor();
   const chooser=p.waitForEvent('filechooser');await importer.tap();await (await chooser).setFiles(fixture);
   await exact('Continue').waitFor({timeout:15000});await resume();
   const initial=await log('official imported and continued');assert.equal(initial.story,2);assert.equal(initial.credits,save.credits);assert.ok(initial.joined&&!initial.job&&!initial.receipt);
   await taxi('The Sump','sump');await walkMoth();await option('Ask about the Zenith clearance');await option('Investigate the clearance (240 cr)');
   assert.match(await objective(),/Meridian freight clearance/);const started=await log('natural Moth offer accepted');assert.equal(started.job.kind,'road_zenith_clearance');
   await board();await flyZone('space');await log('actual ascent');
   const distance=await p.evaluate(()=>VB.G.veh.pos.distanceTo(VB.G.api.place('zenith').pos));if(distance>3200)await skip('The Zenith Exchange');
   await dockZenith();await log('actual Zenith dock');await p.shot('moth-ordinary-zenith-dock');
   await fromSavedStation();await lift('The Meridian');assert.ok(await p.evaluate(()=>Math.abs(VB.P.pos.y-Z.zenithPoint('hub-meridian-front').y-1.1)<.8));
   await walkZ('hub-records-approach');await walk(await local('records'),'Read the Meridian freight clearance');await action();assert.match(await p.locator('.talk').textContent(),/Z-17/);await option('Copy clearance Z-17');
   const partial=await log('actual first clearance');assert.equal(partial.job.i,1);await p.shot('moth-ordinary-touch-meridian');
   // The real checkpoint saved itself. Ordinary Continue restores it; no
   // test-side gameplay/save state mutation and no player placement.
   await p.reload();await resume();assert.equal((await snapshot()).job.i,1);assert.match(await objective(),/Grand Concourse navigation register/);
   await fromSavedStation();await lift('The Grand Concourse');assert.ok(await p.evaluate(()=>Math.abs(VB.P.pos.y-Z.zenithPoint('hub-grand-front').y-1.1)<.8));
   await walkZ('hub-observatory-approach');await walk(await local('observatory'),'Compare the Grand navigation register');await action();await option('Z-71: recipient signed');assert.match(await objective(),/Grand Concourse/);await action();await option('Z-17: authorised, departure denied');assert.match(await objective(),/back to Moth/);await log('actual second clearance');await p.shot('moth-ordinary-touch-grand');
   await walkZ('hub-grand-front','[Ee]xpress lift');await lift('Hangar — proceed to your ship');await board();
   const earth=await p.evaluate(()=>VB.G.veh.pos.distanceTo(U.surfaceFor('city').center));if(earth>3500)await skip('Veyra');
   await flyZone('city');await log('actual atmospheric return');await landSump();
   const before=await snapshot(),expected=await p.evaluate(async()=>{const j=VB.missions.jobState(),F=await import('/js/factions.js');return j.reward+(j.free?F.jobBonus(j.reward):0)+(VB.G.flags.tip?Math.round(j.reward*.05):0);});
   await walkMoth();await option('Z-17 never departed.');await option('Keep the record intact.');await p.sim(.5);
   const paid=await log('actual Moth completion');assert.equal(paid.receipt,1);assert.equal(paid.job,null);assert.equal(paid.credits,before.credits+expected);assert.equal(paid.story,2);
   await p.reload();await resume();const again=await log('actual final Continue');assert.equal(again.receipt,1);assert.equal(again.credits,paid.credits);assert.equal(again.standing,paid.standing);assert.equal(again.job,null);
   await walkMoth();const opts=await p.locator('.talk .opt').allTextContents();assert.ok(!opts.some(t=>t.includes('Ask about the Zenith clearance'))&&opts.some(t=>t.includes('What happened to the Zenith copy')));await option('What happened to the Zenith copy?');await option('Understood.');assert.equal((await snapshot()).credits,paid.credits);
   await p.shot('moth-ordinary-touch-complete');const final=await snapshot();assert.equal(p.errs.length,0);await audit('complete');
   // All progression controls come from real displayed touches. Audit persists
   // across both actual Continue reloads, never mutates gameplay.
   const totals={};for(const a of touchEvidence)for(const [key,stats] of Object.entries(a.controls)){const old=totals[key]||(totals[key]={count:0,unreachable:0});old.count=Math.max(old.count,stats.count);old.unreachable=Math.max(old.unreachable,stats.unreachable);}
   for(const key of ['tl-stick','tl-thr','tl-look','act','map']){assert.ok(totals[key]?.count>0,'observed displayed touch '+key);assert.equal(totals[key].unreachable,0,'every '+key+' touchstart hit its actual control');}
   for(const a of touchEvidence)for(const key of ['stick','thr','act','map'])assert.equal(a.blocked[key]||0,0,'no blocked required touch '+key+' at '+a.label);
   fs.writeFileSync(path.resolve('moth-ordinary-touch-controls.json'),JSON.stringify({totals,phases:touchEvidence}));
   // Export the earned final ordinary checkpoint through the shipped title Settings,
   // independently checking the persisted receipt/balance before artifact capture.
   await p.reload();await boot();await press(exact('Settings'));await exact('Export save').waitFor();
   const download=p.waitForEvent('download');await exact('Export save').tap();const exported=await download;
   const out=path.resolve('moth-ordinary-touch-completion.json');await exported.saveAs(out);
   const bytes=fs.readFileSync(out),persisted=JSON.parse(bytes);assert.equal(persisted.v,2);assert.equal(persisted.story,2);assert.equal(persisted.credits,paid.credits);assert.equal(persisted.flags.granted.roadZenithClearance,1);assert.ok(!persisted.job);
   console.log('AUTHENTIC FINAL EXPORT',JSON.stringify({sha256:crypto.createHash('sha256').update(bytes).digest('hex'),credits:persisted.credits,receipt:persisted.flags.granted.roadZenithClearance,story:persisted.story}));
   assert.equal(p.errs.length,0);console.log('ORDINARY FULL ROUTE PASS',JSON.stringify({initial,started,partial,paid,expected,final}));
 }catch(e){console.error('ORDINARY ROUTE BLOCKED',e,JSON.stringify(await snapshot().catch(()=>null)));await audit('blocked').catch(()=>{});await p.shot('moth-ordinary-touch-blocked').catch(()=>{});throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
