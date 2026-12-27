// Station browser acceptance: initial station checkpoint is a fixture; all
// concourse routes, merchants, lifts and UI are then driven by ordinary input.
// Touch variant taps real Act and sheet widgets; physical touch walking and
// hardware frame-rate remain separate manual gates.
const touch=process.argv[2]==='touch', path=require('path'),tag=touch?'zenith-commercial-touch':'zenith-commercial';
require('./lib.cjs').run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async()=>{
    const {G}=VB;G.story=99;VB.missions.start();G.flags.orbit=1;G.credits=10000;VB.spawnAt('zenith','space');
    window.HUB=await import('/js/zenith-hub.js');window.Z=await import('/js/zenith.js');window.M=await import('/js/zenith-commercial.js');window.C=await import('/js/commerce.js');window.R=await import('/js/rpg.js');
  });
  const run=awaitable=>p.evaluate(s=>{for(let i=0;i<s*30;i++)if(!VB.G.frozen)VB.step(1/30);},awaitable);
  const walk=async (point,re='')=>p.evaluate(async ([point,re])=>{const q=await PILOT,at=Z.zenithPoint(point),prompt=()=>document.querySelector('.prompt')?.innerText||'';
    if(!at)return false;const stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(prompt()));
    const ok=await q.walk(()=>at,stop,150);B.key('KeyW',false);B.key('ShiftLeft',false);return ok&&VB.G.api.placeAt(VB.P.pos)?.id==='zenith';
  },[point,re]);
  const press=async sel=>{await(touch?p.tap(sel):p.click(sel));await p.waitForTimeout(230);};
  const key=k=>press('[data-k="'+k+'"]');
  const act=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await p.waitForTimeout(500);};
  const title=()=>p.evaluate(()=>document.querySelector('.sheeted h2')?.textContent||'');
  const close=async()=>{await key('close');await run(.3);};
  for(const q of ['marketGate','marketCorner','marketTurn'])p.ok(await walk(q),'walked to '+q);
  await p.shot(tag+'-interior-concourse');
  const shops=await p.evaluate(()=>Z.ZENITH_SHOPS.slice());
  for(const shop of shops){p.ok(await walk('marketCorner'),'returned to central aisle');p.ok(await walk(shop.point,'Browse '+shop.name),'walked to '+shop.name);await act();p.ok((await title()).includes(shop.name),'real shop opens '+shop.name);
    if(shop.id==='s_zenith_market_provisions'){const cr=await p.evaluate(()=>VB.G.credits);await key('row-noodle_bowl');await key('do-buy');p.ok(await p.evaluate(cr=>VB.G.credits<cr&&R.itemCount('noodle_bowl')>0,cr),'bought real provisions');}
    if(shop.spec==='workshop')p.ok(await p.locator('[data-k="tab-bench"]').count()===1,'actual crafting tab present');
    await p.shot(tag+'-'+shop.point);await close();
  }
  const lift=async(from,to,label)=>{
    p.ok(await walk(from,label),'reached '+label);await act();
    p.ok(await p.evaluate(to=>Math.abs(VB.P.pos.y-Z.zenithPoint(to).y-1.1)<.4,to),'arrived '+to);
  };
  const desk=async(id,district,prompt)=>{
    p.ok(await walk('hub-'+district+'-aisle'),'clear aisle '+district);
    p.ok(await walk('hub-'+id+'-approach'),'desk approach '+id);
    p.ok(await walk('hub-'+id,prompt),'desk '+id);await act();
  };
  await lift('hub-exchange-down','hub-meridian-up','Lift: The Meridian');
  await desk('contracts','meridian','Public daily and weekly contracts');
  p.ok((await title()).includes('Contracts'),'real contract UI');await close();
  await lift('hub-meridian-down','hub-undercurrent-up','Lift: The Undercurrent');
  await desk('skills','undercurrent','Character progression and skills');
  p.ok(await p.locator('.char [data-k="tab-skills"][aria-pressed="true"]').count()===1,'real skills screen');await close();
  await desk('bench','undercurrent','Development bench');
  p.ok((await title()).includes('fixture'),'isolated bench');await close();
  await lift('hub-undercurrent-up','hub-meridian-down','Lift: The Meridian');
  await lift('hub-meridian-up','hub-exchange-down','Lift: The Exchange');
  for(const q of ['marketTurn','marketCorner','marketGate','lowerLift'])p.ok(await walk(q,q==='lowerLift'?'Gallery lift':'') ,'returned '+q);
  await act();p.ok(await p.evaluate(()=>VB.P.pos.y>1011),'upper gallery lift');await p.shot(tag+'-upper-gallery');
  p.ok(await walk('games','Circuit Garden'),'entertainment lounge');await act();await key('tab-flight');p.ok(await p.locator('[data-k="sim-start"]').count()===1,'flight simulator visible');await p.shot(tag+'-flight');await key('tab-targets');await p.shot(tag+'-targets');await close();
  p.ok(await walk('sandbox','Development bench'),'isolated bench');await act();
  const before=await p.evaluate(()=>JSON.stringify({credits:VB.G.credits,flags:VB.G.flags,pack:R.rpgSave()}));await key('fund');await key('ship');await key('dialogue');await key('companion');
  p.ok(await p.evaluate(s=>s===JSON.stringify({credits:VB.G.credits,flags:VB.G.flags,pack:R.rpgSave()}),before),'fixture changes do not change canonical state');await close();
  await lift('hub-crown-up','hub-grand-down','Lift: The Grand Concourse');
  await desk('coverage','grand','Gameplay integration index');
  p.ok((await title()).includes('integration index'),'actual registry index');await p.shot(tag+'-coverage');await close();
  await p.shot(tag+'-grand-concourse');
  await lift('hub-grand-down','hub-crown-up','Lift: The Crown');
  p.ok(await walk('upperLift','Gallery lift'),'returned to upper lift');await act();p.ok(await p.evaluate(()=>VB.P.pos.y<1003),'lower level regained');
  p.ok(await walk('arrival','Spindle: descend'),'return cabin');await act();p.ok(await p.evaluate(()=>VB.G.zone==='city'&&VB.G.last==='anchorage'),'returned to Anchorage by actual cabin');
},{w:touch?844:960,h:touch?390:540,touch,tap:touch});
