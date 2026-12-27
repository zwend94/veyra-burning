// Local render-only set. No registered zone, campaign objects, save fields or extra post-processing target.
import { THREE, Kit, V3, rng } from './core.js';
import { animatePerson, makePerson } from './people.js';
import { makeVeyraBackdrop } from './space.js';

export const VALECH = 'Commander Edrin Valech';
export const FLAGSHIP = 'Measured Horizon';
// Stable cross-PR asset contract. Exterior uses the merged catalog; the interior and cast use fallback while
// the shot-specific console and actor positions await composed browser framing.
export const BRIDGE_ASSETS = Object.freeze({
  commander: Object.freeze({ id: 'valechtunic', path: 'assets/characters/valech-civilian.glb', clip: 'Consult', forward: '+Z' }),
  officer: Object.freeze({ id: 'line-officer', path: 'assets/characters/line-officer.glb', clip: 'Consult', forward: '+Z' }),
  exterior: Object.freeze({ id: 'measured-horizon', path: 'assets/ships/measured-horizon.glb', forward: '-Z' }),
  interior: Object.freeze({ id: 'horizon-bridge', path: 'assets/interiors/horizon-bridge.glb', window: '-Z' }),
});
const OFFICER = 'Officer Neri Quill';
const both = Object.freeze([
  { shot: 'wide', who: OFFICER, line: 'Ashwater’s relay is ready. Let me close the count while the patrol can still hold the lane. If we wait, our relief crews lose their escort.', action: 'Hear Mara’s report' },
  { shot: 'desk', who: 'Mara Tesk · Shuttle comms', line: 'I can read you the relay notice, Commander: ready to receive. The water transfer itself is still blank.', action: 'Hear Valech' },
  { shot: 'vale', who: VALECH, line: 'I can certify a launch. I cannot certify a delivery. The commission can call it a delay; log my name, not Serrat’s. Keep the count open.', action: 'Read the dispatch' },
  { shot: 'desk', who: VALECH, line: 'The relief office wants the record sealed until inspection. Ashwater deserves a copy they can answer. Open the original for Serrat.', action: 'Unseal the civilian manifest' },
  { shot: 'vale', who: 'Ivo Serrat', line: 'Mara has the relay shuttle ready. I can put the names on the ground at Ashwater.', action: 'Take the dispatch' },
  { shot: 'launch', who: VALECH, line: 'Then bring me what they actually say, Serrat. If the receipt comes back blank, bring me the blank.', action: 'Launch the cutter' },
].map(Object.freeze));
const stinger = Object.freeze([
  { shot: 'late', who: 'Mara Tesk · Private line', line: 'Ashwater answered. They signed all the names. Do I attach their receipt to the earlier reports?', action: 'Look at the returns' },
  { shot: 'reports', who: VALECH, line: 'File the water delivery. Keep these two copies out of the general issue until their readers can tell me what they actually saw.', action: 'Inspect the earlier records' },
  { shot: 'last', who: 'Measured Horizon · Private log', line: 'Veyra and Kharuun. The same nine seconds are missing from two civilian returns, both received before the pilot launched. Valech had already marked them by hand.', action: 'Continue to Halden Terrace' },
].map(Object.freeze));
export const bridgeScript = phase => phase === 'briefing' ? both : phase === 'debrief' ? stinger : null;

const CAM = {
  wide: [[-.18, 2.05, 4.5], [-.22, 1.72, -2.25]],
  vale: [[.22, 1.74, -.24], [-.8, 1.7, -2.32]],
  desk: [[-.1, 2.46, .38], [-.18, 1.16, -.76]],
  launch: [[147, 62, -135], [-10, 0, -6]],
  late: [[1.11, 1.94, 1.44], [-.32, 1.56, -2.15]],
  reports: [[.21, 2.04, .14], [-.21, 1.12, -.69]],
  last: [[.8, 1.7, -.43], [-.76, 1.71, -2.23]],
};

function makeBridge() {
  const k = new Kit(), coal = 0x202d33, steel = 0x405963, ceramic = 0x8e8a70, brass = 0x9a7750, teal = 0x78e3cd, low = 0x417971;
  for (const [x, w, c] of [[0, 7.4, steel], [-6.8, 6.1, coal], [6.8, 6.1, coal]]) k.box(x, -.18, 0, w, .36, 16, c);
  k.box(0, 4.55, 0, 20, .22, 16, coal);
  k.box(0, 2.12, 7.94, 20, 4.23, .16, coal);
  k.box(0, .38, -7.91, 20, .76, .18, steel);
  k.box(0, 3.82, -7.91, 20, 1.36, .18, coal);
  for (const s of [-1, 1]) {
    k.box(s*9.93, 2.3, 0, .18, 4.6, 16, coal);
    k.box(s*8.25, 1.96, -7.88, 3.5, 4, .24, steel);
    k.box(s*3.53, 1.98, -7.89, .21, 3.8, .22, brass, { rz: s*.12 });
    k.box(s*3.8, .027, 0, .05, .014, 15.5, low, { glow: .7 });
    for (let i = 0; i < 8; i++) {
      const z = -6.8+i*1.89;
      k.box(s*8.9, 2.25, z, .23, 4.5, .2, ceramic, { rz: s*.14 });
      k.box(s*5.02, 4.34, z, 2.2, .06, .16, ceramic, { glow: 1.15 });
      k.box(s*9.66, 1.06, z+.4, .22, .18, 1.1, low, { glow: .45 });
    }
    for (let i = 0; i < 3; i++) {
      const x = s*(3.7 + i*1.25), z = -4.66 + i*1.49;
      k.wedge(x, .47, z, .78, .92, .73, .72, .77, coal);
      k.box(x, .95, z, 1.06, .1, .63, ceramic, { rx: -.22 });
      k.box(x, 1.013, z, .68, .025, .44, low, { rx: -.22, glow: .87 });
    }
  }
  k.box(0, .05, -1.5, 4.45, .1, 5.15, steel);
  k.wedge(-.25, .49, -.97, 1.58, .92, .7, .9, .82, coal);
  k.box(-.25, .974, -.97, 1.81, .12, 1.02, brass);
  k.box(-.25, 1.047, -.97, 1.66, .03, .87, 0x121f28);
  for (let i = 0; i < 2; i++) {
    const x = -.65 + i*.73;
    k.box(x, 1.073, -.82, .62, .027, .42, i ? 0x6c9eae : 0xd1924f, { glow: .78 });
    // Different return colours, same dark interval and Valech's old copper clips.
    for (let j = 0; j < 6; j++) k.box(x, 1.092, -.955+j*.05, .45 - (j%3)*.053, .008, .015, j === 3 ? coal : teal, { glow: j === 3 ? 0 : .85 });
    k.box(x+.235, 1.1, -.806, .036, .029, .116, 0x946743, { ry: .08*(i ? -1 : 1) });
  }
  return k.build({ cast: false });
}

function makeHorizon() {
  const k = new Kit(), alloy = 0x8e8a77, carbon = 0x263842, red = 0x945448;
  // Blunt crescent rescue hull around open cargo volume; a civil ship, not an existing combat capital mesh.
  k.wedge(0, 0, 0, 37, 25, 177, .78, .45, alloy);
  k.box(0, -2, 31, 61, 14, 85, carbon);
  k.taper(0, 19, 26, 27, 18, 33, .64, .52, alloy);
  k.box(0, 20, 8.9, 18, 3, .55, 0x68b1ba, { glow: 1.45 });
  for (const s of [-1, 1]) {
    k.plate([[s*12, -63], [s*35, -55], [s*62, -15], [s*57, 51], [s*21, 70]], -1, 7, alloy);
    k.wedge(s*43, .8, -9, 18, 11, 87, .4, .72, alloy);
    k.box(s*26, 3.05, 1, 4, .35, 64, red);
    k.box(s*45, 4.6, 14, 10, .36, 36, carbon);
    k.cyl(s*32, -3, 56, 8, 8, 27, carbon, { rx: Math.PI/2, seg: 12 });
    k.cyl(s*32, -3, 69.7, 4.8, 4.8, 1.1, 0x94d4d3, { rx: Math.PI/2, seg: 12, glow: 1.55 });
    for (let i = 0; i < 8; i++) k.box(s*14, 3.9, -35+i*9, .4, .56, 3.5, 0xf5b26b, { glow: 1.15 });
  }
  return k.build({ cast: false });
}

function light(world, color, power, pos) {
  const l = new THREE.DirectionalLight(color, power); l.position.set(...pos); world.add(l);
}
function stars() {
  const r = rng(945), points = new Float32Array(504 * 3);
  for (let i = 0; i < points.length; i += 3) {
    const y = 2*r()-1, t = r()*Math.PI*2, d = 4500 + 470*r(), x = Math.sqrt(1-y*y)*d;
    points.set([Math.cos(t)*x, d*y, Math.sin(t)*x], i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(points, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0x7c9ba7, size: 2, sizeAttenuation: false }));
}
const amber = 0xf0b87e;
export function makeBridgeFilm({ loadExterior } = {}) {
  const bridge = new THREE.Scene(), outside = new THREE.Scene();
  for (const world of [bridge, outside]) {
    world.background = new THREE.Color(0x070d16);
    world.add(new THREE.HemisphereLight(0xc9e2e6, 0x8b5749, 1.05));
    light(world, 0xe1f2ff, 2.3, [3, 6, -8]);
    light(world, 0xffc899, 2.2, [-3, 2, 4]);
  }
  const room = makeBridge(), hull = makeHorizon();
  bridge.add(room); outside.add(hull);
  const sky = [stars(), stars()];
  bridge.add(sky[0]); outside.add(sky[1]);
  const wallVeyra = makeVeyraBackdrop(), orbitVeyra = makeVeyraBackdrop();
  wallVeyra.scale.setScalar(.004); wallVeyra.position.set(-18, 100, -265);
  orbitVeyra.scale.setScalar(.032); orbitVeyra.position.set(-240, -242, 980);
  bridge.add(wallVeyra); outside.add(orbitVeyra);
  const vale = makePerson({ species: 'crested', skin: 0x9b6b46, bone: 0xae9472, crest: 'ridge', hairStyle: -1,
    coat: 0x20373b, coat2: 0x7d8b79, trousers: 0x263238, height: 1.83, build: .94, scarf: 0x857c62, sash: amber });
  vale.position.set(-.82, .104, -2.27); vale.rotation.y = .29;
  // Disposable costume accents on the shared joints, not an extra actor rig.
  const cuff = new Kit().box(0, -.17, 0, .111, .085, .115, 0x465d63).box(.055, -.16, .0, .011, .049, .08, 0x8f8e73).build({ cast: false });
  const badge = new Kit().box(-.095, .462, .107, .061, .025, .019, 0xa26e46).build({ cast: false });
  const pouch = new Kit().box(.161, -.013, .062, .112, .127, .111, 0x856845).box(.161, .055, .068, .121, .025, .121, 0xb09362).build({ cast: false });
  vale.userData.j.foreL.add(cuff); vale.userData.j.torso.add(badge); vale.userData.j.hips.add(pouch);
  const quill = makePerson({ skin: 0x613d34, hair: 0x163537, hairStyle: 2, coat: 0x62665b, coat2: 0xc1a775, height: 1.77, trousers: 0x443734, build: .96 });
  quill.position.set(1.23, .105, -2.57); quill.rotation.y = -.36;
  bridge.add(vale, quill);
  const camera = new THREE.PerspectiveCamera(42, 1, .035, 5600), from = V3(), to = V3(), aim = V3(), aimTo = V3();
  let shot, speaker, t = 0, start = false, disposed = false, exteriorLease = null, exteriorMounted = false;
  // The approved exterior shares the ship's origin and camera scale. Only
  // mount it at the launch cut, never switch assets halfway through a shot.
  // Late/failed loads leave the existing frame intact; ending the film
  // releases the lease even if it arrives after the scene was disposed.
  const ready = loadExterior ? Promise.resolve().then(() => loadExterior(BRIDGE_ASSETS.exterior.id)).then(lease => {
    if (disposed || shot === 'launch') { lease.release(); return false; }
    exteriorLease = lease;
    return true;
  }).catch(() => false) : Promise.resolve(false);
  const scene = () => shot === 'launch' ? outside : bridge;
  return {
    ready, get exteriorMounted() { return exteriorMounted; },
    get shot() { return shot; },
    get camera() { return camera; },
    get scene() { return scene(); },
    cue(page) {
      if (disposed || !CAM[page.shot]) return;
      if (shot !== page.shot) start = false;
      if (page.shot === 'launch' && exteriorLease && !exteriorMounted) {
        hull.visible = false; outside.add(exteriorLease.scene); exteriorMounted = true;
      }
      shot = page.shot; speaker = page.who; t = 0;
    },
    update(dt, aspect, reduceMotion = false) {
      if (!shot || disposed || !(aspect > 0)) return false;
      t += dt;
      const [a, b] = CAM[shot];
      const narrow = Math.min(1, aspect) < .75 ? (shot === 'wide' ? 1.9 : 1.18) : 1;
      aimTo.set(...b); from.set(...a).sub(aimTo).multiplyScalar(narrow).add(aimTo);
      const drift = reduceMotion ? 0 : Math.sin(Math.min(t, 12)*.15);
      from.x += drift*(shot === 'launch' ? 10 : .16);
      from.y -= drift*(shot === 'launch' ? 2 : .12);
      const snap = reduceMotion || !start;
      if (snap) { camera.position.copy(from); aim.copy(aimTo); }
      else { const w = 1 - Math.exp(-dt*3); camera.position.lerp(from, w); aim.lerp(aimTo, w); }
      start = true;
      camera.lookAt(aim);
      if (camera.aspect !== aspect) { camera.aspect = aspect; camera.updateProjectionMatrix(); }
      if (shot !== 'launch') {
        animatePerson(vale, { talk: speaker === VALECH && t < 3, pitch: shot === 'reports' || shot === 'last' ? -.18 : 0 }, reduceMotion ? 0 : dt);
        animatePerson(quill, { talk: speaker === OFFICER && t < 3 }, reduceMotion ? 0 : dt);
      }
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      exteriorLease?.release(); exteriorLease = null; exteriorMounted = false;
      for (const m of [room, hull, cuff, badge, pouch]) m.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      for (const p of sky) { p.geometry.dispose(); p.material.dispose(); }
      for (const p of [vale, quill]) if (p.userData.cloth) p.userData.j.hips.children[0].geometry.dispose();
      bridge.clear(); outside.clear();
    },
  };
}
