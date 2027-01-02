// Ordinary Anchorage tower desktop/touch route with real modal choices and
// supported roof call. Only initial district and campaign checkpoint are staged.
const path=require('node:path'),phone=process.argv.includes('phone');
require('./lib.cjs').run(async p=>{
  const run=s=>p.sim(s,1/30),wait=ms=>p.waitForTimeout(ms);
  const press=async locator=>{await(phone?locator.tap({timeout:10000}):locator.click({timeout:10000}));await wait(180);await run(.15);};
  const install=async(reload=false)=>{
    if(reload){await p.addScriptTag({path:path.join(__dirname,'bot.js')});await p.waitForFunction(()=>B.inp,null,{polling:50});}
    if(phone)await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
    await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
    await p.evaluate(async()=>{window.T=await import('/js/towers.js');window.TP=await import('/js/tower-plan.js');});
  };
  const focus=async()=>{
    await p.waitForFunction(()=>!VB.ui.isOpen()&&!VB.G.frozen,null,{polling:50,timeout:8000});
    if(!phone&&!(await p.evaluate(()=>document.pointerLockElement===document.querySelector('#view')))){
      await p.locator('#view').click({timeout:10000});await run(.1);
    }
  };
  const act=async()=>{if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await run(.2);await wait(350);await run(.3);};
  const choose=async re=>{
    for(let i=0;i<20;i++){
      const opts=p.locator('.talk button.opt').filter({hasText:re});
      if(await opts.first().isVisible()){await press(opts.first());await wait(300);await run(.4);return;}
      const next=p.locator('.talk button.next');
      if(await next.isVisible())await press(next);else await wait(100);
    }
    throw Error('choice not offered '+re);
  };
  const close=async()=>{
    for(let i=0;i<12;i++){
      const open=await p.evaluate(()=>VB.ui.isOpen()||[...document.querySelectorAll('.sheeted')].some(e=>!e.hidden&&e.offsetParent));
      if(!open)break;
      const visible=p.getByRole('button',{name:/^(Close|Leave|Done)$/}).filter({visible:true});
      if(await visible.count())await press(visible.first());
      else if(!phone){await p.keyboard.press('Escape');await run(.1);await wait(200);}
      else throw Error('no visible ordinary mobile close button');
    }
    await focus();
  };
  const state=()=>p.go(()=>({floor:T.currentFloor(),pos:VB.P.body.p.toArray(),mode:VB.G.mode,credits:VB.G.credits,floors:VB.G.places.filter(q=>q.towerFloor).length,frozen:VB.G.frozen,prompt:B.prompt()}));
  const shot=async name=>{await p.shot('anchorage-tower-'+(phone?'touch':'desktop')+'-'+name);};
  const measure=async name=>{
    const q=await p.go(()=>{VB.draw();const i=VB.renderer.info;return {draws:i.render.calls,ktris:Math.round(i.render.triangles/1000),geometries:i.memory.geometries,textures:i.memory.textures,heap:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};});
    const lim=phone?{draws:210,ktris:1460,geometries:550,textures:85,heap:260}:{draws:225,ktris:1460,geometries:540,textures:100,heap:245};
    p.ok(Object.keys(lim).every(k=>q[k]!=null&&q[k]<=lim[k]),'unchanged resource ceilings '+name+' '+JSON.stringify(q));await shot(name);
  };
  const approach=async(kind,re,max=90)=>{
    await focus();
    const result=await p.go(async([kind,source,max])=>{
      const {P,G}=VB,pilot=await PILOT,re=new RegExp(source,'i');
      const target=()=>{
        if(kind==='street')return TP.TOWERS.get('anchorage-control').door.front;
        if(kind==='craft'){const v=G.vehicles.find(q=>q.owned&&q.zone==='city'&&q.parked&&Math.abs(q.pos.y-72)<15);if(v)return {x:v.pos.x,y:v.pos.y-v.D.rest,z:v.pos.z};}
        if(kind==='roofdown'||kind==='roofcall'){return G.handles.find(h=>re.test(h.label))?.pos;}
        return T.floorRoom()?.uses.find(u=>new RegExp(kind,'i').test(typeof u.label==='function'?u.label():u.label))?.pos;
      };
      const dest=target();if(!dest)throw Error('missing actual handle '+kind);
      const ok=()=>re.test(B.prompt().replace(/\s+/g,' ').trim()),original=B.face;
      B.face=(x,y,z)=>{const dx=x-P.pos.x,dz=z-P.pos.z,error=B.ang(P.camYaw,Math.atan2(-dx,-dz));B.look(-error/(.0022*G.sens),0);return Math.abs(error);};
      try{await pilot.walk(target,ok,max);}finally{B.face=original;B.key('KeyW',false);B.key('ShiftLeft',false);}
      return {ok:ok(),prompt:B.prompt(),body:P.body.p.toArray(),target:[dest.x,dest.y,dest.z],floor:T.currentFloor(),frozen:G.frozen};
    },[kind,re.source,max]);
    p.ok(result.ok,'ordinary approach '+kind+' '+JSON.stringify(result));if(!result.ok){await shot('blocked-'+kind.replace(/[^a-z]/gi,''));throw Error('ordinary route blocked '+kind);}
  };
  const use=async(kind,re,max)=>{await approach(kind,re,max);await act();};
  const lift=async re=>{await use('Call the lift',/Call the lift/,90);await choose(re);await wait(750);await run(.5);};
  await install();
  await p.evaluate(()=>{VB.G.story=2;VB.G.joined=true;VB.G.credits=5000;VB.spawnAt('anchorage');});await run(1);
  await use('street',/Go into The Anchorage Control Tower/,180);await wait(750);await run(.4);
  await use('Speak to arrivals',/Speak to arrivals/);await choose(/Go on/);await close();
  let r=await state();p.ok(r.floor==='anchorage-control-lobby'&&r.floors===1,'ordinary street approach enters one streamed lobby');await measure('lobby');
  await lift(/Exchange/);
  await use('Browse Berth Seven Chandlery',/Browse Berth Seven Chandlery/);
  r=await state();p.ok(r.floor==='anchorage-control-exchange'&&r.floors===1&&await p.locator('.shop').isVisible(),'lift mounts exchange and existing Chandlery');
  await press(p.locator('[data-k="row-boost_charge"]'));await press(p.locator('[data-k="do-buy"]'));await close();
  const bought=await p.evaluate(async()=>({count:(await import('/js/rpg.js')).itemCount('boost_charge'),credits:VB.G.credits}));
  p.ok(bought.count>0&&bought.credits<5000,'ordinary Chandlery purchase changes actual inventory and economy');await measure('exchange');
  const before=await p.evaluate(()=>{VB.G.api.save();return {credits:VB.G.credits,last:VB.G.last,cargo:JSON.stringify(VB.G.cargo)};});
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  await press(p.getByRole('button',{name:/^Continue/}).first());await wait(400);await run(.8);await install(true);
  r=await p.go(()=>({floor:T.currentFloor(),floors:VB.G.places.filter(q=>q.towerFloor).length,last:VB.G.last,credits:VB.G.credits,cargo:JSON.stringify(VB.G.cargo),y:VB.P.body.p.y}));
  p.ok(r.floor===null&&r.floors===0&&Math.abs(r.y-30)<2&&r.last==='anchorage'&&r.credits===before.credits&&r.cargo===before.cargo,'upstairs save resumes on original Anchorage deck with transaction state intact');
  await use('street',/Go into The Anchorage Control Tower/,180);await wait(750);await run(.4);
  await lift(/Flight Services/);await use('Open the connected-world chart',/Open the connected-world chart/);
  p.ok(await p.locator('.map').isVisible(),'ordinary connected-world chart opens');await close();
  await use('Arrange a freight passage',/Arrange a freight passage/);
  p.ok(await p.locator('.sheet').isVisible(),'ordinary freight contract sheet opens');await close();
  r=await state();p.ok(r.floor==='anchorage-control-operations'&&r.floors===1&&!r.frozen,'both services release their modal and return ordinary controls');await measure('services');
  await lift(/Aviation Lounge/);
  const wall=await p.go(()=>{const P=VB.P,before=P.pos.x;B.face(before+20,P.pos.y,P.pos.z);B.key('KeyW',true);B.sim(.8);B.key('KeyW',false);B.sim(.1);return P.pos.x<before+2.5;});
  p.ok(wall,'exterior wall blocks ordinary lounge movement');
  await use('Start a table activity',/Start a table activity/);p.ok(await p.locator('.sheeted').isVisible(),'lounge starts existing table activity');await close();
  r=await state();p.ok(r.floor==='anchorage-control-lounge'&&r.floors===1,'aviation lounge has only one mounted floor');await measure('lounge');
  await lift(/Aviation terrace/);await wait(500);await run(.5);
  r=await state();p.ok(r.floor===null&&r.floors===0&&Math.abs(r.pos[1]-71.6)<.7,'actual crown supports player and releases virtual floor');
  await use('roofdown',/Take the roof lift down/);await choose(/Aviation Lounge/);await wait(700);await run(.5);
  r=await state();p.ok(r.floor==='anchorage-control-lounge'&&r.floors===1,'ordinary roof lift returns to the lounge');
  await lift(/Aviation terrace/);await wait(500);await run(.5);
  const unsafe=await p.go(()=>{const t=TP.TOWERS.get('anchorage-control');return VB.G.api.callPublicCraftAt(t.x+30,TP.roofY(t),t.z);});
  p.ok(unsafe===false,'public craft call rejects unsupported roof footprint');
  await use('roofcall',/Call your spacecraft to the terrace/,40);await run(7);
  r=await p.go(()=>{const g=VB.G,t=TP.TOWERS.get('anchorage-control'),v=g.vehicles.find(q=>q.owned&&q.zone==='city'&&q.parked&&Math.abs(q.pos.y-72)<15);return {craft:v?.D.name,position:v?.pos.toArray(),target:[t.x,t.z-1],same:v?g.vehicles.filter(q=>q===v).length:0};});
  p.ok(r.craft&&r.same===1&&Math.hypot(r.position[0]-r.target[0],r.position[2]-r.target[1])<.1,'eligible owned spacecraft lands exactly on supported crown without duplicate');
  await use('craft',/Board/,30);await run(.4);
  r=await state();p.ok(r.mode==='fly'&&r.floors===0,'ordinary roof boarding enters actual spacecraft and leaves transient tower released');
  if(phone)p.ok(await p.evaluate(()=>B.used.stick>0),'ordinary coarse touch used visible joystick');
  await measure('roof');
  // The ordinary roof route creates the actual Anchorage checkpoint actors.
  // Exercise the scoped render teardown on those exact actors after all
  // unmodified gameplay and budget assertions, without advancing simulation.
  const guardWitness=await p.go(async()=>{
    const L=await import('/js/liberation.js'),g=VB.G;
    const post=L.postList().find(q=>q.town==='anchorage'&&q.kind==='checkpoint');
    const guards=post?.guards||[], zone=g.zone;
    const snapshot=()=>JSON.stringify(guards.map(e=>[e.id,e.type,e.alive,e.hull,e.guard,e.faction,e.alert,e.post,e.group.position.toArray()]));
    const inspect=()=>guards.map(e=>{
      let casters=0,proxies=0;
      e.group.traverseVisible(m=>{if(m.isMesh&&m.castShadow)casters++;});
      e.group.traverse(m=>{if(m.name==='namedRigShadow')proxies++;});
      return {id:e.id,type:e.type,casters,proxies,alive:e.alive};
    });
    const before=snapshot(),active=inspect();
    let retired,returned,hiddenRemoved=false,hiddenRestored=false;
    try{
      g.zone='space';L.preparePostGuardShadows();retired=inspect();
    }finally{g.zone=zone;L.preparePostGuardShadows();}
    returned=inspect();
    const first=guards[0];
    if(first){const visible=first.group.visible;
      try{first.group.visible=false;L.preparePostGuardShadows();hiddenRemoved=!first.group.getObjectByName('namedRigShadow');}
      finally{first.group.visible=visible;L.preparePostGuardShadows();}
      hiddenRestored=!!first.group.getObjectByName('namedRigShadow');
    }
    return {active,retired,returned,after:inspect(),hiddenRemoved,hiddenRestored,unchanged:before===snapshot()};
  });
  console.log('ANCHORAGE_GUARD_SHADOW_LIFECYCLE',JSON.stringify(guardWitness));
  const one=a=>a.length===3&&a.every(x=>x.alive&&x.casters===1&&x.proxies===1);
  p.ok(one(guardWitness.active)&&one(guardWitness.returned)&&one(guardWitness.after)
    &&guardWitness.retired.length===3&&guardWitness.retired.every(x=>x.proxies===0&&x.casters>2)
    &&guardWitness.hiddenRemoved&&guardWitness.hiddenRestored&&guardWitness.unchanged,
    'exact ordinary Anchorage guards retain original identities and combat state; one posed caster per guard and repeat-safe render-only teardown');

},{w:phone?844:1280,h:phone?390:720,touch:phone,tap:phone}).catch(e=>{console.error(e);process.exitCode=1;});
