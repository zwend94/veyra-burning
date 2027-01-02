// Phone-sized software browser. Seeds the prior Court result and uses the
// same ascent fixture as the desktop case. From orbit it sends touch input
// to the chart, thumb controls, Use button and commerce sheet.
const assert = require('node:assert/strict');
const verifyDispatch=process.argv.includes('dispatch');
require('./lib.cjs').run(async p => {
  await p.evaluate(() => {
    const {G,enter,step}=VB;
    enter(G.vehicles.find(v=>v.owned));
    G.api.toSpace();
    const send=(el,type,x,y,id)=>{
      const event=new Event(type,{bubbles:true,cancelable:true});
      event.changedTouches=[{identifier:id,clientX:x,clientY:y}];
      el.dispatchEvent(event);
    };
    const stick=document.getElementById('tl-stick');
    const thumb=stick.getBoundingClientRect();
    const x=thumb.left+thumb.width/2,y=thumb.top+thumb.height/2;
    const move=(dx,dy)=>send(stick,'touchmove',x+dx,y+dy,8);
    const start=()=>send(stick,'touchstart',x,y,8);
    const end=()=>send(stick,'touchend',x,y,8);
    function throttle(value) {
      const lever=document.getElementById('tl-thr'), box=lever.getBoundingClientRect();
      const lx=box.left+box.width/2,ly=box.bottom-14-value*(box.height-28);
      send(lever,'touchstart',lx,ly,5);
      step(1/60);
      send(lever,'touchend',lx,ly,5);
    }
    function fly(target,stop,speed,frames=1800) {
      const v=G.veh;
      throttle(speed);start();
      for(let i=0;i<frames&&!stop();i++){
        const d=target.clone().sub(v.pos).normalize().applyQuaternion(v.q.clone().invert());
        const yaw=Math.atan2(d.x,-d.z),pitch=-Math.asin(d.y);
        const steer=angle=>Math.sign(angle)*Math.min(1,Math.pow(Math.abs(angle)*2,.74))*46;
        move(steer(yaw),steer(pitch));
        step(1/60);
      }
      end();throttle(0);
      return stop();
    }
    function walk(points,stop) {
      start();
      for(const point of points){
        for(let i=0;i<600&&!stop();i++){
          const {P}=VB, dx=point.x-P.pos.x,dz=point.z-P.pos.z,D=Math.hypot(dx,dz);
          if(D<1)break;
          const s=Math.sin(P.camYaw),c=Math.cos(P.camYaw);
          move((c*dx-s*dz)/D*46,(s*dx+c*dz)/D*46);
          step(1/60);
        }
        if(stop())break;
      }
      end();return stop();
    }
    window.HabesTouch={fly,walk};
  });
  await p.settleScene();
  const tap=async action=>{await p.tap(`[data-act="${action}"]`);await p.sim(.15);};
  const map=async()=>{await tap('map');await p.locator('canvas.chart').waitFor();await p.waitForTimeout(240);};
  const row=name=>p.locator('.places li').filter({has:p.getByText(name,{exact:true})});
  const skip=async name=>{
    await map();
    await row(name).getByRole('button',{name:/skip drive/i}).tap();
    assert.ok(await p.evaluate(()=>VB.G.skip),`touch Skip drive to ${name}`);
    await p.sim(4.6);await p.settleScene();
  };
  await skip('Habes');
  await p.evaluate(async()=>{
    assertZone();
    function assertZone(){if(VB.G.zone!=='habes-orbit')throw Error('Habes orbit did not load');}
    VB.G.flags.habes={step:7,evidence:15,choice:'audit'};
    VB.G.flags.habesCourt={step:5,seen:31,marriage:'letters',pilots:'seat'};
    // This fixture seeds the prior completed Habes campaign but bypasses its
    // earned 1800cr reward. An untouched fresh wallet cannot buy anything.
    const {listing}=await import('/js/commerce.js'),{merchants}=await import('/js/merchants.js');
    const m=merchants().find(m=>m.name==='Marrowlight Passenger Stores');
    if(!m)throw Error('missing original registered orbital store');
    const before=listing(m.id).find(r=>r.id==='repair_kit');
    if(!before||before.ok||before.why!=='Not enough credits'||VB.G.credits!==0)throw Error('fresh wallet should not afford the hull patch kit');
    // Fund only the completed base-campaign reward; no additional progression,
    // inventory, transaction grants, or subsequent wallet changes are injected.
    VB.G.credits=1800;
  });
  await map();
  await row('Fleet in Review').getByRole('button',{name:'Set waypoint'}).tap();
  assert.equal(await p.evaluate(()=>VB.G.waypoint.label),'Fleet in Review');
  await skip('Threadneedle Light');
  await skip('Fleet in Review');
  const observed=await p.evaluate(async()=>{
    const {G}=VB,{orbitFor}=await import('/js/universe.js');
    const target=orbitFor(G.zone).operations.marker().pos;
    const {hull}=G.veh,heat=G.heat;
    const ok=HabesTouch.fly(target,()=>G.flags.habesCourt.step===6,.24);
    return {ok,hull:G.veh.hull,heat:G.heat,peaceful:G.veh.hull===hull&&G.heat===heat};
  });
  assert.ok(observed.ok&&observed.peaceful,JSON.stringify(observed));
  await p.shot('habes-orbit-touch-observation');
  await skip('Threadneedle Light');
  await skip('Marrowlight Exchange');
  const approach=await p.evaluate(()=>{
    const {G}=VB, dock=G.places.find(q=>q.id==='marrowlight-exchange');
    return HabesTouch.fly(dock.mouth,()=>B.prompt().includes('Dock at Marrowlight Exchange'),.23);
  });
  assert.ok(approach,'touch throttle and steering reach the Marrowlight docking prompt');
  await tap('act');await p.sim(7);
  assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),'marrowlight-exchange');
  const reached=await p.evaluate(()=>{
    const {G,P}=VB, counter=G.handles.find(h=>h.label==='Browse Marrowlight Passenger Stores');
    const corner=P.pos.clone();corner.z-=13;
    return HabesTouch.walk([corner,counter.pos],()=>B.prompt().includes(counter.label));
  });
  assert.ok(reached,'touch walking reached the relocated store');
  await tap('act');
  const sheet=p.getByRole('dialog',{name:'Marrowlight Passenger Stores',exact:true});
  await sheet.waitFor();await p.waitForTimeout(240);
  const before=await p.evaluate(async()=>{const {listing}=await import('/js/commerce.js'),{merchants}=await import('/js/merchants.js'),{itemCount}=await import('/js/rpg.js');
    const m=merchants().find(m=>m.name==='Marrowlight Passenger Stores'),r=listing(m.id).find(r=>r.id==='repair_kit');return {credits:VB.G.credits,itemCount:itemCount('repair_kit'),price:r.price,ok:r.ok};});
  assert.ok(before.ok&&before.credits>=before.price,'funded prior campaign can afford one actual repair kit');
  const item=sheet.getByRole('button').filter({hasText:'Hull patch kit'});assert.equal(await item.count(),1);await item.tap();
  const buy=sheet.locator('[data-k="do-buy"]');assert.equal(await buy.getAttribute('aria-disabled'),'false');
  await buy.tap();
  assert.ok(await p.evaluate(async before=>{const {itemCount}=await import('/js/rpg.js');return VB.G.credits===before.credits-before.price&&itemCount('repair_kit')===before.itemCount+1},before),'touch shop purchase debits exact price and grants exactly one kit');
  await sheet.getByRole('button',{name:'Close',exact:true}).tap();
  const walkHandle=async label=>{
    const result=await p.evaluate(async label=>{
      const {G,P}=VB,{groundAt,solid}=await import('/js/world.js'),{boundedGroundPath}=await import('/js/surface-path.js');
      const h=G.handles.filter(q=>q.zone===G.zone&&q.label===label).sort((a,b)=>a.pos.distanceToSquared(P.pos)-b.pos.distanceToSquared(P.pos))[0];
      if(!h)return {ok:false,prompt:B.prompt()};
      const floor=h.pos.y,begin=[P.pos.x,P.pos.z],goal=[h.pos.x,h.pos.z],
        clear=(x,z)=>Math.abs(groundAt(x,floor+2,z)-floor)<.06&&solid(x,floor+1,z,.5,.75).length===0;
      const path=boundedGroundPath(begin,goal,{clear,center:[(begin[0]+goal[0])/2,(begin[1]+goal[1])/2],step:2,extent:100});
      if(!path)return {ok:false,begin,goal,prompt:B.prompt()};
      const points=path.slice(1).map(([x,z])=>h.pos.clone().set(x,floor,z));
      const ok=HabesTouch.walk(points,()=>B.prompt().includes(label));
      return {ok,prompt:B.prompt(),pos:P.pos.toArray()};
    },label);
    assert.ok(result.ok,'actual touch walk '+label+' '+JSON.stringify(result));
    await tap('act');
  };
  const choose=async label=>{
    const talk=p.locator('.talk');await talk.waitFor();await p.waitForTimeout(240);
    const next=talk.getByRole('button',{name:'Next',exact:true});
    for(let i=0;i<8&&await next.isVisible();i++){await next.tap();await p.waitForTimeout(240);}
    const q=talk.locator('.opts button').filter({hasText:label});assert.equal(await q.count(),1);
    await q.tap();await p.sim(.15);await talk.waitFor({state:'detached'});
  };
  const board=async()=>{
    const boarded=await p.evaluate(extended=>{
      const {G,P}=VB, ship=G.vehicles.find(v=>v.owned&&v.parked&&v.zone===G.zone);
      const corner=extended?ship.pos.clone():P.pos.clone();if(extended)corner.x-=4.9;corner.z=ship.pos.z-13;
      const side=ship.pos.clone();side.x-=4.9;
      return HabesTouch.walk([corner,side],()=>B.prompt().includes('Board the Kestrel'));
    },verifyDispatch);
    assert.ok(boarded,'touch walking returned to the parked ship');
    await tap('act');await p.sim(4);
    assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
  };
  const dock=async(name,id)=>{
    await skip(name);
    const reached=await p.evaluate(({name,id})=>{
      const {G}=VB,dock=G.places.find(q=>q.id===id);
      return HabesTouch.fly(dock.mouth,()=>B.prompt().includes('Dock at '+name),.23);
    },{name,id});
    assert.ok(reached,'ordinary touch approach '+name);await tap('act');await p.sim(7);
    assert.equal(await p.evaluate(()=>VB.G.api.dockedAt()),id);
  };
  const currentSaved=()=>p.evaluate(()=>{
    const {G}=VB,slots=Object.keys(localStorage).filter(k=>k.startsWith('veyra-burning-2-slot')).map(k=>JSON.parse(localStorage.getItem(k)));
    const stage=G.flags.habesPassage?.stage;
    return slots.find(s=>s.flags?.habesPassage?.stage===stage&&s.credits===G.credits);
  });
  if(verifyDispatch){
    await walkHandle('Ask about Open Passage Dispatch');
    await choose('Accept: '); // one daily route offered
    const started=await p.evaluate(()=>VB.G.flags.habesPassage);
    assert.equal(started.stage,1);assert.equal((await currentSaved()).flags.habesPassage.stage,1);
    const lamp=started.day%2===0,destination=lamp?'Threadneedle Light':'The Amber Sill',destId=lamp?'threadneedle-light':'habes-ceremonial-yacht';
    await board();await skip('Public Transfer Hold');
    const hailed=await p.evaluate(async()=>{
      const {G}=VB,{orbitFor}=await import('/js/universe.js');
      const target=orbitFor(G.zone).operations.marker().pos;
      return HabesTouch.fly(target,()=>B.prompt().includes('Hail the garden shuttle for transfer'),.10);
    });
    assert.ok(hailed,'actual touch flight approaches active civilian shuttle');
    await p.sim(.6);await tap('act');
    assert.equal(await p.evaluate(()=>VB.G.flags.habesPassage.stage),2);
    assert.equal((await currentSaved()).flags.habesPassage.stage,2);
    await p.shot('habes-passage-touch-transfer');
    await dock(destination,destId);await walkHandle('Civilian dispatch receiving desk');
    assert.equal(await p.evaluate(()=>VB.G.flags.habesPassage.stage),3);
    assert.equal((await currentSaved()).flags.habesPassage.stage,3);
    await board();await dock('Marrowlight Exchange','marrowlight-exchange');
    await walkHandle('Ask about Open Passage Dispatch');
    const before=await p.evaluate(()=>({credits:VB.G.credits,xp:VB.G.rpg.xp}));await choose('File the signed receipt');
    const earned=await p.evaluate(()=>({passage:VB.G.flags.habesPassage,credits:VB.G.credits,xp:VB.G.rpg.xp,rel:VB.G.flags.rel,journal:VB.G.journal}));
    assert.equal(earned.passage.stage,4);assert.equal(earned.passage.delivered,1);
    assert.equal(earned.credits,before.credits+(lamp?210:180));assert.equal(earned.xp,before.xp+45);
    assert.ok(earned.journal.codex.includes('habes-bonded-passage'));assert.equal(earned.rel['habes-ellin'].v,6);
    const saved=await currentSaved();assert.equal(saved.rpgx.rpg.xp,earned.xp);assert.equal(saved.flags.habesPassage.delivered,1);
    await p.shot('habes-passage-touch-settled');
    // Reload the actual normal save and choose Continue, not an injected state.
    await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
    await p.getByRole('button',{name:'Continue',exact:true}).tap();
    await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:100,timeout:15000});await p.settleScene();
    const restored=await p.evaluate(()=>({passage:VB.G.flags.habesPassage,credits:VB.G.credits,xp:VB.G.rpg.xp,rel:VB.G.flags.rel,journal:VB.G.journal}));
    assert.deepEqual(restored.passage,earned.passage);assert.equal(restored.credits,earned.credits);assert.equal(restored.xp,earned.xp);
    assert.deepEqual(restored.rel['habes-ellin'],earned.rel['habes-ellin']);assert.ok(restored.journal.codex.includes('habes-bonded-passage'));
    p.ok(true,'actual touch dispatch route, signed receipt, correct payout, normal Continue and persisted outcome');
  }else{
    await board();await p.shot('habes-orbit-touch-departure');
    p.ok(true,'touch chart, observation, docking, purchase and departure completed');
  }
},{w:844,h:390,touch:true,tap:true});
