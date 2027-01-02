// One actual-input circuit through front express lifts, inhabited rooms and
// shared activities; initial station placement is the only pose fixture.
// Phone mode uses actual touch on action/sheet controls (pilot keyboard
// locomotion); native touch steering is independently in zenith-express.
const phone=process.argv.includes('phone'),path=require('path'),{run}=require('./lib.cjs');
run(async p=>{
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.evaluate(async()=>{
    VB.G.story=99;VB.missions.start();VB.G.flags.orbit=1;VB.G.credits=10000;VB.spawnAt('zenith','space');
    const {placePlayer}=await import('/js/player.js'),{zenithPoint}=await import('/js/zenith.js'),at=zenithPoint('marketGate');placePlayer(at.x,at.y,at.z,0);B.sim(.3);
  });
  const walk=async(point,re='')=>p.evaluate(async([point,re])=>{
    const {zenithPoint}=await import('/js/zenith.js'),{boundedGroundPath}=await import('/js/surface-path.js'),{groundAt,solid}=await import('/js/world.js');
    const c=VB.caps.zenith.pos,at=Array.isArray(point)?c.clone().add(c.clone().set(...point)):zenithPoint(point),start=VB.P.pos.clone().sub(c),end=at.clone().sub(c),y=at.y;
    const clear=(x,z)=>Math.abs(x)<43&&z>-85&&z<16&&groundAt(c.x+x,y+.5,c.z+z,.1)===y&&!solid(c.x+x,y+1,c.z+z,.45,.8).length;
    const route=boundedGroundPath([start.x,start.z],[end.x,end.z],{clear,center:[0,-36],step:2,extent:90});if(!route)return false;
    const q=await PILOT;
    for(const [i,[x,z]] of route.entries()){
      const target=at.clone().set(c.x+x,y,c.z+z),last=i===route.length-1;
      const ok=await q.walk(()=>target,()=>Math.hypot(VB.P.pos.x-target.x,VB.P.pos.z-target.z)<(last&&re?2.8:.85)&&(!last||!re||new RegExp(re,'i').test(B.prompt())),150);
      B.key('KeyW',false);B.key('ShiftLeft',false);if(!ok)return false;
    }return VB.G.mode==='foot'&&VB.G.api.placeAt(VB.P.pos)?.id==='zenith';
  },[point,re]);
  const press=async sel=>{await(phone?p.tap(sel):p.click(sel));await p.waitForTimeout(250);};
  const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await p.waitForTimeout(280);};
  const lift=async(from,to,name)=>{
    p.ok(await walk('hub-'+from+'-front','entrance express lift'),'walked to front bank '+from);await act();
    const d=p.getByRole('dialog',{name:'Zenith Express Lift'});await d.waitFor({timeout:5000});
    const next=d.getByRole('button',{name:'Next',exact:true});if(await next.isVisible())await(phone?next.tap():next.click());
    const b=d.getByText(name,{exact:true});await b.waitFor({timeout:5000});await(phone?b.tap():b.click());await p.sim(.35);
    p.ok(await p.evaluate(async id=>{const {zenithPoint}=await import('/js/zenith.js'),v=zenithPoint('hub-'+id+'-front');return Math.abs(VB.P.pos.y-v.y-1.1)<.5;},to),'arrived '+to);
  };
  async function attraction(point,prompt,title,tab){
    p.ok(await walk(point,prompt),'walked through room to '+point);await act();
    await p.getByRole('dialog',{name:title,exact:true}).waitFor({timeout:5000});p.ok(true,'opened '+title);
    if(tab)p.ok(await p.locator('[data-k="tab-'+tab+'"][aria-pressed="true"]').count()===1,'right initial activity tab '+tab);
    await p.shot('zenith-pavilions-'+(phone?'phone-':'desktop-')+point);
  }
  if(process.argv.includes('landmarks')){
    await lift('exchange','undercurrent','The Undercurrent');
    await attraction('landmark-copper-scale','Copper Scale market board','Spindle market board');await press('[data-k="close"]');
    await lift('undercurrent','meridian','The Meridian');
    await attraction('landmark-meridian-undertow','Meridian Undertow table','Undertow');await press('[data-k="close"]');
    await lift('meridian','crown','The Crown');
    p.ok(await walk('landmark-crown-concierge','Crown residence concierge'),'walked to actual residence concierge');await act();
    p.ok(await p.evaluate(async()=>{const {zenithPoint}=await import('/js/zenith.js');return VB.G.waypoint?.pos.distanceTo(zenithPoint('suite'))<.1;}),'concierge sets actual suite waypoint');
    await lift('crown','grand','The Grand Concourse');
    p.ok(await walk('landmark-grand-atlas-relay','Grand Atlas navigation'),'walked to actual Atlas landmark');await act();
    const map=p.getByRole('dialog',{name:'Map',exact:true});await map.waitFor({timeout:5000});
    const row=map.getByText('Expedition contracts',{exact:true});await row.waitFor({timeout:5000});await(phone?row.tap():row.click());
    p.ok(await map.getByText('Follow The Grand Concourse public aisle and room entrance.',{exact:true}).count()>0,'actual collision-aware station map steps');
    await p.shot('zenith-landmark-map-'+(phone?'phone':'desktop'));
    const close=map.getByRole('button',{name:'Close',exact:true});await(phone?close.tap():close.click());await p.sim(.2);
    await lift('grand','exchange','The Exchange');
    await attraction('landmark-exchange-shipyard','Civil shipyard display','Hangar','fleet');await press('[data-k="close"]');
    return;
  }
  await lift('exchange','undercurrent','The Undercurrent');
  await attraction('pavilion-market-pack','Browse Undercurrent Provisions','Undercurrent Provisions');
  const oldCredits=await p.evaluate(()=>VB.G.credits);await press('[data-k="row-steam_bun"]');await press('[data-k="do-buy"]');
  p.ok(await p.evaluate(cr=>VB.G.credits<cr,oldCredits),'new market uses real credits');
  await press('[data-k="close"]');
  await lift('undercurrent','meridian','The Meridian');
  await attraction('pavilion-arcade-table','Skyway slalom arcade','Zenith entertainment lounge','racing');await press('[data-k="close"]');
  await lift('meridian','crown','The Crown');
  await attraction('pavilion-suite-gallery','Browse Jade Salon','Jade Salon');await press('[data-k="close"]');
  await lift('crown','grand','The Grand Concourse');
  await attraction('pavilion-grand-reflex','Holographic reflex arena','Zenith entertainment lounge','targets');await press('[data-k="close"]');
  const exhibit=await p.evaluate(async()=>{const {EXHIBITS,exhibitApproach}=await import('/js/zenith-exhibits.js'),e=EXHIBITS.find(e=>e.id==='listener-hall');return {title:e.title,point:exhibitApproach(e)};});
  const before=await p.evaluate(()=>JSON.stringify([VB.G.flags.hush,VB.G.credits]));
  p.ok(await walk(exhibit.point,'Inspect '+exhibit.title),'walked to actual Listener collection');await act();
  const dialog=p.getByRole('dialog',{name:exhibit.title,exact:true});await dialog.waitFor({timeout:5000});await dialog.getByText('Registered identifier: listener-hall',{exact:true}).waitFor({timeout:5000});
  p.ok(await p.evaluate(s=>s===JSON.stringify([VB.G.flags.hush,VB.G.credits]),before),'educational exhibit has no Hush or credit shortcut');await p.shot('zenith-listener-exhibit-'+(phone?'phone':'desktop'));await press('[data-k="close"]');
  await lift('grand','exchange','The Exchange');
  await attraction('pavilion-flight-bench','Flight trainer','Zenith entertainment lounge','flight');await press('[data-k="close"]');
},{w:phone?844:1280,h:phone?390:800,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
