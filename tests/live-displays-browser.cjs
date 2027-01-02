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
  // The actual board has exactly one added civic page. The game state is
  // staged only for this display fixture (no progress, save, or combat event
  // is simulated); ordinary approach and journal input above/below still run.
  if(process.argv.includes('bulletin')) {
    const variants=[
      {name:'occupation',joined:false,mask:0,sub:'Local notice',face:1},
      {name:'progress',joined:true,mask:3,sub:'Resistance progress',face:1},
      {name:'liberated',joined:true,mask:7,sub:'District liberated',face:1},
      {name:'rebuilding',joined:true,mask:7,arr:'watch',sub:'Local rebuilding',face:-1},
      {name:'retaken',joined:true,mask:5,lost:1,sub:'District contested',face:-1}
    ];
    await p.evaluate(()=>{const {G,cam}=VB;window.boardFixture={flags:G.flags,joined:G.joined,eye:cam.position.clone(),rotation:cam.quaternion.clone(),fov:cam.fov};});
    for(const variant of variants){
      const result=await p.evaluate(async v=>{
        const {G,cam,renderer}=VB,L=await import('/js/live-displays.js'),saved=boardFixture;
        G.flags={...saved.flags,posts:{...saved.flags.posts,halden:v.mask},turf:{arr:v.arr?{halden:v.arr}:{},lost:v.lost!==undefined?{halden:v.lost}:{}}};G.joined=v.joined;
        const d=L.displays('city').find(q=>q.id==='board:city:halden:'+v.face);
        if(!d)throw Error('missing native Halden board '+v.face);
        const pages=d.pages().filter(Boolean), kinds=pages.map(x=>x.kind), before=JSON.stringify(G.flags);
        cam.position.copy(d.pos).addScaledVector(d.n,3.8);cam.lookAt(d.pos);cam.fov=44;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        let stats,shown;
        for(let i=0;i<650;i++){L.updateLiveDisplays(.26,cam.position,{zone:'city'});stats=L.liveDisplayStats();shown=stats.pages[d.cell];if(shown?.kind==='halden-bulletin'&&shown.sub===v.sub)break;}
        VB.draw();
        return{shown,kinds,changed:before!==JSON.stringify(G.flags),draws:stats.draws,atlas:stats.atlas,registered:stats.registered,visible:stats.showing.includes(d.id),rendererDraws:renderer.info.render.calls};
      },variant);
      p.ok(result.visible&&result.shown?.sub===variant.sub&&result.draws===1&&result.atlas===1&&!result.changed, 'Rendered civic board '+variant.name+' '+JSON.stringify(result));
      p.ok(result.kinds.filter(k=>k==='halden-bulletin').length===1&&['jobs','market','notices','ways'].every(k=>result.kinds.includes(k)),'preserved existing jobs, trade, notices and destinations');
      await p.screenshot({path:'tests/shots/halden-bulletin-'+(phone?'phone':'desktop')+'-'+variant.name+'.png'});
    }
    await p.evaluate(async()=>{const {G,cam}=VB,L=await import('/js/live-displays.js'),saved=boardFixture;G.flags=saved.flags;G.joined=saved.joined;cam.position.copy(saved.eye);cam.quaternion.copy(saved.rotation);cam.fov=saved.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();L.updateLiveDisplays(.26,cam.position,{zone:'city'});delete window.boardFixture;});
  }
  const before=await p.evaluate(()=>{
    const G=VB.G, snapshot=()=>JSON.stringify({flags:G.flags,rpg:G.rpg,journal:G.journal,fleet:G.fleet,mods:G.mods,cargo:G.cargo,credits:G.credits,story:G.story,job:VB.missions.jobState()});
    const original=VB.missions.journal;window.boardJournalChecks=[];
    VB.missions.journal=function(...args){const paused=G.frozen, before=snapshot(), r=original.apply(this,args);if(paused)boardJournalChecks.push({same:before===snapshot()});return r;};
    window.boardSnapshot=snapshot;
    return {cr:G.credits,story:G.story,job:VB.missions.jobState(),flags:structuredClone(G.flags),time:G.time};
  });
  if(phone)await p.locator('#touch [data-act="act"]').tap();else await p.keyboard.press('KeyE');
  const opened=await p.evaluate(async before=>{
    const E=await import('/js/economy.js'), {syncContracts}=await import('/js/contracts.js'), G=VB.G, dt=1/60, expected=structuredClone(before.flags);
    let frames=0;while(!G.frozen&&frames<12){VB.step(dt);frames++;E.tick(expected,dt,()=>1);if(G.time%2<dt)syncContracts(Date.now(),expected);}
    const different=Object.keys({...expected,...G.flags}).filter(k=>JSON.stringify(expected[k])!==JSON.stringify(G.flags[k]));
    return {frames,different,details:different.map(k=>({key:k,before:before.flags[k],expected:expected[k],actual:G.flags[k]})),snapshot:boardSnapshot(),checks:boardJournalChecks.slice(),cr:G.credits,story:G.story,job:VB.missions.jobState(),open:VB.ui.isOpen(),frozen:G.frozen,heading:document.querySelector('.journal h2')?.textContent};
  },before);
  await p.waitForTimeout(300);
  const paused=await p.evaluate(()=>({snapshot:boardSnapshot(),checks:boardJournalChecks.slice()}));
  p.ok(opened.open&&opened.frozen&&opened.heading==='Missions'&&opened.frames>0,'ordinary prompt opens actual mission journal');
  console.log(JSON.stringify({activationFrames:opened.frames,changedFields:opened.details,journalChecks:opened.checks}));
  p.ok(opened.checks.length>0&&opened.checks.every(c=>c.same)&&opened.snapshot===paused.snapshot&&paused.checks.every(c=>c.same),'real paused journal read changes no saved mission/economy state');
  p.ok(opened.cr===before.cr&&opened.story===before.story&&JSON.stringify(opened.job)===JSON.stringify(before.job)&&opened.different.length===0,'only the exact ordinary activation-frame market/contract clock advances');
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
