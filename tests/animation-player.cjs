// Player locomotion with the normal keyboard or touch controls in Halden.
// node tests/animation-player.cjs [desktop|phone] [record]
const { run } = require('./lib.cjs');
const { mkdirSync } = require('node:fs');
const mode = process.argv[2] || 'desktop', phone = mode === 'phone';
const record = process.argv.includes('record'), combat = process.argv.includes('combat');
const path = 'tests/shots/player-' + (combat ? 'combat-' : 'gait-') + mode;

run(async p => {
  if (phone) await p.addScriptTag({ path: require.resolve('./touchbot.js') });
  const setup = await p.evaluate(async () => {
    const { groundAt, solid } = await import('/js/world.js');
    const { placePlayer } = await import('/js/player.js');
    // Find a clear flat patch on the public apron, off the spawn ship.
    const near = VB.G.places.find(p => p.id === 'halden').spots.spawn;
    let start;
    for (let r = 0; !start && r < 100; r += 8) for (const a of [0, 1.57, 3.14, 4.71]) {
      const x = near.x + Math.sin(a) * r, z = near.z + Math.cos(a) * r, y = groundAt(x, near.y + 1, z);
      const clear = [-6, 0, 6].every(dx => [-4, 0, 8, 16, 24].every(dz => {
        const xx = x + dx, zz = z + dz;
        return Math.abs(groundAt(xx, y + .5, zz) - y) < .1 &&
          !solid(xx, y + 1, zz, 1).some(b => b.y1 > y + .1 && b.y0 < y + 2 && b.x0 < xx + 1 && b.x1 > xx - 1 && b.z0 < zz + 1 && b.z1 > zz - 1);
      }));
      if (clear) { start = [x, y, z]; break; }
    }
    if (!start) throw Error('Could not find a playable Halden apron run');
    window.resetGait = () => { placePlayer(...start, 0); B.sim(.6); };
    resetGait();
    return start;
  });
  console.log('Halden test position ' + JSON.stringify(setup));
  if (record) await p.evaluate(async () => {
    const { THREE } = await import('/js/core.js');
    const studio = new THREE.Scene(), eye = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 20);
    studio.background = new THREE.Color(0x253847);
    studio.add(new THREE.HemisphereLight(0xe5f0ff, 0x5d4d42, 3));
    const key = new THREE.DirectionalLight(0xffe3b2, 3);
    key.position.set(3, 5, 2); studio.add(key);
    eye.position.set(2.9, 1.55, 2.9);
    eye.lookAt(0, 1.1, 0);
    const floor = new THREE.GridHelper(7, 14, 0x677777, 0x536269);
    studio.add(floor);
    window.gaitFrame = () => {
      const { renderer, P } = VB, { rig } = P, parent = rig.parent, saved = rig.position.clone();
      studio.add(rig);
      rig.position.set(0, Math.max(0, saved.y - window.gaitStartY), 0);
      try {
        renderer.render(studio, eye);
        return document.querySelector('#view').toDataURL().split(',')[1];
      } finally {
        parent.add(rig); rig.position.copy(saved);
      }
    };
  });
  if (combat) {
    const result = await p.evaluate(async record => {
      resetGait();
      if (B.used) B.used = {};
      if (B.blocked) B.blocked = {};
      const { G, P } = VB, { bolts } = await import('/js/fx.js');
      const frames = [], out = {};
      window.gaitStartY = P.rig.position.y;
      const tick = n => {
        for (let i = 0; i < n; i++) {
          VB.step(1 / 60);
          if (record && i % 4 === 0) frames.push(gaitFrame());
        }
      };
      const reaction = () => P.rig.userData.a.combat;
      P.camPitch = .42; // skyward in the clear Halden test area
      B.mouse(2, true);
      tick(30);
      const prior = new Set(bolts.filter(b => b.on && b.own === P));
      P.energy = .98; // stage the existing heat bar just before a real shot
      tick(1);
      B.mouse(0, true);
      tick(1);
      out.shot = bolts.some(b => b.own === P && !prior.has(b));
      out.cooldown = P.cd;
      out.hot = P.hot;
      B.mouse(0, false);
      tick(1);
      out.recoil = reaction()?.recoil;
      tick(23);
      out.vent = reaction()?.vent;
      tick(115);
      out.recovered = !P.hot && reaction()?.vent < .12;
      const oldSafe = G.safe, hp = P.hp;
      G.safe = false;
      P.hit(12, null); // exercise the same damage path as hits in play
      G.safe = oldSafe;
      tick(6);
      out.damage = hp - P.hp;
      out.stagger = P.rig.userData.a.stag;
      B.mouse(2, false);
      tick(26);
      out.holstered = P.rig.userData.holstered?.visible && !P.rig.userData.j.gun.visible;
      out.touch = B.used; out.blocked = B.blocked;
      VB.draw();
      return { out, frames, counts: { ...VB.renderer.info.memory, calls: VB.renderer.info.render.calls, triangles: VB.renderer.info.render.triangles } };
    }, record);
    const r = result.out;
    p.ok(r.shot && Math.abs(r.cooldown - .17) < .001 && r.hot && r.recoil > .04, 'real shot, original cooldown and recoil ' + JSON.stringify(r));
    p.ok(r.vent > .6 && r.recovered, 'heat recovery lowers the gun and returns to ready');
    p.ok(r.damage === 12 && r.stagger > .2 && r.holstered, 'real damage staggers the player and release stows the firearm');
    if (phone) p.ok(r.touch?.aim && r.touch?.fire && !Object.values(r.blocked || {}).some(Boolean), 'visible touch Aim and Fire inputs used ' + JSON.stringify({used:r.touch,blocked:r.blocked}));
    console.log('render counters ' + JSON.stringify(result.counts));
    if (record) {
      mkdirSync(path, { recursive: true });
      result.frames.forEach((img, i) => require('node:fs').writeFileSync(`${path}/frame-${String(i).padStart(3, '0')}.png`, Buffer.from(img, 'base64')));
    }
    return;
  }
  const phases = [
    ['move', ['KeyW'], 42, false],
    ['sprint', ['KeyW', 'ShiftLeft'], 42, false],
    ['strafe', ['KeyD'], 42, true],
    ['reverse', ['KeyS'], 42, true],
    ['jump', ['Space', 'KeyW'], 42, false],
    ['dodge', ['KeyD', 'KeyC'], 28, false],
  ];
  if (record) mkdirSync(path, { recursive: true });
  let frame = 0, counts;
  for (const [label, keys, frames, aim] of phases) {
    const result = await p.evaluate(async ([keys, frames, aim, record]) => {
      resetGait();
      if (B.used) B.used = {};
      if (B.blocked) B.blocked = {};
      const { P, G } = VB, start = P.body.p.clone(), j = P.rig.userData.j;
      const results = { air: false, land: 0, speed: 0, side: 0, reverse: 0, dash: 0, cpuMs: 0 };
      const dt = 1 / 30, times = [], images = [];
      window.gaitStartY = start.y;
      if (aim) B.mouse(2, true);
      for (const key of keys) B.key(key, true);
      try {
        for (let i = 0; i < frames; i++) {
          if (i === 2) for (const key of ['Space', 'KeyC']) if (keys.includes(key)) B.key(key, false);
          const t = performance.now();
          VB.step(dt);
          times.push(performance.now() - t);
          const a = P.rig.userData.a;
          results.air ||= !P.body.ground;
          results.land = Math.max(results.land, a.land);
          results.speed = Math.max(results.speed, Math.hypot(P.vel.x, P.vel.z));
          results.side = Math.max(results.side, Math.abs(a.gait?.side || 0));
          results.reverse = Math.min(results.reverse, a.gait?.forward ?? 1);
          results.dash = Math.max(results.dash, a.dash || 0);
          if (record && i % 4 === 0) images.push(gaitFrame());
          if (i % 20 === 0) await new Promise(r => setTimeout(r, 0));
        }
      } finally {
        for (const key of keys) B.key(key, false);
        if (aim) B.mouse(2, false);
      }
      results.cpuMs = times.sort((a, b) => a - b)[Math.floor(times.length / 2)];
      results.distance = Math.hypot(P.body.p.x - start.x, P.body.p.z - start.z);
      results.ankles = [j.footL, j.footR].every(p => Number.isFinite(p.quaternion.w));
      results.touch = B.used;
      results.blocked = B.blocked;
      results.gait = !!P.rig.userData.a.gait;
      VB.draw();
      return { results, images, counts: { ...VB.renderer.info.memory, calls: VB.renderer.info.render.calls, triangles: VB.renderer.info.render.triangles, quality: G.quality } };
    }, [keys, frames, aim, record]);
    const r = result.results;
    const checks = { move: r.distance > 4, sprint: r.speed > 7.8, strafe: r.distance > 2 && (!r.gait || r.side > .9),
      reverse: r.distance > 2 && (!r.gait || r.reverse < -.9), jump: r.air && r.land > .2, dodge: r.speed > 15 && (!r.gait || r.dash > .7) };
    p.ok(checks[label] && r.ankles && r.gait, label + ' ' + JSON.stringify(r));
    if (phone) p.ok(r.touch?.stick && (!aim || r.touch.aim) && (!keys.includes('ShiftLeft') || r.touch.boost) && (!keys.includes('Space') || r.touch.jump) && (!keys.includes('KeyC') || r.touch.down) && !Object.values(r.blocked || {}).some(Boolean), 'visible touch controls used without blocked presses ' + JSON.stringify({used:r.touch,blocked:r.blocked}));
    for (const img of result.images) require('node:fs').writeFileSync(`${path}/frame-${String(frame++).padStart(3, '0')}.png`, Buffer.from(img, 'base64'));
    counts = result.counts;
  }
  console.log('render counters ' + JSON.stringify(counts));
}, {
  ...(phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 960, h: 540 }),
  freePointer: true,
  init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${phone ? 0 : 1} }))`],
}).catch(e => { console.error(e); process.exit(1); });
