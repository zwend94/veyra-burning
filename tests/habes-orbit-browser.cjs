// Court state and ascent are fixtures. Chart navigation and the observation
// use the live map, HUD, Skip drive and ordinary flight controls. The
// arrival segment fixtures the inbound pose and damage, then uses real
// docking, walking and shop controls.
const assert = require('node:assert/strict');
const path = require('node:path');
const earned=process.argv.includes('earned');
require('./lib.cjs').run(async p => {
  await p.evaluate(() => {
    const {G,enter}=VB;
    enter(G.vehicles.find(v=>v.owned));
    G.api.toSpace();
  });
  await p.settleScene();
  const openChart=async()=>{
    await p.keyboard.press('KeyM');
    await p.sim(.1);
    await p.locator('canvas.chart').waitFor();
    await p.waitForTimeout(240);
  };
  const row=name=>p.locator('.places li').filter({has:p.getByText(name,{exact:true})});
  const skip=async name=>{
    await row(name).getByRole('button',{name:/skip drive/i}).click();
    assert.ok(await p.evaluate(()=>VB.G.skip),'chart starts Skip drive');
    await p.sim(4.6);
    await p.settleScene();
  };
  await openChart();
  await skip('Habes');
  let earnedChoice;
  if(earned){
    // Each interdistrict journey starts at the registered regional recovery
    // point, not a conversation coordinate. All local walking and choices
    // use ordinary input and the campaign starts with no seeded progress.
    // The initial ascent, regional starts and later surface return are declared fixtures.
    await p.evaluate(()=>VB.spawnAt('glassmere','habes'));
    await p.settleScene();
    assert.ok(await p.evaluate(()=>!VB.G.flags.habes?.step&&!VB.G.flags.habesCourt?.step));
    let district='glassmere';
    const choice=earnedChoice=async(region,label,text)=>{
      if(district!==region){
        await p.evaluate(id=>VB.spawnAt(id,'habes'),region);
        await p.settleScene();district=region;
      }
      const route=await p.evaluate(async label=>{
        const {G,P,step}=VB,{height}=await import('/js/habes-data.js'),{solid}=await import('/js/world.js'),
          {boundedGroundPath}=await import('/js/surface-path.js');
        const h=G.handles.find(q=>q.label===label&&q.zone===G.zone);
        if(!h)throw Error('Missing conversation '+label);
        const begin=[P.pos.x,P.pos.z],goal=[h.pos.x,h.pos.z],clear=(x,z)=>height(x,z)>-1&&solid(x,height(x,z)+1,z,.55,.75).length===0;
        const path=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],
          step:2,extent:Math.max(100,Math.abs(begin[0]-goal[0])/2+55,Math.abs(begin[1]-goal[1])/2+55)});
        if(!path)return {ok:false,begin,goal,prompt:B.prompt()};
        let leg=1,frames=0;
        try{
          while(leg<path.length&&frames++<8500){
            const [x,z]=path[leg],d=Math.hypot(x-P.pos.x,z-P.pos.z);
            if(d<.78){leg++;continue;}
            B.face(x,P.pos.y,z,.65);B.key('KeyW',true);step(.05);
            if(frames%30===0)await new Promise(r=>setTimeout(r,0));
          }
        }finally{B.key('KeyW',false);B.sim(.1);}
        return {ok:leg===path.length,leg,n:path.length,pos:P.pos.toArray(),prompt:B.prompt()};
      },label);
      assert.ok(route.ok,'ordinary local walk '+label+' '+JSON.stringify(route));
      assert.equal(route.prompt.replace(/^E /,''),label);
      await p.keyboard.press('KeyE');await p.sim(.15);
      const talk=p.locator('.talk');
      await talk.waitFor();await p.waitForTimeout(240);
      const next=talk.getByRole('button',{name:'Next',exact:true});
      for(let i=0;i<8&&await next.isVisible();i++){await next.click();await p.waitForTimeout(240);}
      const options=talk.locator('.opts button');
      await (text?options.filter({hasText:text}):options.first()).click();
      await talk.waitFor({state:'detached'});await p.sim(.15);
    };
    const regent='Talk to Regent Mirren Ashvale',palace='glassmere',west='aulren-terrace',east='tessivar-quay',fall='silverfall';
    for(const [region,label,text] of [[palace,regent,'Serve as an independent witness'],[palace,'The succession register'],[palace,'The public witness'],
      [palace,regent,'Open the price review'],[west,'Aulren maintenance account'],[east,'Tessivar passenger manifest'],[palace,regent,'Submit both accounts'],
      [palace,'Talk to Archivist Sena Rell'],[palace,regent,'Close the public account']])await choice(region,label,text);
    assert.equal(await p.evaluate(()=>VB.G.flags.habes.step),7);
    for(const [region,label,text] of [[palace,'Read the archive copy of the founding charter'],[fall,'Read the observatory star almanac','Copy the entry'],
      [west,'Talk to Steward Halric Aulren','Hear him out'],[east,'Talk to Lady Corvane Tessivar','Note her terms'],
      [west,'Talk to Wenna Aulren','Help them refuse in public'],[east,'Talk to Harbour master Odile Varre','Promise to look'],
      [palace,'Open the Ashvale family ledger','A third seat for the pilots']])await choice(region,label,text);
    assert.equal(await p.evaluate(()=>VB.G.flags.habesCourt.step),5);
    p.ok(true,'ordinary local walking and conversations earned both campaign stages without seeded progress (regional recovery fixtures)');
    await p.evaluate(async()=>{
      const {G,enter,step}=VB,{surfaceFor}=await import('/js/universe.js');
      enter(G.vehicles.find(v=>v.owned&&v.zone===G.zone));
      G.veh.pos.y=surfaceFor('habes').top+120;
      step(1/60);step(1/60);
    });
    await p.settleScene();
  }
  const before=await p.evaluate(earned=>{
    const {G}=VB;
    if(G.zone!=='habes-orbit'||G.mode!=='fly')throw Error('Habes Skip drive unavailable');
    if(!earned){
      G.flags.habes={step:7,evidence:15,choice:'audit'};
      G.flags.habesCourt={step:5,seen:31,marriage:'letters',pilots:'seat'};
    }
    return {credits:G.credits,heat:G.heat,hull:G.veh.hull};
  },earned);
  await p.sim(.2);
  p.ok(await p.locator('.obj.job b').textContent()==='Fleet in Review','ordinary HUD shows Fleet in Review');
  await openChart();
  const count=async()=>Number((await p.locator('canvas.chart').getAttribute('data-marks')).match(/(\d+) objectives/)[1]);
  const active=await count();
  p.ok(active>0,'orbital chart draws the court objective');
  await p.screenshot({path:earned?'tests/shots/habes-earned-objective-chart.png':'tests/shots/habes-fleet-objective-chart.png'});
  await row('Fleet in Review').getByRole('button',{name:'Set waypoint',exact:true}).click();
  p.ok(await p.evaluate(()=>VB.G.waypoint?.label==='Fleet in Review'),'nearby fleet destination is selectable as a waypoint');
  await openChart();
  await skip('Threadneedle Light');
  await openChart();
  await skip('Fleet in Review');
  p.ok(await p.evaluate(()=>VB.G.flags.habesCourt.step===5),'Skip drive leaves observation to the pilot');
  await p.shot(earned?'habes-earned-observation-approach':'habes-fleet-observation-approach');
  const after=await p.evaluate(async ()=>{
    const {G,step}=VB,{orbitFor}=await import('/js/universe.js');
    const target=orbitFor(G.zone).operations.marker().pos;
    let maxSpeed=0;
    for(let i=0;i<1200&&G.flags.habesCourt.step===5;i++){
      B.flyTo(target,.22);
      step(1/60);
      maxSpeed=Math.max(maxSpeed,G.veh.vel.length());
    }
    B.key('KeyW',false);B.key('KeyS',false);
    return {step:G.flags.habesCourt.step,credits:G.credits,heat:G.heat,hull:G.veh.hull,maxSpeed};
  });
  p.ok(after.step===6&&after.credits===before.credits&&after.heat===before.heat&&after.hull===before.hull,'ordinary flight observes the order peacefully: '+JSON.stringify(after));
  await openChart();
  p.ok(await count()===active-1,'chart clears the earned court objective');
  await p.keyboard.press('KeyM');
  await p.locator('canvas.chart').waitFor({state:'detached'});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  // Fixture the inbound pose and damaged hull. The dock, walk and
  // shared paid service below use the same controls a player uses.
  await p.evaluate(()=>{
    const {G,step}=VB;
    const dock=G.places.find(q=>q.id==='marrowlight-exchange');
    G.veh.pos.copy(dock.mouth);G.veh.pos.z+=160;G.veh.q.identity();
    G.veh.vel.set(0,0,0);G.veh.thr=0;
    G.veh.hull=G.veh.hullMax*.75;
    step(1/60);
  });
  await p.keyboard.press('KeyE');
  await p.sim(7);
  assert.ok(await p.evaluate(()=>VB.G.api.dockedAt()==='marrowlight-exchange'),'ordinary Act docks at Marrowlight');
  const approached=await p.evaluate(async ()=>{
    const {G}=VB, pilot=await PILOT;
    const counter=G.handles.find(h=>h.label==='Browse Marrowlight Passenger Stores');
    return pilot.walk(()=>counter.pos,()=>B.prompt().includes(counter.label),12);
  });
  assert.ok(approached,'ordinary walking reaches the arrival service');
  await p.shot('habes-marrowlight-arrival-store');
  await p.keyboard.press('KeyE');
  await p.sim(.15);
  const sheet=p.getByRole('dialog',{name:'Marrowlight Passenger Stores',exact:true});
  await sheet.waitFor();
  await p.waitForTimeout(240); // Respect the shared sheet’s opening input guard.
  await sheet.getByRole('button',{name:'Services',exact:true}).click();
  const repair=sheet.getByRole('button',{name:/Repair and rearm for/});
  const price=Number((await repair.textContent()).match(/(\d+) cr/)[1]);
  const wallet=await p.evaluate(()=>VB.G.credits);
  await repair.click();
  p.ok(await p.evaluate(({wallet,price})=>{
    const ship=VB.G.vehicles.find(v=>v.owned&&v.zone===VB.G.zone);
    return ship.parked&&ship.hull===ship.hullMax&&VB.G.credits===wallet-price;
  },{wallet,price}),'arrival counter performs the existing paid ship repair');
  if(earned){
    await sheet.getByRole('button',{name:'Close',exact:true}).click();
    await p.evaluate(()=>VB.spawnAt('glassmere','habes'));await p.settleScene();
    const before=await p.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp,standing:VB.G.rpg.standing.traders}));
    await earnedChoice('glassmere','Read the archive copy of the founding charter','Publish the order');
    await earnedChoice('glassmere','Convene the renewal council','Close the council');
    const result=await p.evaluate(()=>{
      const {G}=VB;const slots=Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)));
      return {court:G.flags.habesCourt,credits:G.credits,xp:G.rpg.xp,standing:G.rpg.standing.traders,
       saved:slots.find(s=>s.flags?.habesCourt?.step===8&&s.flags.habesCourt.order==='publish')};
    });
    assert.equal(result.court.step,8);assert.equal(result.court.order,'publish');assert.equal(result.credits,before.credits+2200);
    assert.equal(result.xp,before.xp+400);assert.equal(result.standing,before.standing+8);
    assert.ok(result.saved,'actual player save contains closed renewal court');assert.equal(result.saved.credits,result.credits);
    assert.equal(result.saved.rpgx.rpg.xp,result.xp);assert.equal(result.saved.rpgx.rpg.standing.traders,result.standing);
    await p.shot('habes-earned-court-closed');
    p.ok(true,'earned Court closed through ordinary local walking and dialogue; actual saved consequences (staged surface return)');
  }
  assert.equal(p.errs.length,0);
});
