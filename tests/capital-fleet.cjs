// Manual acceptance fixture (not registered in Tier 2 until run on a supported browser).
// Browser fixture: start at an existing public shipyard with enough credits.
// Purchase, board/depart, chart and approach, dock, walk, Continue and reboard
// through actual controls. Touch variant taps real device-sized access controls;
// its pilot uses key events for walking, so physical thumb walking is deferred.
const path=require('path');
const touch=process.argv[2]==='phone',tag=touch?'capital-phone':'capital-desktop';
require('./lib.cjs').run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  const run=s=>p.sim(s,1/30), pause=ms=>p.waitForTimeout(ms);
  const press=async selector=>{await(touch?p.tap(selector):p.click(selector));await pause(230);};
  const act=async()=>{if(touch)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.18);await pause(450);};
  const map=async()=>{if(touch)await p.tap('[data-act="map"]');else await p.keyboard.press('KeyM');await run(.15);await pause(250);};
  const walk=async (goal,re='')=>p.evaluate(async([goal,re])=>{
    const {G,P}=VB, q=await PILOT, at=new P.pos.constructor(...goal);
    const stop=()=>Math.hypot(P.pos.x-at.x,P.pos.z-at.z)<(re?3:1.8)&&(!re||new RegExp(re).test(B.prompt()));
    const ok=await q.walk(()=>at,stop,100);B.key('KeyW',false);B.key('ShiftLeft',false);return ok;
  },[goal,re]);
  await p.evaluate(()=>{
    const {G}=VB;G.story=99;G.flags.orbit=1;G.flags.flown=1;G.credits=200000;VB.missions.start();
    VB.spawnAt('cinder','space');
  });
  await run(.5);
  const quality=await p.evaluate(()=>VB.G.quality);p.ok(quality===(touch?0:2),'device default quality maintained for owned berth');
  const measure=async scene=>{const m=await p.evaluate(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});const limits=touch?{draws:210,ktris:1460,geometries:550,textures:85,heapMB:260}:{draws:225,ktris:1460,geometries:540,textures:100,heapMB:245};p.ok(Object.keys(limits).every(k=>m[k]!=null&&m[k]<=limits[k]),'native capital resource ceiling '+scene+' '+JSON.stringify(m));};
  const terminal=await p.evaluate(()=>VB.G.api.terminalAt('cinder').toArray());
  p.ok(await walk(terminal,'Open the hangar'),'walked to Cinder hangar');
  await act();p.ok(await p.locator('.sheeted h2').textContent()==='Hangar','hangar opened from Act');
  await press('[data-k="tab-yard"]');await press('[data-k="buy-capital-sentinel"]');
  const owned=await p.evaluate(()=>({credits:VB.G.credits,capital:VB.G.flags.capitalFleet?.active,count:VB.G.vehicles.filter(v=>v.owned).length,owned:[...VB.G.owned],disabled:document.querySelector('[data-k="buy-capital-sentinel"]')?.disabled}));
  p.ok(owned.credits===50000&&owned.capital==='sentinel'&&owned.count===1&&owned.disabled,'purchase charged once and preserved the current small craft '+JSON.stringify(owned));
  await press('[data-k="close"]');await run(.5);
  const pad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
  p.ok(await walk(pad,'Board'),'ordinary small craft boarding prompt');
  await act();await run(4.3);
  p.ok(await p.evaluate(()=>VB.G.mode==='fly'),'departure from public shipyard');
  await map();
  const dockRow=p.locator('.places li').filter({hasText:'Sentinel • your ship'});
  p.ok(await dockRow.count()===1,'owned capital appears once on ordinary orbital chart');
  const skip=dockRow.getByRole('button',{name:/skip drive/i});
  await(touch?skip.tap():skip.click());await pause(300);
  await p.evaluate(async()=>{
    const {G}=VB;for(let i=0;i<900&&G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}
  });
  await run(.18);
  p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&!VB.G.skip&&/Dock at Sentinel/.test(B.prompt())),'chart skip arrived at actual owned dock approach');
  await p.shot(tag+'-exterior');await measure('exterior');
  await act();await run(7);
  p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'),'Act docking computer landed and disembarked on own corvette');
  await p.shot(tag+'-hangar');await measure('hangar');
  if(touch){
    // Actual touchscreen joystick events: move a short safe distance within the
    // hangar, then release. The route pilot remains useful for longer corridors.
    const box=await p.locator('#tl-stick').boundingBox(),cx=box.x+box.width*.5,cy=box.y+box.height*.55;
    const before=await p.evaluate(()=>VB.P.pos.toArray());const cdp=await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy-55}]});
    await run(.8);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    const moved=await p.evaluate(before=>Math.hypot(VB.P.pos.x-before[0],VB.P.pos.z-before[2]),before);
    p.ok(moved>.5&&moved<12,'native phone joystick walks in the owned hangar: '+moved.toFixed(2)+' m');
    await run(.3);
  }
  const points=await p.evaluate(()=>{const p=VB.caps['owned-capital-berth'].pos;return [[0,0,15],[0,0,-5],[0,0,-30],[0,0,-48],[-9.2,0,-65]].map(a=>[p.x+a[0],p.y+a[1],p.z+a[2]]);});
  for(const point of points)p.ok(await walk(point),'walked connected deck point '+point.join(','));
  p.ok(await p.evaluate(()=>VB.G.api.dockedAt()==='owned-capital-berth'),'bridge remains in owned facility');
  await p.shot(tag+'-bridge');await measure('bridge');
  const berthPoint=name=>p.evaluate(name=>VB.G.places.find(q=>q.id==='owned-capital-berth').spots[name].toArray(),name);
  // the crew bunk: walked to, prompted and used through ordinary input; it restores and saves, then the way on is unchanged
  {
    await p.evaluate(()=>{VB.P.hp=Math.max(1,Math.floor(VB.P.maxHp*.2));});
    p.ok(await walk(await berthPoint('briefCapitalBunk'),'Rest in your bunk'),'walked to the crew bunk and the prompt reads Rest in your bunk');
    await act();await pause(900);await run(.5);await pause(1600);
    p.ok(await p.evaluate(()=>VB.P.hp===VB.P.maxHp),'resting in the bunk restores health');
    await run(.3);
  }
  // Take the conn from the helm station with real keys or the thumb stick, fly, and hold position.
  const conn=async name=>{
    p.ok(await walk(await berthPoint('briefCapitalHelm'),'Take the helm'),'walked to the helm station');
    const mooredAt=()=>p.evaluate(()=>VB.G.places.find(q=>q.id==='owned-capital-berth').cap.pos.toArray());
    const before=await mooredAt();await act();await pause(300);
    p.ok(await p.locator('.helm-panel').isVisible(),'Act takes the helm and shows the helm instruments');
    if(touch){
      const box=await p.locator('#tl-stick').boundingBox(),cx=box.x+box.width*.5,cy=box.y+box.height*.55;
      const cdp=await p.context().newCDPSession(p),at=(x,y)=>[{x,y}];
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(cx,cy)});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(cx+30,cy-55)});
      await run(5);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    }else{
      await p.keyboard.down('KeyW');await run(3);await p.keyboard.up('KeyW');
      await p.keyboard.down('KeyD');await run(2);await p.keyboard.up('KeyD');
    }
    await run(4);await p.shot(tag+'-'+name);await measure(name);
    const readout=await p.locator('.helm-panel').textContent();
    // Touch taps the button; on desktop the pointer is captured for looking, so E holds position.
    if(touch)await press('.helm-panel button:has-text("Hold position")');else await p.keyboard.press('KeyE');await run(.6);await pause(250);
    const after=await mooredAt();
    p.ok(Math.hypot(after[0]-before[0],after[2]-before[2])>30,'the ship flew under '+(touch?'the thumb stick':'W and D')+': '+Math.hypot(after[0]-before[0],after[2]-before[2]).toFixed(0)+' m ('+readout.replace(/\s+/g,' ').slice(0,90)+')');
    p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.vehicles.filter(v=>v.owned).length===1&&VB.G.vehicles.find(v=>v.owned).pos.distanceTo(VB.G.places.find(q=>q.id==='owned-capital-berth').cap.pos)<200),'holding station returns the pilot aboard with the docked craft carried along');
    return after;
  };
  const navigation=async destination=>{
    p.ok(await walk(await berthPoint('briefCapitalNav'),'Plot a capital passage'),'walked to real navigation console');
    await act();const dialog=p.getByRole('dialog',{name:'Capital navigation'});
    await dialog.waitFor();const button=dialog.getByRole('button',{name:new RegExp('Jump to '+destination,'i')});
    const next=dialog.getByRole('button',{name:'Next',exact:true});
    for(let i=0;i<4&&!await button.isVisible();i++){await pause(230);if(touch)await next.tap();else await next.click();}
    await(touch?button.tap():button.click());await pause(1100);await run(.5);
  };
  await p.evaluate(()=>{window.capitalCarried=VB.G.vehicles.find(v=>v.owned);capitalCarried.hull*=.61;capitalCarried.missiles=Math.max(0,capitalCarried.missiles-1);window.carriedCondition=[capitalCarried.hull,capitalCarried.missiles];});
  await navigation('Kharuun');
  p.ok(await p.evaluate(()=>VB.G.zone==='kharuun-orbit'&&VB.G.api.dockedAt()==='owned-capital-berth'&&VB.G.flags.capitalFleet.zone==='kharuun-orbit'&&capitalCarried===VB.G.vehicles.find(v=>v.owned)&&capitalCarried.hull===carriedCondition[0]&&capitalCarried.missiles===carriedCondition[1]&&VB.G.vehicles.filter(v=>v.owned).length===1),'bridge jump carried the original parked craft and condition into Kharuun');
  await p.shot(tag+'-kharuun-bridge');await measure('kharuun-bridge');
  // The deck plan marks the helm (key 0 or the Deck button); the walk there ends at its prompt.
  if(touch)await p.tap('[data-act="deck"]');else await p.keyboard.press('Digit0');await run(.15);await pause(400);
  const plan=p.getByRole('dialog',{name:'Deck plan'});await plan.waitFor();
  await(touch?plan.getByRole('button',{name:'Helm',exact:true}).tap():plan.getByRole('button',{name:'Helm',exact:true}).click());await pause(250);
  p.ok(/Marked: Helm/.test(await plan.textContent()),'deck plan marks the helm as a destination');
  await p.shot(tag+'-deck-plan');const closePlan=plan.getByRole('button',{name:'Close',exact:true});await(touch?closePlan.tap():closePlan.click());await pause(250);await run(.3);
  const mooredAt=()=>p.evaluate(()=>VB.G.places.find(q=>q.id==='owned-capital-berth').cap.pos.toArray());
  const after=await conn('flight');
  await p.evaluate(()=>VB.G.api.save());await p.reload();
  await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{timeout:90000,polling:100});
  const continueButton=p.getByRole('button',{name:/continue/i}).first();await(touch?continueButton.tap():continueButton.click());await pause(350);await run(.5);
  const loaded=await p.evaluate(()=>({mode:VB.G.mode,dock:VB.G.api.dockedAt(),credit:VB.G.credits,capital:VB.G.flags.capitalFleet?.active,count:VB.G.vehicles.filter(v=>v.owned).length}));
  const kept=await mooredAt();
  p.ok(Math.hypot(kept[0]-after[0],kept[2]-after[2])<2,'Continue restores the ship where the helm left it');
  p.ok(loaded.mode==='foot'&&await p.evaluate(()=>VB.G.zone==='kharuun-orbit')&&loaded.dock==='owned-capital-berth'&&loaded.credit===50000&&loaded.capital==='sentinel'&&loaded.count===1,'Continue restores the private berth and one small craft '+JSON.stringify(loaded));
  await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.addScriptTag({path:path.join(__dirname,'pilot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});
  await navigation('Veyra');
  p.ok(await p.evaluate(()=>VB.G.zone==='space'&&VB.G.api.dockedAt()==='owned-capital-berth'&&!VB.G.flags.capitalFleet.zone),'returned aboard the corvette to Veyra using its bridge');
  await conn('home-flight');
  const nextPad=await p.evaluate(()=>VB.G.vehicles.find(v=>v.owned).pos.toArray());
  p.ok(await walk(nextPad,'Board'),'board from owned corvette');
  await act();await run(4.3);
  p.ok(await p.evaluate(()=>VB.G.mode==='fly'&&VB.G.veh?.owned),'normal departure from corvette');
  // Back aboard where the ship now stands: the chart finds her and the docking computer lands.
  // Far enough out for the chart to offer the skip drive home.
  if(touch)await p.evaluate(()=>{B.inp.my=1;B.key('ShiftLeft',true);});else{await p.keyboard.down('KeyW');await p.keyboard.down('ShiftLeft');}
  await run(14);
  if(touch)await p.evaluate(()=>{B.inp.my=0;B.key('ShiftLeft',false);});else{await p.keyboard.up('KeyW');await p.keyboard.up('ShiftLeft');}
  await run(.5);await map();
  const again=p.locator('.places li').filter({hasText:'Sentinel • your ship'}).getByRole('button',{name:/skip drive/i});
  await(touch?again.tap():again.click());await pause(300);
  await p.evaluate(async()=>{const {G}=VB;for(let i=0;i<900&&G.skip;i++){VB.step(1/60);if(i%30===0)await new Promise(r=>setTimeout(r,0));}});
  await run(.18);
  p.ok(await p.evaluate(()=>!VB.G.skip&&/Dock at Sentinel/.test(B.prompt())),'chart finds the moved ship and offers docking');
  await act();await run(7);
  p.ok(await p.evaluate(()=>VB.G.mode==='foot'&&VB.G.api.dockedAt()==='owned-capital-berth'),'small craft docks in the hangar of the moved ship');
  await p.shot(tag+'-redocked');
  const cleanup=await p.evaluate(()=>{
    // Explicit zone fixture for lifecycle only, not a natural transition.
    VB.setZone('city');return !VB.caps['owned-capital-berth']&&!VB.G.places.some(p=>p.id==='owned-capital-berth');
  });
  p.ok(cleanup,'zone unload cleared berth geometry and place');
},{w:touch?390:800,h:touch?844:450,touch,tap:touch}).catch(e=>{console.log(e);process.exit(1);});
