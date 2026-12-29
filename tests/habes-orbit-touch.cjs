// Phone-sized software browser. Seeds the prior Court result and uses the
// same ascent fixture as the desktop case. From orbit it sends touch input
// to the chart, thumb controls, Use button and commerce sheet.
const assert = require('node:assert/strict');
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
  await p.evaluate(()=>{
    assertZone();
    function assertZone(){if(VB.G.zone!=='habes-orbit')throw Error('Habes orbit did not load');}
    VB.G.flags.habes={step:7,evidence:15,choice:'audit'};
    VB.G.flags.habesCourt={step:5,seen:31,marriage:'letters',pilots:'seat'};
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
  const before=await p.evaluate(()=>VB.G.credits);
  await sheet.getByRole('button',{name:'Buy',exact:true}).last().tap();
  assert.ok(await p.evaluate(credits=>VB.G.credits<credits,before),'touch shop purchase debits credits');
  await sheet.getByRole('button',{name:'Close',exact:true}).tap();
  const boarded=await p.evaluate(()=>{
    const {G,P}=VB, ship=G.vehicles.find(v=>v.owned&&v.parked&&v.zone===G.zone);
    const corner=P.pos.clone();corner.z=ship.pos.z-13;
    const side=ship.pos.clone();side.x-=4.9;
    return HabesTouch.walk([corner,side],()=>B.prompt().includes('Board the Kestrel'));
  });
  assert.ok(boarded,'touch walking returned to the parked ship');
  await tap('act');await p.sim(4);
  assert.equal(await p.evaluate(()=>VB.G.mode),'fly');
  await p.shot('habes-orbit-touch-departure');
  p.ok(true,'touch chart, observation, docking, purchase and departure completed');
},{w:844,h:390,touch:true,tap:true});
