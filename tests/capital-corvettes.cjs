// Native UI acceptance for the two new corvettes. Initial Copper Ledger
// checkpoint/credits are fixtures; commerce/deployment, flight, chart, docking,
// deck traversal and Continue are ordinary player input and shared engine paths.
const path=require('path'),touch=process.argv[2]==='phone',tag=touch?'corvettes-phone':'corvettes-desktop';
require('./lib.cjs').run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const run=s=>p.sim(s,1/30),pause=ms=>p.waitForTimeout(ms);
  const click=async l=>{await(touch?l.tap():l.click());await pause(230);};
  const press=s=>click(p.locator(s));
  const input=async(key,touchId)=>{if(touch)await p.tap('[data-act="'+touchId+'"]');else await p.keyboard.press(key);await run(.18);await pause(400);};
  const walk=async (goal,re='')=>p.evaluate(async([goal,re])=>{
    const q=await PILOT,at=new VB.P.pos.constructor(...goal),stop=()=>Math.hypot(VB.P.pos.x-at.x,VB.P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(B.prompt()));
    const ok=await q.walk(()=>at,stop,120);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;
  },[goal,re]);
  const measure=async label=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'unchanged resource ceilings '+label+' '+JSON.stringify(m));};
  const yard=async()=>{const at=await p.evaluate(()=>VB.G.api.terminalAt('copper-ledger').toArray());p.ok(await walk(at,'Open the hangar'),'walked to real Copper Ledger hangar');await input('KeyE','act');await press('[data-k="tab-yard"]');};
  const board=async()=>{const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());p.ok(await walk(pad,'Board'),'walked to small ship');await input('KeyE','act');await run(4.3);p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'small ship departed');};
  const jumpDock=async name=>{await input('KeyM','map');const row=p.locator('.places li').filter({hasText:name});p.ok(await row.count()===1,'exactly one chart row '+name);await click(row.getByRole('button',{name:/skip drive/i}));await p.evaluate(async()=>{for(let i=0;i<900&&VB.G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});await run(.18);p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at/.test(B.prompt())),'ordinary dock prompt after chart approach '+name);await input('KeyE','act');await run(7);p.ok(await p.evaluate(()=>VB.G.mode==='foot'),'physical landing in '+name);};
  await p.evaluate(()=>{const {G}=VB;G.story=99;G.flags.orbit=1;G.flags.flown=1;G.credits=600000;VB.missions.start();VB.spawnAt('copper-ledger','kharuun-orbit');});await run(.5);
  await yard();await press('[data-k="buy-capital-wayfarer"]');await press('[data-k="buy-capital-bastion"]');
  p.ok(await p.evaluate(()=>VB.G.credits===230000&&VB.G.flags.capitalFleet.active==='bastion'&&Object.keys(VB.G.flags.capitalFleet.owned).length===2),'two paid corvettes, no duplicate capital');
  await press('[data-k="deploy-capital-wayfarer"]');p.ok(await p.evaluate(()=>VB.G.flags.capitalFleet.active==='wayfarer'&&VB.G.credits===230000),'activate previously purchased local hull without recharging');
  await press('[data-k="close"]');await run(.4);
  for(const [index,name] of ['Wayfarer','Bastion'].entries()){
    await board();await jumpDock(name+' • your ship');
    p.ok(await p.evaluate(()=>VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.zone==='kharuun-orbit'&&VB.G.places.filter(p=>p.id==='owned-capital-berth').length===1),'one persistent mounted Kharuun berth');
    await p.shot(tag+'-'+name+'-hangar');await measure(name+' hangar');
    const points=await p.evaluate(()=>{const p=VB.G.places.find(q=>q.id==='owned-capital-berth').cap.pos;return [[0,0,15],[0,0,-5],[0,0,-30],[0,0,-48],[-9.2,0,-65]].map(a=>[p.x+a[0],p.y+a[1],p.z+a[2]]);});
    for(const pt of points)p.ok(await walk(pt),'walked actual '+name+' deck');
    await p.shot(tag+'-'+name+'-bridge');await measure(name+' bridge');
    if(index===0){await board();await jumpDock('Copper Ledger Station');await yard();await press('[data-k="deploy-capital-bastion"]');await press('[data-k="close"]');await run(.4);}
  }
  await p.evaluate(()=>VB.G.api.save());await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});await click(p.getByRole('button',{name:/continue/i}).first());await run(.4);
  p.ok(await p.evaluate(()=>VB.G.zone==='kharuun-orbit'&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.flags.capitalFleet.active==='bastion'&&VB.G.credits===230000&&VB.G.vehicles.filter(v=>v.owned).length===1&&Object.keys(VB.G.flags.capitalFleet.owned).length===2),'Continue restored Bastion berth and both owned hulls');
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
  const passage=async name=>{
    const nav=await p.evaluate(()=>VB.G.places.find(q=>q.id==='owned-capital-berth').spots.briefCapitalNav.toArray());
    p.ok(await walk(nav,'Plot a capital passage'),'walked to actual bridge navigator');await input('KeyE','act');
    const dialog=p.getByRole('dialog',{name:'Capital navigation'});await dialog.waitFor();
    const dest=dialog.getByRole('button',{name:new RegExp('Jump to '+name,'i')}),next=dialog.getByRole('button',{name:'Next',exact:true});
    for(let n=0;n<4&&!await dest.isVisible();n++){await pause(230);await click(next);}
    await click(dest);await pause(1100);await run(.4);
  };
  for(const [name,zone] of [['Elyndra','elyndra-orbit'],['Chandra','chandra-orbit'],['Habes','habes-orbit'],['Kharuun','kharuun-orbit']]){
    if(zone==='chandra-orbit'){
      // Controlled local lifecycle failure proves the rollback path without
      // overwriting save baselines or forcing a successful transition.
      await p.evaluate(async()=>{const {orbitFor}=await import('/js/universe.js');const o=orbitFor('chandra-orbit');window.realChandraLoad=o.load;window.beforePassageCraft=VB.G.vehicles.find(v=>v.owned);o.load=()=>{throw Error('controlled destination lifecycle fixture');};});
      await passage(name);
      p.ok(await p.evaluate(()=>VB.G.zone==='elyndra-orbit'&&VB.G.flags.capitalFleet.zone==='elyndra-orbit'&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.vehicles.find(v=>v.owned)===beforePassageCraft&&!VB.G.crossing),'failed destination lifecycle restored previous actual berth and original craft');
      await p.evaluate(async()=>{const {orbitFor}=await import('/js/universe.js');orbitFor('chandra-orbit').load=realChandraLoad;});
    }
    await passage(name);
    p.ok(await p.evaluate(z=>VB.G.zone===z&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.flags.capitalFleet.zone===z&&VB.G.vehicles.filter(v=>v.owned).length===1,zone),'real bridge passage to '+name);
    await measure(name+' Bastion bridge');
  }

},{w:touch?390:800,h:touch?844:450,touch,tap:touch}).catch(e=>{console.error(e);process.exit(1);});
