// Bounded ordinary-input acceptance for the first settlement dispatch outside
// Halden: walk, enter, quote, accept, exit and Continue at Tariff House.
const path=require('node:path'),touch=process.argv[2]==='phone',tag='market-rise-dispatch-'+(touch?'phone':'desktop');
require('./lib.cjs').run(async p=>{
  const pilot=async()=>{
    if(!(await p.evaluate(()=>!!window.B)))await p.addScriptTag({path:path.join(__dirname,'bot.js')});
    await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});
    if(touch)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.evaluate(async()=>{window.I=await import('/js/interiors.js');});
  };
  const outside=await p.evaluate(async()=>{
    window.I=await import('/js/interiors.js');
    VB.G.story=99;VB.missions.start();VB.G.flags.flown=1;VB.G.credits=2000;VB.spawnAt('anchorage');
    const {METROPOLITAN_PORTALS}=await import('/js/metropolitan-plan.js'),site=METROPOLITAN_PORTALS[0];
    const {placePlayer}=await import('/js/player.js');placePlayer(site.outer.x,site.outer.y,site.outer.z,0);
    return {front:site.front,outer:site.outer,rooms:I.roomList().length,handles:VB.G.handles.length,credits:VB.G.credits,cargo:JSON.stringify(VB.G.cargo)};
  });
  await pilot();await p.sim(.5);
  const walk=async target=>{
    const result=await p.evaluate(async target=>{
      let n=0;
      while(n++<1800&&VB.G.mode==='foot'){
        const dx=target.x-VB.P.pos.x,dz=target.z-VB.P.pos.z,d=Math.hypot(dx,dz);
        if(d<.4){B.key('KeyW',false);for(let j=0;j<5;j++)VB.step(.05);return {reached:true,d};}
        const yaw=Math.atan2(-dx,-dz),e=B.ang(VB.P.camYaw,yaw);B.look(-e/(.0022*VB.G.sens),0);
        B.key('KeyW',Math.abs(e)<.4);VB.step(.05);if(n%30===0)await new Promise(r=>setTimeout(r));
      }
      B.key('KeyW',false);return {reached:false,pos:VB.P.pos.toArray()};
    },target);
    p.ok(result.reached,'ordinary route to Tariff House '+JSON.stringify(result));if(!result.reached)throw Error('Tariff dispatch approach unreachable');
  };
  const use=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);};
  const press=async sel=>{if(touch)await p.tap(sel);else await p.click(sel);await p.waitForTimeout(160);};
  await p.shot(tag+'-exterior');await walk(outside.front);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Enter Tariff House Freight Desk'),'physical Tariff entrance is the ordinary interaction');
  await use();await p.waitForFunction(()=>I.commerceInteriorView()?.kind==='dispatch'&&I.indoors()===I.commerceInteriorView(),null,{polling:50,timeout:5000});
  await p.waitForTimeout(600);await p.sim(.3);
  p.ok(await p.evaluate(()=>I.commerceInteriorView()?.def.vendor===null&&I.commerceInteriorView().home==='anchorage'),'one transient native dispatch room retains Anchorage identity');
  const room=await p.evaluate(()=>{const r=I.commerceInteriorView(),desk=r.uses.find(u=>u.label.startsWith('Talk to ')).pos,exit=r.spots.exit;return {desk:{x:desk.x,y:desk.y,z:desk.z},exit:{x:exit.x,y:exit.y,z:exit.z}};});
  await p.shot(tag+'-interior');await walk(room.desk);
  p.ok((await p.evaluate(()=>B.prompt())).includes('Talk to Talin Rusk'),'named dispatch keeper is physically reachable');
  await use();await p.waitForTimeout(250);
  for(let i=0;i<5&&!(await p.locator('.talk .opts button:has-text("Take the job")').isVisible());i++){if(await p.locator('.talk button.next').isVisible())await press('.talk button.next');else await p.waitForTimeout(250);}
  const quoted=+(await p.locator('.talk .say').innerText()).match(/It pays (\d+)\./)?.[1];
  await press('.talk .opts button:has-text("Take the job")');
  const accepted=await p.evaluate(()=>VB.missions.jobState());
  p.ok(accepted?.kind==='courier'&&accepted.reward===quoted&&await p.evaluate(o=>VB.G.credits===o.credits&&JSON.stringify(VB.G.cargo)===o.cargo,outside),'exact courier quote starts with no invented pay or cargo');
  await walk(room.exit);await use();await p.waitForFunction(()=>!I.commerceInteriorView(),null,{polling:50,timeout:5000});await p.waitForTimeout(550);
  const exitState=await p.evaluate(o=>({d:Math.hypot(VB.P.pos.x-o.front.x,VB.P.pos.z-o.front.z),indoors:!!I.indoors(),rooms:I.roomList().length,beforeRooms:o.rooms,stale:VB.G.handles.some(h=>h.label==='Talk to Talin Rusk'||/^Out to Anchorage$/.test(h.label)),room:!!I.commerceInteriorView()}),outside);
  p.ok(exitState.d<1&&!exitState.indoors&&!exitState.room&&!exitState.stale&&exitState.rooms===exitState.beforeRooms,'native exit returns to Tariff forecourt and releases room, handles and resident geometry '+JSON.stringify(exitState));
  if(touch){const r=await p.evaluate(()=>({used:B.used,blocked:B.blocked}));p.ok(r.used.stick>0&&!Object.values(r.blocked).some(Boolean),'ordinary touch stick reaches and uses the desk '+JSON.stringify(r));}
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});await p.click('text=Continue');await p.waitForTimeout(600);await pilot();await p.sim(.4);
  p.ok(await p.evaluate(j=>JSON.stringify(VB.missions.jobState())===JSON.stringify(j)&&VB.G.last==='anchorage'&&VB.G.lastZone==='city',accepted),'Continue restores the exact courier quote and Anchorage recovery place');
},touch?{w:400,h:860,touch:true,tap:true}:{});
