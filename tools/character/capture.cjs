// Matched-camera captures and measurements of a character in the running game.
//   node tools/character/capture.cjs malek OUTDIR [quality 0-3] [views...]
// The rig is the game's own makePerson(look), lit by the live Halden scene, so a
// before/after pair differs only in the character. Software WebGL unless VB_HARDWARE=1.
const fs = require('node:fs'), path = require('node:path');
const { open, rendererName } = require('../../tests/lib.cjs');
const [who = 'malek', out = 'tests/shots', q = '3', ...only] = process.argv.slice(2);
const LOOK = { malek: ['/js/act1-canon.js', 'MALEK_LOOK'], hero: ['/js/people.js', 'LOOKS', 'hero', { blade: true }], ivo: ['/js/people.js', 'LOOKS', 'hero', { blade: true, skin: 0x926645, hair: 0x282525, coat: 0x596975, coat2: 0xa27655, trousers: 0x363b42, scarf: 0x47696d }], odessa: ['/js/people.js', 'LOOKS', 'odessa'], tamsin: ['/js/people.js', 'LOOKS', 'tamsin'], brannik: ['/js/people.js', 'LOOKS', 'brannik'], sable: ['/js/people.js', 'LOOKS', 'sable'], varro: ['/js/people.js', 'LOOKS', 'varro'], mara: ['/js/people.js', 'LOOKS', 'mara'], marsh: ['/js/people.js', 'LOOKS', 'marsh'], 'marsh-baseline': ['/js/people.js', 'LOOKS', 'marsh'] };
// camera and target in units of the character's height; angle in radians round it; state for animatePerson
const VIEWS = {
  face: [.50, .925, .915, .28, 26, {}], profile: [.52, .925, .915, 1.45, 26, {}], blink: [.50, .925, .915, .28, 26, { pose: 'blink' }],
  smile: [.50, .925, .915, .28, 26, { pose: 'smile' }], speak: [.50, .925, .915, .28, 26, { pose: 'open' }],
  front: [1.75, .62, .5, .35, 38, {}], back: [1.75, .62, .5, 2.75, 38, {}], bust: [.75, .86, .8, -.5, 34, {}],
  walk: [1.75, .6, .5, .9, 38, { s: { speed: 1.5 }, t: 1.35 }], run: [1.9, .6, .5, 1.1, 38, { s: { speed: 5.6 }, t: 1.18 }],
  guard: [1.75, .62, .5, .5, 38, { s: { blade: 1 }, t: 1.2 }], block: [1.75, .62, .5, .2, 38, { s: { blade: 1, block: 1 }, t: 1.2 }],
  swing: [1.9, .62, .5, .5, 40, { s: { blade: 1 }, t: 1, swing: [0, .42] }], heavy: [1.9, .62, .5, .7, 40, { s: { blade: 1 }, t: 1, swing: ['heavy', .5] }],
  stagger: [1.75, .62, .5, .6, 38, { s: { blade: 1, stagger: 1 }, t: .6 }], talk: [1.3, .72, .66, -.3, 36, { s: { talk: 1 }, t: 1.6 }],
  dead: [2, .8, .1, .9, 40, { s: { dead: 1 }, t: 2 }],
  // close enough to judge hair, beard and cuffs
  crown: [.55, 1.09, .95, .5, 24, {}], nape: [.55, .95, .92, 2.6, 26, {}], beard: [.40, .855, .885, .45, 22, {}], jaw: [.40, .87, .885, 1.3, 22, {}], beardtalk: [.40, .855, .885, .45, 22, { pose: 'open' }],
  cuffL: [.42, .70, 'handL', .9, 26, { s: { talk: 1 }, t: 1.6 }], cuffR: [.42, .70, 'handR', -.9, 26, { s: { talk: 1 }, t: 1.6 }], cuffblade: [.48, .85, 'handR', -.5, 28, { s: { blade: 1, block: 1 }, t: 1.2 }],
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const [b, p] = await open({ w: 720, h: 900, init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${+q} }))`] });
  try {
    await p.startHalden(); await p.sim(.5);
    const info = await p.evaluate(async ([mod, name, key, extra, baseline]) => {
      const People = await import('/js/people.js'), found = (await import(mod))[name], model = { hero: 'carnivorous', odessa: 'odessa', tamsin: 'tamsin', brannik: 'brannik', sable: 'sable', varro: 'varro', mara: 'mara', marsh: 'marsh' }[baseline ? null : key], look = { ...(key ? found[key] : found), ...(model && { model }), ...extra }, { G, P } = VB;
      VB.renderer.domElement.classList.add('shot'); document.head.append(Object.assign(document.createElement('style'), { textContent: 'body *{visibility:hidden!important}canvas.shot{visibility:visible!important}' }));
      const rig = People.makePerson(look), V = P.pos.constructor;
      P.rig.parent.add(rig); rig.position.copy(P.rig.position);  rig.rotation.y = 0; P.rig.visible = false; rig.updateWorldMatrix(true, true);
      window.C = { People, rig, look, V, crowd: (await import('/js/crowd.js')).crowdRoot }; return { height: look.height, zone: G.zone, at: rig.position.toArray() };
    }, [...LOOK[who], ...(LOOK[who].length===3?[undefined]:[]), who === 'marsh-baseline']);
    // an upgraded model streams in at the distance of a conversation; give it time, then report which geometry is on screen
    await p.evaluate(async () => { for (let i = 0; i < 240; i++) { C.People.animatePerson(C.rig, {}, 1 / 60); VB.cam.position.copy(C.rig.position).add(new C.V(0, 1.5, 3)); await new Promise(r => setTimeout(r, 25)); const f = C.rig.userData.figure; if (!f || f.tier === ['low', 'medium', 'high', 'ultra'][VB.G.quality]) break; } });
    for (const name of only.length ? only : Object.keys(VIEWS)) {
      await p.evaluate(([[dist, cy, ty, ang, fov, o], h]) => {
        const { rig, People, V } = C, { cam } = VB; rig.userData.a = undefined; const rnd = Math.random; Math.random = () => .31;
        if (rig.userData.j.blade) rig.userData.j.blade.visible = !!o.s?.blade;
        const s = { ...(o.s || {}) }; if (o.swing) s.swing = { kind: o.swing[0], t: o.swing[1] };
        rig.userData.figure?.pose?.(o.pose || null);
        for (let i = 0; i < Math.round((o.t || .6) * 60); i++) { VB.G.time += 1 / 60; People.animatePerson(rig, s, 1 / 60); }
        Math.random = rnd; VB.step(0); VB.P.rig.visible = false; C.crowd.visible = false;
        const at = rig.position; if (typeof ty === 'string') { // a joint: look at the wrist from the given side
          rig.updateWorldMatrix(true, true); const j = rig.userData.j, o2 = j[ty] || j['fore' + ty.slice(-1)], w = new V(0, j[ty] ? 0 : -.2, 0).applyMatrix4(o2.matrixWorld); cam.fov = fov; cam.near = .05; cam.position.set(w.x + Math.sin(ang) * dist * h, w.y + .22 * h * (cy - .5), w.z + Math.cos(ang) * dist * h); cam.lookAt(w); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return;
        }
        cam.fov = fov; cam.position.set(at.x + Math.sin(ang) * dist * h, at.y + cy * h, at.z + Math.cos(ang) * dist * h);
        cam.lookAt(new V(at.x, at.y + ty * h, at.z)); cam.near = .05; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rig.updateWorldMatrix(true, true);
      }, [VIEWS[name], info.height]);
      await p.evaluate(() => VB.draw()); await p.screenshot({ path: path.join(out, `${name}.png`) });
    }
    const stats = await p.evaluate(() => {
      if (C.rig.userData.j.blade) C.rig.userData.j.blade.visible = false;
      let draws = 0, tris = 0, geometry = 0; const seen = new Set();
      C.rig.traverseVisible(m => { if (!m.isMesh) return; draws++; const g = m.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; if (seen.has(g)) return; seen.add(g); for (const a of [g.index, ...Object.values(g.attributes)]) if (a) geometry += a.array.byteLength; });
      return { draws, tris, geometry, tier: C.rig.userData.figure?.tier ?? null, asset: C.rig.userData.figure?.asset ?? null, memory: { ...VB.renderer.info.memory } };
    });
    console.log(JSON.stringify({ who, quality: +q, renderer: await rendererName(p), ...info, ...stats }));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
