// The power strip in the running game: keys and taps set the same state, the allocation changes how the
// craft flies, the screen facing changes what a shot costs, and a flare breaks a missile lock.
const assert = require('node:assert/strict'), lib = require('./lib.cjs');
(async () => {
  const touch = process.argv[2] === 'phone';
  const [b, p] = await lib.open(touch ? { w: 844, h: 390, touch, tap: touch } : {});
  await p.startHalden();
  await p.evaluate(() => { VB.G.safe = false; const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); v.pos.y += 900; });
  await p.sim(.5);
  const strip = () => p.evaluate(() => { const e = document.getElementById('flightsys'); return e && !e.hidden ? e.innerText : null; });
  assert.ok(await strip(), 'strip shows while flying');
  const sys=p.locator('#flightsys-toggle'),actions=p.locator('#flight-system-actions');
  if(touch){assert.equal(await sys.getAttribute('aria-expanded'),'false');assert.equal(await actions.isVisible(),false,'touch system commands collapsed by default');}
  else assert.ok(await actions.isVisible(),'desktop system strip unchanged');
  const press=async(key,id)=>{if(touch){if(await sys.getAttribute('aria-expanded')!=='true')await sys.tap();await p.tap(`#flightsys [data-sys=${id}]`);}else await p.keyboard.press(key);await p.sim(.1);};
  const top = async () => { await p.evaluate(() => { const v = VB.G.veh; v.thr = 1; v.hand = 1; }); await p.sim(5); return p.evaluate(() => VB.G.veh.vel.length()); };
  const even = await top();
  await press('Digit1', 'eng'); assert.equal(await p.evaluate(()=>VB.G.flags.flightPower.eng),3,'one physical activation moves one pip'); await press('Digit1', 'eng'); assert.equal(await p.evaluate(()=>VB.G.flags.flightPower.eng),4);
  const fast = await top();
  assert.ok(fast > even * 1.1, `engine power raises top speed (${even} to ${fast})`);
  if (!touch) { await p.keyboard.press('Digit4'); await p.sim(.1); assert.equal((await p.evaluate(() => VB.G.flags.flightPower)).eng, 2); }
  else {const prior=await p.evaluate(()=>VB.G.flags.flightPower.wpn);await press('Digit2','wpn');assert.ok(await p.evaluate(n=>VB.G.flags.flightPower.wpn>n,prior),'ordinary opened weapons power tap');const shield=await p.evaluate(()=>VB.G.flags.flightPower.shd);await press('Digit3','shd');assert.ok(await p.evaluate(n=>VB.G.flags.flightPower.shd>n,shield),'ordinary opened shields power tap');}
  const cost = () => p.evaluate(() => { const v = VB.G.veh, V = v.pos.constructor, ahead = new V(0, 0, -1).applyQuaternion(v.q); v.shield = v.shieldMax; VB.P.hit(10, null, ahead.negate()); return v.shieldMax - v.shield; });
  const plain = await cost(); await press('KeyT', 'face'); assert.equal(await p.evaluate(()=>VB.G.flags.flightPower.face),'fore','one physical activation advances one screen facing'); const fore = await cost();
  assert.ok(fore < plain * .7, `forward screen takes less from ahead (${plain} to ${fore})`);
  // Non-axial actual hit direction is in world space, not the view. A real
  // shield spill still applies the hull resistance after the shield modifier.
  const impact=await p.evaluate(async()=>{
    const {G,P}=VB,{THREE,V3}=await import('/js/core.js'),v=G.veh,q0=v.q.clone(),h0=v.hull,s0=v.shield;
    try{
      v.q.setFromEuler(new THREE.Euler(.22,.71,.13,'YXZ'));
      const dir=V3(.23,.19,1).normalize().applyQuaternion(v.q),screen=v.D.screen??1,resist=v.D.resist??1;
      v.shield=v.shieldMax;P.hit(10,null,dir.clone());const front=v.shieldMax-v.shield;
      v.shield=v.shieldMax;P.hit(10,null,dir.clone().negate());const rear=v.shieldMax-v.shield;
      v.shield=v.shieldMax;P.hit(10,null);const unknown=v.shieldMax-v.shield;
      v.shield=2;v.hull=v.hullMax;P.hit(10,null,dir.clone());const hull=v.hullMax-v.hull;
      return {front,rear,unknown,hull,shield:v.shield,screen,resist};
    }finally{v.q.copy(q0);v.hull=h0;v.shield=s0;}
  });
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`actual directional cost ${a} expected ${b}`);
  close(impact.front,10*impact.screen*.65);close(impact.rear,10*impact.screen*1.35);close(impact.unknown,10*impact.screen);
  close(impact.hull,(10-2/(impact.screen*.65))*impact.resist);assert.equal(impact.shield,0);
  // Exercise the actual collision caller (which passes an aliased scratch
  // normal), not just an external vector. Identical angled contact, compare
  // the fore and aft screen damage with the observed collision's own damage.
  const collide=()=>p.evaluate(async()=>{
    const {G,P}=VB,{THREE,V3}=await import('/js/core.js'),W=await import('/js/world.js'),Player=await import('/js/player.js'),v=G.veh;
    const keep={pos:v.pos.clone(),q:v.q.clone(),vel:v.vel.clone(),thr:v.thr,hull:v.hull,shield:v.shield,since:P.since,last:P.lastBump};
    v.q.setFromEuler(new THREE.Euler(.12,.71,0,'YXZ'));const f=V3(0,0,-1).applyQuaternion(v.q);
    v.vel.copy(f).multiplyScalar(160);v.thr=1;v.shield=v.shieldMax;v.hull=v.hullMax;P.lastBump=-9999;G.safe=false;
    const r=v.D.r*.55,plane=v.pos.x-r*.75,box={x0:plane-100,x1:plane,y0:v.pos.y-100,y1:v.pos.y+100,z0:v.pos.z-100,z1:v.pos.z+100};
    const remove=W.addProvider(G.zone,(x,z,r,out)=>{if(x+r>=box.x0&&x-r<=box.x1&&z+r>=box.z0&&z-r<=box.z1)out.push(box);});
    const hit=P.hit;let witness=null;
    P.hit=(damage,owner,dir)=>{const before=v.shield,dot=dir&&V3(0,0,-1).applyQuaternion(v.q).dot(dir);hit(damage,owner,dir);if(!owner&&dir&&!witness)witness={damage,dot,cost:before-v.shield,screen:v.D.screen??1};};
    try{VB.step(1/60);return witness;}
    finally{P.hit=hit;remove();v.pos.copy(keep.pos);v.q.copy(keep.q);v.vel.copy(keep.vel);v.thr=keep.thr;v.hull=keep.hull;v.shield=keep.shield;P.since=keep.since;P.lastBump=keep.last;Player.sync(v);P.pos.copy(v.pos);}
  });
  const foreContact=await collide();assert.ok(foreContact&&foreContact.dot<-.2&&foreContact.dot>-.95,JSON.stringify(foreContact));close(foreContact.cost,foreContact.damage*foreContact.screen*.65);
  await press('KeyT','face');assert.equal(await p.evaluate(()=>VB.G.flags.flightPower.face),'aft');const aftContact=await collide();assert.ok(aftContact&&aftContact.dot<-.2,JSON.stringify(aftContact));close(aftContact.cost,aftContact.damage*aftContact.screen*1.35);
  console.log('actual collision screen witness',JSON.stringify({fore:foreContact,aft:aftContact,overflow:impact.hull}));

  // a homing shot coming at the craft: warned, then decoyed
  if(touch){await sys.tap();assert.equal(await actions.isVisible(),false,'close controls before missile warning');}
  await p.evaluate(async () => { const fx = await import('./js/fx.js'), v = VB.G.veh, V = v.pos.constructor; const own = VB.G.api.spawnShips('lancet', 'dominion', 1, v.pos.clone().add(new V(0, 0, 3000)), { passive: true })[0]; fx.bolt(v.pos.clone().add(new V(0, 0, 500)), new V(0, 0, -1), 20, { own, fac: 'dominion', col: 0xffffff, life: 20, home: VB.P, turn: 2, dmg: 1 }); });
  await p.sim(.2);
  assert.match(await strip(), /Missile \d+ m/);
  if(touch)assert.equal(await actions.isVisible(),false,'missile warning visible with controls collapsed');
  await p.shot('flight-systems-warning-' + (touch ? 'phone' : 'desktop'));
  await press('KeyG', 'flare');
  assert.doesNotMatch(await strip(), /Missile/);
  assert.equal(await p.evaluate(() => VB.G.veh.flares), 3);
  const saved=await p.evaluate(()=>{const value={...VB.G.flags.flightPower};VB.G.api.save();return value;});
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const next=p.getByRole('button',{name:'Continue',exact:true});await next.waitFor({timeout:15000});await p.waitForTimeout(220);await(touch?next.tap():next.click());
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:20000});await p.sim(.2);
  assert.deepEqual(await p.evaluate(()=>VB.G.flags.flightPower),saved,'ordinary Format-2 Continue restores exact power and facing');assert.equal(await strip(),null,'ordinary foot recovery does not expose flight controls');
  console.log('ok    power, screen facing, missile warning, flares and Format-2 Continue');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
