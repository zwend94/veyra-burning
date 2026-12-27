// Budgets for a phone-sized and a desktop-sized screen: draw calls, triangles, GPU objects and JS heap. node tests/budget.cjs [phone|desktop]
// Two runs one after the other: phone (844x390, touch, quality 0) and desktop (960x540, quality 2).
// Scenes: a street-level view across every city district, then a flying skyline and an orbit (as gfx.cjs).
// LIMITS are measured ceilings, about 20% above the worst scene of each run. They stop growth. They are not proof of phone frame rate: no real phone was used.
const LIMITS = {
  phone: { draws: 210, ktris: 1460, geometries: 550, textures: 85, heapMB: 260 }, // worst measured: 168, 1214, 457, 68, 215
  desktop: { draws: 225, ktris: 1460, geometries: 540, textures: 100, heapMB: 245 }, // worst measured: 185, 1214, 444, 82, 202
};
const KEYS = ['draws', 'ktris', 'geometries', 'textures', 'heapMB'];
const PASSES = [['phone', { w: 844, h: 390, touch: true }, 0], ['desktop', { w: 960, h: 540 }, 2]];
const STREET = { t: .04, off: [40, 5, 45], at: [-20, 6, -20] }; // as gfx.cjs 'halden-noon'
const FLY = [ // as gfx.cjs 'skyline-dusk' and 'orbit'
  ['skyline-dusk', 'halden', .24, [420, 260, 700], [-900, 60, -900]],
  ['orbit', 'cinder', .4, [520, 160, 700], [0, 0, 0]],
  ['kharuun-orbit', 'dry-measure', .36, [480, 145, 690], [0, 0, 0]],
  ['copper-ledger-orbit', 'copper-ledger', .36, [480, 145, 690], [0, 0, 0]],
  ['chandra-parallax-orbit', 'chandra-parallax', .36, [480,145,690], [0,0,0]],
  ['chandra-observatory-orbit', 'chandra-commonwater-observatory', .36, [480,145,690], [0,0,0]],
  ['chandra-surface', 'chandra-votive', .06, [210,130,175], [0,2,-35]],
  ['habes-orbit', 'marrowlight-exchange', .36, [480, 145, 690], [0,0,0]],
  ['habes-surface', 'glassmere', .06, [210, 130, 175], [0, 2, -35]],
  ['sundial-orbit', 'sundial-works', .36, [480, 145, 690], [0, 0, 0]],
  ['spindle', 'cinder', .4, [-1000, 760, 3990], [-1000, 720, 3590]], // the market row on the Spindle's +z side; offsets are from Cinder Dock
];
const fs = require('fs'), path = require('path'), { open } = require('./lib.cjs');

// Sets up one view in the page, draws it once and returns its numbers. The steps are those of gfx.cjs.
const view = (p, place, t, off, at, fly) => p.evaluate(async ([place, t, off, at, fly, diagnose]) => {
  const { G, P, cam, env, renderer } = VB; if (G.mode === 'fly') G.mode = 'foot';
  VB.spawnAt(place); env.t = t; env.force = 0; for (let i = 0; i < 25; i++) VB.step(1 / 30);
  const pl = G.places.find(q => q.id === place), o = pl.cap && fly ? pl.pos : pl, V = P.pos.constructor, v = G.vehicles.find(v => v.owned);
  const eye = new V(o.x + off[0], o.y + off[1], o.z + off[2]), look = new V(o.x + at[0], o.y + at[1], o.z + at[2]);
  if (fly) { VB.enter(v); G.mode = 'fly'; v.pos.copy(eye); const m = v.group.matrixWorld.clone().lookAt(eye, look, new V(0, 1, 0)); v.q.setFromRotationMatrix(m); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; for (let i = 0; i < 40; i++) VB.step(1 / 30); }
  env.t = t; VB.step(1 / 60);
  if (!fly) { cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(); const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V(), .1); }
  // Opt-in draw-dispatch profile at the existing Stillwater view. Counts actual
  // renderer.info increments, including shadow submissions and composer passes;
  // no extra frame, changed camera, disabled scene element or relaxed assertion.
  const direct = renderer.renderBufferDirect, breakdown = new Map();
  if (diagnose) {
    const { roots } = await import('/js/world.js');
    const tags = new Map(Object.entries(roots).map(([id,group])=>[group,'zone:'+id]));
    for (const pl of G.places) if(pl.group)tags.set(pl.group,'place:'+pl.id);
    for (const [id,npc] of Object.entries(G.npcs)) if(npc.group)tags.set(npc.group,'npc:'+id);
    if(P.rig)tags.set(P.rig,'player');
    for(const [i,v] of G.vehicles.entries())if(v.group)tags.set(v.group,'vehicle:'+i);
    renderer.renderBufferDirect = function(camera,scene,geometry,material,object,group) {
      const before = renderer.info.render.calls;
      const result = direct.call(this,camera,scene,geometry,material,object,group);
      const calls = renderer.info.render.calls-before;
      if(calls>0){
        let owner='scene/other';
        for(let p=object;p;p=p.parent)if(tags.has(p)){owner=tags.get(p);break;}
        const pass=material.isMeshDepthMaterial||material.isMeshDistanceMaterial?'shadow':'color';
        const key=[pass,owner,object.type,geometry.type,material.type].join('|');
        breakdown.set(key,(breakdown.get(key)||0)+calls);
      }
      return result;
    };
  }
  try { VB.draw(); } finally { if(diagnose)renderer.renderBufferDirect=direct; }
  return { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000), geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, ...(diagnose?{drawBreakdown:Object.fromEntries([...breakdown].sort((a,b)=>b[1]-a[1]))}:{}) }; // null: this browser reports no heap
}, [place, t, off, at, fly, process.env.VB_BUDGET_PROFILE==='1'&&place==='stillwater']);

const zenithView=(p,point)=>p.evaluate(async point=>{
  const {G,P,cam,renderer}=VB;VB.spawnAt('zenith','space');
  const {zenithPoint}=await import('/js/zenith.js'),{placePlayer}=await import('/js/player.js'),pos=zenithPoint(point);
  placePlayer(pos.x,pos.y,pos.z,0);
  for(let i=0;i<15;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,35));}
  const assets=VB.caps.zenith.group.children.filter(c=>c.name==='assetNode_0').length;
  cam.position.set(pos.x+4,pos.y+3,pos.z+6);cam.lookAt(pos.x,pos.y+2,pos.z-8);cam.updateMatrixWorld();VB.draw();
  return {assets,draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
},point);
const chandraView=(p,site)=>p.evaluate(async site=>{
  const {P,cam,renderer}=VB,{SITES,height}=await import('/js/chandra-data.js'),{placePlayer}=await import('/js/player.js');
  const id=site==='academy'?'chandra-orchard':site==='culture'?'chandra-lakecrest':'chandra-votive';
  VB.spawnAt(id,'chandra');const [x,z]=SITES[site],y=height(x,z);placePlayer(x,y,z,0);
  for(let i=0;i<25;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,35));}
  cam.position.set(x+4,y+3,z+6);cam.lookAt(x,y+2,z-8);cam.updateMatrixWorld();VB.draw();
  return {draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
},site);
async function pass([name, o, q]) {
  const [b, p] = await open(o), rows = []; let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  // Diagnostic only. Keep the normal acceptance measurement and ceilings.
  // Runtime.getHeapUsage is a passive sample; do not request garbage collection.
  const cdp = process.env.VB_HEAP_PROFILE === '1' ? await p.context().newCDPSession(p) : null;
  const sample = async (label, promise) => {
    const result = await promise;
    if (cdp) {
      try { result.cdpHeap = await cdp.send('Runtime.getHeapUsage'); }
      catch(e) { result.cdpHeapUnavailable = String(e.message); }
    }
    rows.push([label,result]);
    return result;
  };
  try {
    await p.startHalden(); await p.waitForTimeout(400);
    const def = await p.evaluate(() => VB.G.quality);
    ok(def === q, `${name} default quality ${def}, expected ${q}`);
    if (def !== q) await p.evaluate(q => { VB.G.quality = q; VB.remake(); }, q);
    const ids = await p.evaluate(() => VB.G.places.filter(pl => pl.zone === 'city').map(pl => pl.id));
    for (const id of ids) await sample(`street:${id}`, view(p, id, STREET.t, STREET.off, STREET.at, false));
    await sample('hangar:dry-measure', view(p, 'dry-measure', .36, [0, 5, 17], [0, 2, -10], false));
    await sample('hangar:copper-ledger', view(p, 'copper-ledger', .36, [0, 5, 17], [0, 2, -10], false));
    await sample('hangar:sundial-works', view(p, 'sundial-works', .36, [0, 5, 17], [0, 2, -10], false));
    for(const point of ['assembly','academy','culture','shore'])await sample('chandra:'+point, chandraView(p,point));
    await sample('hangar:parallax', view(p,'chandra-parallax',.36,[0,5,17],[0,2,-10],false));
    await sample('hangar:commonwater', view(p,'chandra-commonwater-observatory',.36,[0,5,17],[0,2,-10],false));
    await sample('habes-palace', view(p, 'glassmere', .05, [0, 6, 22], [0, 2, -40], false));
    await sample('habes-retreat', view(p, 'silverfall', .05, [12,5,30], [0,2,-15], false));
    await sample('hangar:marrowlight', view(p, 'marrowlight-exchange', .36, [0,5,17], [0,2,-10], false));
    await sample('hold:red-lintel', view(p, 'red-lintel', .36, [0, 4, -87], [0, 2, -102], false));
    for(const point of ['hangar','dining','market0','market5','hub-bench','hub-contracts','hub-coverage']){
      const r=await sample('zenith:'+point,zenithView(p,point));
      ok(r.assets>0&&r.assets<=4,'Zenith '+point+' loaded bounded actual GLB dressing');
    }
    for (const [n, place, t, off, at] of FLY) await sample(`fly:${n}`, view(p, place, t, off, at, true));
    const L = LIMITS[name];
    for (const [s, r] of rows) {
      const over = KEYS.filter(k => r[k] != null && r[k] > L[k]);
      ok(!over.length, `${name.padEnd(8)}${s.padEnd(26)} draws ${String(r.draws).padStart(4)}  ktris ${String(r.ktris).padStart(5)}  geo ${String(r.geometries).padStart(4)}  tex ${String(r.textures).padStart(3)}  heap ${r.heapMB == null ? 'n/a' : r.heapMB + 'MB'}` + (over.length ? `  over: ${over.join(', ')}` : ''));
    }
    if (rows.some(([, r]) => r.heapMB == null)) { if (process.env.VB_HARDWARE === '1') bad++; console.log(`UNAVAILABLE ${name} heap: the browser reports no performance.memory, so the ${L.heapMB} MB heap limit was not checked`); }
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'shots', `budget-${name}.json`), JSON.stringify(Object.fromEntries(rows), null, 1));
    ok(!p.errs.length, `${name} no page errors`);
  } finally { if(cdp) await cdp.detach().catch(()=>{}); await b.close(); }
  return bad;
}

(async () => {
  let bad = 0; for (const pz of PASSES.filter(z => !process.argv[2] || z[0] === process.argv[2])) bad += await pass(pz);
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
