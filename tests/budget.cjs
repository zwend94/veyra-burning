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
const HABES_GROUND = [
  ['habes-palace', 'glassmere', .05, [0, 6, 22], [0, 2, -40]],
  ['habes-retreat', 'silverfall', .05, [12, 5, 30], [0, 2, -15]],
  ['hangar:marrowlight', 'marrowlight-exchange', .36, [0, 5, 17], [0, 2, -10]],
];
const fs = require('fs'), path = require('path'), { open, rendererName } = require('./lib.cjs');
const overBudget = (metrics, limits) => KEYS.filter(k => metrics[k] != null && metrics[k] > limits[k]);

// Sets up one view in the page, draws it once and returns its numbers. The steps are those of gfx.cjs.
const view = (p, place, t, off, at, fly) => p.evaluate(async ([place, t, off, at, fly, profile]) => {
  const { G, P, cam, env, renderer } = VB; if (G.mode === 'fly') G.mode = 'foot';
  await VB.spawnAt(place); env.t = t; env.force = 0; for (let i = 0; i < 25; i++) VB.step(1 / 30);
  const pl = G.places.find(q => q.id === place), o = pl.cap && fly ? pl.pos : pl, V = P.pos.constructor, v = G.vehicles.find(v => v.owned);
  const eye = new V(o.x + off[0], o.y + off[1], o.z + off[2]), look = new V(o.x + at[0], o.y + at[1], o.z + at[2]);
  if (fly) { VB.enter(v); G.mode = 'fly'; v.pos.copy(eye); const m = v.group.matrixWorld.clone().lookAt(eye, look, new V(0, 1, 0)); v.q.setFromRotationMatrix(m); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; for (let i = 0; i < 40; i++) VB.step(1 / 30); }
  env.t = t; VB.step(1 / 60);
  if (!fly) { cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(); const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V(), .1); }
  // Opt-in (VB_BUDGET_PROFILE=<place>): who the draws belong to. It counts the renderer's own increments for the same frame, changes nothing and relaxes nothing.
  const direct = renderer.renderBufferDirect, owners = new Map();
  if (profile) {
    const tags = new Map(G.places.filter(q => q.group).map(q => [q.group, 'place:' + q.id]));
    for (const [id, n] of Object.entries(G.npcs)) if (n.group) tags.set(n.group, 'npc:' + id);
    renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
      const before = renderer.info.render.calls, r = direct.call(this, camera, scene, geometry, material, object, group), n = renderer.info.render.calls - before;
      if (n > 0) { let owner = 'scene'; for (let q = object; q; q = q.parent) if (tags.has(q)) { owner = tags.get(q); break; } const k = [material.isMeshDepthMaterial || material.isMeshDistanceMaterial ? 'shadow' : 'color', owner, object.name || object.type].join(' | '); owners.set(k, (owners.get(k) || 0) + n); }
      return r;
    };
  }
  try { VB.draw(); } finally { renderer.renderBufferDirect = direct; }
  return { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000), geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, ...(profile && { owners: [...owners].sort((a, b) => b[1] - a[1]).slice(0, 25) }) }; // null: this browser reports no heap
}, [place, t, off, at, fly, !!process.env.VB_BUDGET_PROFILE && process.env.VB_BUDGET_PROFILE === place]);

const zenithView=(p,point)=>p.evaluate(async point=>{
  const {G,P,cam,renderer}=VB;VB.spawnAt('zenith','space');
  const {zenithPoint}=await import('/js/zenith.js'),{placePlayer}=await import('/js/player.js'),pos=zenithPoint(point);
  placePlayer(pos.x,pos.y,pos.z,0);
  for(let i=0;i<15;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,35));}
  const assets=VB.caps.zenith.group.children.filter(c=>c.name==='assetNode_0'||c.name==='Zenith retail batched displays').length;
  cam.position.set(pos.x+4,pos.y+3,pos.z+6);cam.lookAt(pos.x,pos.y+2,pos.z-8);cam.updateMatrixWorld();VB.draw();
  return {assets,draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
},point);
const chandraView=(p,site)=>p.evaluate(async site=>{
  const {P,cam,renderer}=VB,{SITES,height}=await import('/js/chandra-data.js'),{placePlayer}=await import('/js/player.js');
  const id=site==='academy'?'chandra-orchard':site==='culture'?'chandra-lakecrest':'chandra-votive';
  await VB.spawnAt(id,'chandra');const [x,z]=SITES[site],y=height(x,z);placePlayer(x,y,z,0);
  for(let i=0;i<25;i++){VB.step(1/30);await new Promise(r=>setTimeout(r,35));}
  cam.position.set(x+4,y+3,z+6);cam.lookAt(x,y+2,z-8);cam.updateMatrixWorld();VB.draw();
  return {draws:renderer.info.render.calls,ktris:Math.round(renderer.info.render.triangles/1000),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};
},site);
async function pass([name, o, q]) {
  const [b, p] = await open(o), rows = []; let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  try {
    await p.startHalden(); await p.waitForTimeout(400);
    const def = await p.evaluate(() => VB.G.quality);
    ok(def === q, `${name} default quality ${def}, expected ${q}`);
    if (def !== q) await p.evaluate(q => { VB.G.quality = q; VB.remake(); }, q);
    const ids = await p.evaluate(() => VB.G.places.filter(pl => pl.zone === 'city').map(pl => pl.id));
    for (const id of ids) { const r = await view(p, id, STREET.t, STREET.off, STREET.at, false); rows.push([`street:${id}`, r]); if (r.owners) { console.log(`profile street:${id}`); for (const [k, n] of r.owners) console.log('  ', String(n).padStart(4), k); delete r.owners; } }
    rows.push(['hangar:dry-measure', await view(p, 'dry-measure', .36, [0, 5, 17], [0, 2, -10], false)]);
    rows.push(['hangar:copper-ledger', await view(p, 'copper-ledger', .36, [0, 5, 17], [0, 2, -10], false)]);
    rows.push(['hangar:sundial-works', await view(p, 'sundial-works', .36, [0, 5, 17], [0, 2, -10], false)]);
    for(const point of ['assembly','academy','culture','shore'])rows.push(['chandra:'+point,await chandraView(p,point)]);
    rows.push(['hangar:parallax',await view(p,'chandra-parallax',.36,[0,5,17],[0,2,-10],false)]);
    rows.push(['hangar:commonwater',await view(p,'chandra-commonwater-observatory',.36,[0,5,17],[0,2,-10],false)]);
    for (const [id, ...camera] of HABES_GROUND) rows.push([id, await view(p, ...camera, false)]);
    rows.push(['hold:red-lintel', await view(p, 'red-lintel', .36, [0, 4, -87], [0, 2, -102], false)]);
    for(const point of ['hangar','dining','market0','market5','hub-bench','hub-contracts','hub-coverage']){
      const r=await zenithView(p,point);rows.push(['zenith:'+point,r]);
      ok(r.assets>0&&r.assets<=4,'Zenith '+point+' loaded bounded actual GLB dressing');
    }
    for (const [n, place, t, off, at] of FLY) rows.push([`fly:${n}`, await view(p, place, t, off, at, true)]);
    const L = LIMITS[name];
    for (const [s, r] of rows) {
      const over = overBudget(r, L);
      ok(!over.length, `${name.padEnd(8)}${s.padEnd(26)} draws ${String(r.draws).padStart(4)}  ktris ${String(r.ktris).padStart(5)}  geo ${String(r.geometries).padStart(4)}  tex ${String(r.textures).padStart(3)}  heap ${r.heapMB == null ? 'n/a' : r.heapMB + 'MB'}` + (over.length ? `  over: ${over.join(', ')}` : ''));
    }
    if (rows.some(([, r]) => r.heapMB == null)) { if (process.env.VB_HARDWARE === '1') bad++; console.log(`UNAVAILABLE ${name} heap: the browser reports no performance.memory, so the ${L.heapMB} MB heap limit was not checked`); }
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'shots', `budget-${name}.json`), JSON.stringify(Object.fromEntries(rows), null, 1));
    ok(!p.errs.length, `${name} no page errors`);
  } finally { await b.close(); }
  return bad;
}

// Reuse the budget cameras and ceilings. This is a staged capture with RAF stopped.
async function habesEvidence([name, viewport, expectedQuality]) {
  const { execFileSync } = require('node:child_process');
  const git = (...args) => execFileSync('git', args, { cwd: __dirname, encoding: 'utf8' }).trim();
  const { hardwareRenderer } = require('./gpu-check.cjs');
  const shots = path.join(__dirname, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const dir = fs.mkdtempSync(path.join(shots, `habes-evidence-${name}-`));
  const report = {
    commit: git('rev-parse', 'HEAD'),
    dirty: !!git('status', '--porcelain'),
    profile: name,
    platform: `${process.platform}/${process.arch}`,
    hardwareRequested: process.env.VB_HARDWARE === '1',
    scope: 'Five staged Habes budget views; RAF stopped; no forced GC',
    heapMBUnit: 'MiB',
    limits: LIMITS[name],
    rows: [],
  };
  const mib = bytes => bytes == null ? null : +(bytes / 1048576).toFixed(2);
  const reportPath = path.join(dir, 'report.json');
  console.log('HABES EVIDENCE', reportPath);
  let b, p;
  try {
    [b, p] = await open(viewport);
    report.browser = b.version();
    report.renderer = await rendererName(p);
    report.hardwareRenderer = hardwareRenderer(report.renderer);
    await p.startHalden();
    report.viewport = await p.evaluate(() => ({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio }));
    report.quality = await p.evaluate(() => VB.G.quality);
    if (report.quality !== expectedQuality) throw new Error(`Expected quality ${expectedQuality}, got ${report.quality}`);
    const cdp = await p.context().newCDPSession(p);
    const flights = FLY.filter(([id]) => id.startsWith('habes-')).map(([id, ...camera]) => [`fly:${id}`, ...camera, true]);
    for (const [id, ...camera] of [...HABES_GROUND.map(row => [...row, false]), ...flights]) {
      const metrics = await view(p, ...camera);
      const heap = await cdp.send('Runtime.getHeapUsage');
      const { estimatedBytes, unknownTextures, submissions, state } = await p.evaluate(() => {
        const { G, cam } = VB;
        return { ...VB.graphicsResources(), state: { place: G.last, zone: G.zone, mode: G.mode,
          camera: cam.position.toArray() } };
      });
      const screenshot = id.replace(':', '-') + '.png';
      await p.screenshot({ path: path.join(dir, screenshot) });
      const violations = overBudget(metrics, report.limits);
      if (metrics.heapMB == null) violations.push('heapMB unavailable');
      if (state.place !== camera[0] || state.mode !== (camera[4] ? 'fly' : 'foot')) violations.push('unexpected scene state');
      report.rows.push({ id, state, metrics, triangles: submissions.triangles, violations, screenshot,
        cdpMiB: { used: mib(heap.usedSize), backingStorage: mib(heap.backingStorageSize) },
        estimatedMiB: Object.fromEntries(Object.entries(estimatedBytes).map(([key, bytes]) => [key, mib(bytes)])),
        unknownTextures });
      console.log(violations.length ? 'FAIL' : 'ok', id, JSON.stringify(metrics), violations.join(', '));
    }
  } catch (error) {
    report.error = String(error);
    console.log('FAIL', report.error);
  } finally {
    report.pageErrors = p?.errs ?? [];
    report.passed = !report.error && !report.pageErrors.length && report.rows.every(row => !row.violations.length);
    await b?.close();
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  }
  return report.passed ? 0 : 1;
}

(async () => {
  if (process.argv.includes('--habes-evidence', 2)) {
    const profile = PASSES.find(([name]) => name === process.argv[2]);
    if (!profile || process.argv[3] !== '--habes-evidence' || process.argv.length !== 4) {
      throw new Error('Use node tests/budget.cjs phone|desktop --habes-evidence');
    }
    process.exitCode = await habesEvidence(profile);
    return;
  }
  let bad = 0; for (const pz of PASSES.filter(z => !process.argv[2] || z[0] === process.argv[2])) bad += await pass(pz);
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
