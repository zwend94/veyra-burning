// A walkable large hull through ordinary controls: buy at a public yard, fly out and dock, store
// freight, shop aboard, take the helm, make a passage, Continue and fly away. Phone taps the real
// access controls; the route pilot walks with key events, as in capital-fleet.cjs.
const path=require('path');
const touch=process.argv[2]==='phone';
const hull=process.argv[3] || 'horizon';
const fullRoute=hull==='horizon'||process.argv.includes('full'), strategic=hull==='sovereign-carrier';
const tag=['capital-large',touch?'phone':'desktop',...(hull==='horizon'?[]:[hull])].join('-');
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
  const click=async l=>{await(touch?l.tap():l.click());await pause(230);};
  const key=k=>click(p.locator('[data-k="'+k+'"]'));
  const input=async(code,id)=>{if(touch)await p.tap('[data-act="'+id+'"]');else await p.keyboard.press(code);await run(.18);await pause(400);};
  const act=()=>input('KeyE','act');
  const scripts=async()=>{await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>window.B&&B.inp,null,{polling:50});};
  const walk=(goal,re)=>p.evaluate(async([goal,re])=>{
    const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<3&&new RegExp(re).test(B.prompt());
    const ok=await q.walk(()=>at,stop,240);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;
  },[goal,re]);
  const berth=name=>p.evaluate(n=>VB.G.places.find(q=>q.id==='owned-capital-berth').spots[n].toArray(),name);
  const to=async(spot,label)=>p.ok(await walk(await berth(spot),label),'walked to the prompt: '+label);
  const pad=()=>p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
  const measure=async scene=>{
    const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return{draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null};});
    const cap=touch?{draws:210,ktris:1460,geometries:550,textures:85,heap:260}:{draws:225,ktris:1460,geometries:540,textures:100,heap:245};
    p.ok(Object.entries(cap).every(([k,v])=>m[k]===null||m[k]<=v),scene+' within the unchanged ceilings '+JSON.stringify(m));
  };
  // The dialogue types its text out before the choices appear.
  const choice=async name=>{
    const b=p.getByRole('button',{name}),next=p.getByRole('button',{name:/^Next/});
    for(let i=0;i<5&&!await b.count();i++){await run(.3);await pause(230);if(await next.count())await click(next.first());}
    await click(b.first());await run(.5);
  };
  await scripts();
  const fixture=await p.evaluate(async id=>{
    const { capitalDefinition }=await import('/js/capital-catalog.js');
    const { CAPITAL_REQUIRES }=await import('/js/capital-state.js');
    const definition=capitalDefinition(id);
    if(!definition)throw new Error('Unknown capital hull '+id);
    const { name, price, tier }=definition;
    const prerequisite={frigate:'pathfinder',cruiser:'horizon',carrier:'sanctuary',dreadnought:'colossus'}[CAPITAL_REQUIRES[tier]];
    window.R=await import('/js/rpg.js');
    const {G}=VB;
    G.story=99;G.flags.orbit=G.flags.flown=1;G.credits=price+50000;
    G.flags.capitalFleet={owned:prerequisite?{[prerequisite]:{owned:true}}:{}};
    if(id==='sovereign-carrier')for(const ref of ['sentinel','resolute'])G.flags.capitalFleet.owned[ref]={owned:true};
    VB.missions.start();R.addItem('medkit',3);VB.spawnAt('cinder','space');
    return {name};
  },hull);
  await run(.5);
  p.ok(await walk(await p.evaluate(()=>VB.G.api.terminalAt('cinder').toArray()),'Open the hangar'),'walked to the public hangar');
  await act();await key('tab-yard');await key('buy-capital-'+hull);
  p.ok(await p.evaluate(id=>VB.G.credits===50000&&VB.G.flags.capitalFleet.active===id&&VB.G.flags.capitalFleet.owned[id].owned,hull),fixture.name+' bought once at the yard');
  await key('close');await run(.5);
  p.ok(await walk(await pad(),'Board'),'ordinary boarding prompt');
  await act();await run(4.3);
  await input('KeyM','map');
  const row=p.locator('.places li').filter({hasText:fixture.name+' • your ship'});
  p.ok(await row.count()===1,'one chart row for the owned capital ship');
  await click(row.getByRole('button',{name:/skip drive/i}));
  await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});
  await run(.18);await act();await run(7);
  p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'),'docked and disembarked aboard');
  await measure('hangar');await p.shot(tag+'-hangar');
  // Storage uses the ordinary character pack on both input layouts.
  if(touch){await p.tap('[data-act="menu"]');await run(.2);await pause(220);await click(p.locator('button:has-text("Character and pack")'));}else await input('KeyI');
  await p.waitForSelector('.char');await pause(260);await key('tab-inventory');await key('inv-f-capital');await key('cl-stow-bmedkit');
  p.ok(await p.evaluate(id=>VB.G.flags.capitalLockers?.[id]?.bag?.[0]?.id==='medkit',hull),'medkit stored in the ship locker');
  await key('close');await run(.3);
  let arrivalZone='space',strategicShuttle=null;
  if(strategic){
    const openSquadron=async()=>{
      await to('briefCapitalHangar','Open your .* hangar');await act();await key('tab-squadron');
    };
    const board=async(id)=>{
      await key('open-'+id);
      await key('board-capital-'+id);
      await p.waitForFunction(id=>VB.G.flags.capitalFleet.active===id&&VB.G.mode==='foot'&&!VB.G.crossing,id,{timeout:30000,polling:100});
      await p.settleScene();
      p.ok(await p.evaluate(()=>VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.vehicles.filter(v=>v.owned).length===1),'walkable target and one personal craft');
      p.ok(await p.evaluate(()=>!document.querySelector('.screen.sheeted')&&!document.body.classList.contains('modal')&&!VB.G.frozen),'transferring closes the old Hangar surface and releases controls');
    };
    await openSquadron();
    const commission=p.locator('.sheet [data-k="commission-fighter-sovereign-carrier"]');
    await commission.locator('..').getByRole('combobox',{name:'Owned fighter'}).selectOption('kestrel');
    await key('commission-fighter-sovereign-carrier');
    strategicShuttle=await p.evaluate(()=>VB.G.flags.capitalCommand.hulls['sovereign-carrier'].wing.find(f=>f.craft==='kestrel').id);
    await key('open-sentinel');
    const assign=p.locator('.sheet [data-k="assign-sentinel"]');
    await assign.locator('..').getByRole('combobox',{name:'Commanding ship'}).selectOption({label:fixture.name});
    await key('assign-sentinel');
    p.ok(await p.evaluate(()=>VB.G.flags.capitalCommand.links.some(link=>link.ship==='sentinel'&&link.commander==='sovereign-carrier'&&link.stowed)),'existing corvette commissioned into storage at no cost');
    const prior=await p.evaluate(()=>{
      const v=VB.G.vehicles.find(q=>q.owned);v.hull=v.hullMax*.73;v.missiles=Math.max(0,v.missiles-1);return {hp:v.hull/v.hullMax,missiles:v.missiles,credits:VB.G.credits,id:VB.G.flags.capitalCommand.hulls['sovereign-carrier'].wing.find(f=>f.craft==='kestrel').id};
    });
    // Sentinel is already selected after the real assignment; do not click Open twice.
    await key('board-capital-sentinel');
    await p.waitForFunction(()=>VB.G.flags.capitalFleet.active==='sentinel'&&!VB.G.crossing,null,{timeout:30000,polling:100});
    await p.settleScene();
    const sameCraft=()=>p.evaluate(prior=>{
      const v=VB.G.vehicles.find(q=>q.owned);
      const r=VB.G.flags.capitalCommand.hulls[VB.G.flags.capitalFleet.active].wing.find(f=>f.craft==='kestrel');
      return VB.G.api.dockedAt()==='owned-capital-berth'&&Math.abs(v.hull/v.hullMax-prior.hp)<.001&&v.missiles===prior.missiles&&VB.G.credits===prior.credits&&r.id===prior.id&&r.hp===.73;
    },prior);
    p.ok(await sameCraft(),'boarding subordinate retains current craft damage, ordnance and credits');
    p.ok(await p.evaluate(()=>!document.querySelector('.screen.sheeted')&&!document.body.classList.contains('modal')&&!VB.G.frozen),'boarding subordinate closes the originating Hangar surface and releases controls');
    await p.shot(tag+'-subordinate');
    await openSquadron();await board(hull);
    p.ok(await sameCraft(),'return to Sovereign preserves craft and ownership');
    p.ok(await p.evaluate(()=>VB.G.flags.capitalCommand.links.some(link=>link.ship==='sentinel'&&link.stowed)),'return keeps stored assignment');
    await to('briefCapitalHelm','Take the helm');await act();await run(.5);
    p.ok(await p.locator('.helm-panel').isVisible(),'actual grand physical captain helm occupied');
    await p.shot(tag+'-helm');await measure('Sovereign helm');
    if(touch)await click(p.getByRole('button',{name:'Leave the wheel'}));else await act();
    await run(.5);await to('briefCapitalNav','Plot a capital passage');await act();await choice(/Jump to Kharuun/i);
    await p.waitForFunction(()=>VB.G.zone==='kharuun-orbit'&&!VB.G.crossing,null,{polling:100,timeout:30000});
    await p.settleScene();
    p.ok(await p.evaluate(()=>VB.G.flags.capitalFleet.owned.sentinel.zone==='kharuun-orbit'&&VB.G.flags.capitalCommand.links.some(link=>link.ship==='sentinel'&&link.stowed)),'actual carrier passage transports the held corvette without deploying it');
    await measure('Sovereign Kharuun bridge');await p.shot(tag+'-bridge');arrivalZone='kharuun-orbit';
  }else if(fullRoute){
    await to('briefCapitalStores','stores');await act();await run(.3);await measure('stores');
    await key('close');await run(.3);
    await to('briefCapitalHelm','Take the helm');await act();await run(.3);
    if(!touch){
      await p.keyboard.down('KeyW');await run(6);await p.keyboard.up('KeyW');
    }else{
      const box=await p.locator('#tl-stick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.55,cdp=await p.context().newCDPSession(p);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-55}]});
      await run(6);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    }
    await run(4);await p.shot(tag+'-helm');await measure('helm');
    if(touch)await click(p.getByRole('button',{name:'Leave the wheel'}));else await act();
    await run(.5);
    const moored=await p.evaluate(()=>VB.G.flags.capitalFleet.mooring);
    p.ok(!!moored&&Math.hypot(...moored)>30,'new mooring held '+JSON.stringify(moored));
    await to('briefCapitalNav','Plot a capital passage');await act();
    await choice(/Jump to Kharuun/i);
    await p.waitForFunction(()=>VB.G.zone==='kharuun-orbit'&&!VB.G.crossing,null,{polling:100,timeout:30000});
    await p.settleScene();
    p.ok(await p.evaluate(()=>VB.G.zone==='kharuun-orbit'&&VB.G.api.dockedAt()==='owned-capital-berth'),'passage made with the ship');
    await measure('bridge-kharuun');await p.shot(tag+'-bridge');
    arrivalZone='kharuun-orbit';
  }else{
    await to('briefCapitalNav','Plot a capital passage');
    await measure('bridge');await p.shot(tag+'-bridge');
  }
  await p.evaluate(()=>VB.G.api.save());await p.reload();
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
  await click(p.getByRole('button',{name:/continue/i}).first());
  await p.waitForFunction(zone=>VB.G.zone===zone&&VB.G.mode==='foot',arrivalZone,{polling:100,timeout:30000});
  await p.settleScene();await scripts();
  p.ok(await p.evaluate(({hull, arrivalZone})=>VB.G.zone===arrivalZone&&VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.flags.capitalFleet.active===hull&&VB.G.flags.capitalLockers[hull]?.bag[0]?.id==='medkit'&&VB.G.credits===50000,{hull,arrivalZone}),'Continue restores the capital ship, its berth and its locker');
  if(strategic)p.ok(await p.evaluate(id=>{
    const r=VB.G.flags.capitalCommand.hulls['sovereign-carrier'].wing.find(f=>f.craft==='kestrel'),v=VB.G.vehicles.find(q=>q.owned);
    return r.id===id&&r.hp===.73&&Math.abs(v.hull/v.hullMax-.73)<.001;
  },strategicShuttle),'Continue restores the same commissioned personal shuttle identity and hull damage');
  // Beside the berth spawn the parked craft blocks the route pilot's own sight line: walk straight to it.
  p.ok(await p.evaluate(g=>{for(let i=0;i<360&&!/Board/.test(B.prompt());i++){B.face(g[0],g[1]+.4,g[2],.5);B.key('KeyW',true);VB.step(1/30);}B.key('KeyW',false);return /Board/.test(B.prompt());},await pad()),'walked back to the small craft');
  await act();await run(4.3);
  p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!!VB.G.veh?.owned),'ordinary departure from the cruiser');
  p.ok(!p.errs.length,'no page errors');
},{w:touch?390:960,h:touch?844:540,touch,tap:touch}).catch(e=>{console.log(e);process.exit(1);});
