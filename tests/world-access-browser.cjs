// Title and paused Gameplay settings, real keyboard/touch cabin controls.
// The only staged gameplay pose is an ordinary Anchorage arrival before the
// first orbital flight; no mission progress, orbit flag or runtime gate is seeded.
const assert=require('node:assert/strict'),path=require('node:path');
const {open}=require('./lib.cjs');
const phone=process.argv.includes('phone'), tag=phone?'phone':'desktop';
(async()=>{
 const [b,p]=await open({w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone,freePointer:true,init:[()=>{if(!localStorage.getItem('veyra-burning-set'))localStorage.setItem('veyra-burning-set',JSON.stringify({quality:0}));}]});
 const button=name=>p.getByRole('button',{name,exact:true});
 const press=async name=>{await p.waitForTimeout(220);const e=button(name);await e.waitFor({timeout:10000});await e.scrollIntoViewIfNeeded();await(phone?e.tap():e.click());};
 const waitBoot=()=>p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
 const preference=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')||'{}').worldAccess);
 const state=()=>p.evaluate(()=>JSON.stringify({story:VB.G.story,credits:VB.G.credits,flags:VB.G.flags,owned:VB.G.owned,ship:VB.G.ship,cargo:VB.G.cargo}));
 const mode=async(label,id)=>{await press(label);assert.equal(await button(label).getAttribute('aria-pressed'),'true');assert.equal((await preference()).mode,id);};
 const paused=async fn=>{if(phone)await p.tap('[data-act="menu"]');else await p.keyboard.press('KeyP');await p.sim(.2);await press('Settings');const before=await state();await fn();assert.equal(await state(),before,'changing access settings must not mutate current campaign');await press('Back');await press('Resume');await p.sim(.2);};
 const initPilot=async()=>{await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>window.B?.inp,null,{polling:50,timeout:15000});if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});};
 const walkCabin=async()=>{const result=await p.evaluate(async phone=>{
   const G=VB.G,P=VB.P,Q=await PILOT,pl=G.places.find(x=>x.zone==='city'&&x.id==='anchorage');
   const Z=await import('/js/zenith.js'),at=G.zone==='city'?pl?.spots.zenith:Z.zenithPoint('arrival');
   if(!at)return {ok:false,reason:'missing registered cabin point'};
   const re=G.zone==='city'?/Spindle: ascend/:/Spindle: descend/,originalFace=B.face;
   const done=()=>Math.hypot(P.pos.x-at.x,P.pos.z-at.z)<(phone?3.1:2.7)&&re.test(B.prompt());
   B.face=(x,y,z)=>{const d=B.ang(P.camYaw,Math.atan2(P.pos.x-x,P.pos.z-z));B.look(-d/(.0022*G.sens),0);return Math.abs(d);};
   try{await Q.walk(()=>at,done,120);}finally{B.face=originalFace;B.key('KeyW',false);B.key('ShiftLeft',false);}
   return {ok:done(),prompt:B.prompt(),zone:G.zone,busy:G.api.busy(),orbit:!!G.flags.orbit};
 },phone);assert.ok(result.ok,JSON.stringify(result));assert.equal(result.busy,false,JSON.stringify(result));assert.equal(result.orbit,false,'no first flight staged');};
 const act=async()=>{
   if(phone){
     const control=p.locator('.tb[data-act="act"]');
     await control.evaluate(e=>{window.__worldAccessTap=false;e.addEventListener('touchstart',event=>{window.__worldAccessTap=event.isTrusted&&e.contains(event.target);},{once:true});});
     await control.tap();assert.equal(await p.evaluate(()=>window.__worldAccessTap),true,'real touchstart reached the visible action control');
   }else await p.keyboard.press('KeyE');
   await p.sim(.2);await p.waitForTimeout(300);
 };
 const denied=async text=>{await act();assert.equal(await p.evaluate(()=>VB.G.zone),'city');// Mobile notification feed queues behind existing coaching; witness the actual denial,
   // not an arbitrary 300ms snapshot of two earlier messages.
   await p.locator('.toasts .toast').filter({hasText:text}).first().waitFor({timeout:45000});assert.equal(await p.evaluate(()=>VB.G.zone),'city');};
 const ride=async(zone,id)=>{await act();await p.waitForFunction(([z,id])=>VB.G.zone===z&&VB.G.last===id&&VB.G.mode==='foot',[zone,id],{timeout:15000,polling:50});await p.settleScene();assert.equal(await p.evaluate(()=>!!VB.G.flags.orbit),false,'access never grants orbital story flag');};
 try{
  await press('Settings');assert.equal(await button('Open World').getAttribute('aria-pressed'),'true');
  const beforeOther=await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')).quality);
  await mode('Campaign Progression','campaign-progression');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('veyra-burning-set')).quality),beforeOther,'other preferences preserved');
  await press('Back');await p.reload();await waitBoot();await press('Settings');
  assert.equal(await button('Campaign Progression').getAttribute('aria-pressed'),'true','mode survives real reload');
  await press('Back');await press('Begin story');await p.skipStory();await initPilot();
  // Fixture uses the same registered spawn as ordinary recovery. All cabin
  // interactions and settings thereafter use the real public prompts/widgets.
  await p.evaluate(()=>VB.spawnAt('anchorage','city'));await p.settleScene();await p.sim(.4);
  await walkCabin();await denied(/first orbital flight/i);
  await paused(()=>mode('Open World','open-world'));await walkCabin();await ride('space','zenith');
  await paused(async()=>{await mode('Developer Override','developer-override');await press('Lock Spindle passenger cabin');assert.equal((await preference()).overrides['feature:spindle-transit'],'locked');await p.shot('world-access-settings-'+tag);});
  await p.reload();await waitBoot();await press('Continue');await p.waitForFunction(()=>VB.G.zone==='space'&&VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{timeout:15000,polling:50});await initPilot();await p.sim(.4);
  assert.equal((await preference()).mode,'developer-override');await walkCabin();await ride('city','anchorage');
  await walkCabin();await denied(/locked in World Access/i);
  await paused(async()=>{await press('Unlock Spindle passenger cabin');assert.equal((await preference()).overrides['feature:spindle-transit'],'unlocked');});
  await walkCabin();await ride('space','zenith');
  await paused(()=>mode('Campaign Progression','campaign-progression'));await walkCabin();await ride('city','anchorage');
  await p.shot('world-access-return-'+tag);assert.equal(p.errs.length,0);
  console.log('PASS actual title/pause Settings, persisted modes/override, campaign deny, open entry, locked safe Continue return, developer unlock and campaign safe return; no orbital story grant',tag);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
