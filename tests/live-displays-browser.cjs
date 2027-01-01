// Public world displays: staged native arrivals, ordinary desktop/touch approach,
// actual journal controls, return to ordinary movement, and rendered orbital board.
const path = require('path'), { run } = require('./lib.cjs'); const phone = process.argv.includes('phone');
run(async p => {
  if(phone) await p.addScriptTag({path:path.join(__dirname,'touchbot.js')});
  await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
  await p.addScriptTag({path:path.join(__dirname,'talkkit.js')});
  await p.waitForFunction(()=>!!window.H);
  const at = await p.evaluate(async () => {
    const S = await import('/js/world-screens.js'), { placePlayer } = await import('/js/player.js'), {solid,groundAt}=await import('/js/world.js'), { G, P } = VB;
    await VB.spawnAt('halden', 'city'); for (let i = 0; i < 60 && !S.publicBoard(); i++) { B.sim(.3); await new Promise(r => setTimeout(r, 20)); }
    const b = S.publicBoard(); if (!b) return null;
    let start=null;
    for(const d of [7,5]) for(let a=0;a<Math.PI*2&&!start;a+=Math.PI/8){
      const point=r=>({x:b.pos.x+Math.cos(a)*r,z:b.pos.z+Math.sin(a)*r});
      const q=point(d),y=groundAt(q.x,b.pos.y+1,q.z);
      if(!Number.isFinite(y)||Math.abs(y-b.pos.y)>.7)continue;
      let clear=true; for(let r=d;r>=2.3&&clear;r-=.24){const t=point(r),yy=groundAt(t.x,b.pos.y+1,t.z);if(!Number.isFinite(yy)||Math.abs(yy-y)>.4||solid(t.x,yy+.92,t.z,.44,.82).length)clear=false;}
      if(clear)start={...q,y,d};
    }
    if(!start)return {place:b.place,error:'no collision-clear ordinary approach'};
    placePlayer(start.x,start.y,start.z,Math.atan2(start.x-b.pos.x,start.z-b.pos.z)); B.sim(.2);
    const before=P.pos.clone(), target=b.pos.clone(); target.y+=1;
    // The staged position is outside prompt range. Walk there with normal rendered input; no direct handler or pose changes.
    const pilot=await PILOT, ready=()=>/Read the public board/i.test(B.prompt());
    await pilot.walk(()=>target,()=>ready()||Math.hypot(P.pos.x-target.x,P.pos.z-target.z)<2.4,20);
    for(let i=0;i<24&&!ready();i++){B.face(target.x,target.y+.4,target.z,.5);B.key('KeyW',true);H.run(.1);}
    B.key('KeyW',false);B.key('ShiftLeft',false);
    return {place:b.place,credits:G.credits,moved:P.pos.distanceTo(before),d:Math.hypot(P.pos.x-b.pos.x,P.pos.z-b.pos.z),prompt:B.prompt(),uses:B.used||{},blocked:B.blocked||{}};
  });
  p.ok(at&&at.moved>1&&at.d<3.2,`ordinary collision-clear approach to public board ${JSON.stringify(at)}`);
  p.ok(/Read the public board/i.test(at?.prompt||''),'native visible public board prompt');
  if(phone)p.ok(at.uses.stick,'native touch joystick used on ordinary approach');
  await p.shot('live-board-'+(phone?'phone':'desktop'));
  const before=await p.evaluate(()=>({cr:VB.G.credits,story:VB.G.story,job:VB.missions.jobObjective()?.title||null,flags:JSON.stringify(VB.G.flags)}));
  if(phone)await p.locator('#touch [data-act="act"]').tap();else await p.keyboard.press('KeyE');
  await p.sim(.1);await p.waitForTimeout(300);
  const open=await p.evaluate(()=>({open:VB.ui.isOpen(),frozen:VB.G.frozen,heading:document.querySelector('.journal h2')?.textContent,cr:VB.G.credits,story:VB.G.story,job:VB.missions.jobObjective()?.title||null,flags:JSON.stringify(VB.G.flags)}));
  p.ok(open.open&&open.frozen&&open.heading==='Missions','ordinary prompt opens actual mission journal');
  p.ok(open.cr===before.cr&&open.story===before.story&&open.job===before.job&&open.flags===before.flags,'reading existing board changes no saved mission/economy state');
  await p.waitForTimeout(250);
  const back=p.locator('.journal').getByRole('button',{name:'Back',exact:true});if(phone)await back.tap();else await back.click();
  await p.waitForTimeout(250);
  const walk=await p.evaluate(()=>{const {G,P}=VB,a=P.pos.clone();B.key('KeyS',true);H.run(1.2);B.key('KeyS',false);return {open:VB.ui.isOpen(),frozen:!!G.frozen,moved:P.pos.distanceTo(a)};});
  p.ok(!walk.open&&!walk.frozen&&walk.moved>1,`closing hands control straight back ${JSON.stringify(walk)}`);
  const dock=await p.evaluate(async()=>{const {G,P}=VB,L=await import('/js/live-displays.js'),S=await import('/js/world-screens.js');G.story=99;G.flags.orbit=1;await VB.spawnAt('cinder','space');B.sim(1);const d=L.displays('space').find(q=>q.id==='dock:space:cinder');
    if(!d)return null;for(let i=0;i<40;i++){VB.step(.26);} const restored=L.liveDisplayStats(); VB.draw();
    return {at:d.pos.toArray().map(Math.round),eye:P.pos.toArray().map(Math.round),showing:restored.showing,pages:restored.pages,draws:restored.draws,atlas:restored.atlas,publicBoard:S.publicBoard()?.place||null};
  });
  console.log(JSON.stringify(dock));p.ok(dock?.showing.includes('dock:space:cinder')&&dock.draws===1&&dock.atlas===1,'actual Cinder arrival shows same single lease for live traffic board');
  p.ok(!dock?.showing.some(id=>id.includes('city:halden'))&&dock?.publicBoard!=='halden','previous zone board released without stale text');
  await p.shot('live-dock-'+(phone?'phone':'desktop'));
},phone?{w:844,h:390,touch:true,tap:true}:{w:1280,h:720}).catch(e=>{console.error(e);process.exit(1)});
