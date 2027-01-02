// Local render-only set. No registered zone, campaign objects, save fields or extra post-processing target.
import { THREE, Kit, V3, rng } from './core.js';
import { animatePerson, disposeHeroBlade, makePerson, heroLook } from './people.js';
import { makeVeyraBackdrop } from './space.js';
import { makeKharuunBackdrop } from './kharuun.js';
import { buildShip } from './ships.js';
import { BATTLE_SCRIPT, mountOpeningBattle } from './prologue-orbital-battle.js';
import { loadHero } from './hero-model.js';
import { createPerformance } from './hero-performance.js';
import { audio } from './audio.js';
import { createOpeningTimeline, sampleTrack, smoothCue, quillBlocking, REVEAL_RAIL, REVEAL_AIM,
  CUTTER_TRACK, CUTTER_CAMERA_AT, CUTTER_CAMERA, OPENING_CUES } from './prologue-timeline.js';

export const VALECH = 'Commander Edrin Valech';
export const FLAGSHIP = 'Measured Horizon';
export const PROLOGUE_PILOT_LOOK = Object.freeze({ skin: 0x926645, hair: 0x282525, hairStyle: 1,
  coat: 0x596975, coat2: 0xa27655, trousers: 0x363b42, scarf: 0x47696d, pouches: true });
// The approved asset catalog, with the lower-detail/original fallback retained.
export const BRIDGE_ASSETS = Object.freeze({
  commander: Object.freeze({ id: 'valech-command', path: 'assets/characters/valech-command.glb' }),
  officer: Object.freeze({ id: 'officer-quill', path: 'assets/characters/officer-quill.glb' }),
  exterior: Object.freeze({ id: 'measured-horizon-capital', path: 'assets/ships/measured-horizon-capital.glb' }),
  interior: Object.freeze({ id: 'horizon-bridge', path: 'assets/interiors/horizon-bridge.glb' }),
  dressing: Object.freeze({ id: 'bridge-dressing', path: 'assets/interiors/bridge-dressing.glb' }),
  returns: Object.freeze({ id: 'receipt-returns', path: 'assets/props/receipt-returns.glb' }),
});
const OFFICER = 'Officer Neri Quill';
const both = Object.freeze([
  { shot: 'reveal', who: 'Veyra · High orbit', line: 'The Measured Horizon waits above Veyra. Ashwater’s refugee evacuation convoy leaves before dawn. Families flee Dominion rule; we must confirm they reach safety.', action: 'Enter the command deck' },
  { shot: 'wide', who: OFFICER, line: 'Ashwater’s relay is ready. Get everyone aboard while passage is open. Can I mark them safe when they leave? If we wait for word, our relief crews could lose their escort.', action: 'Hear Mara’s report' },
  { shot: 'desk', who: 'Mara Tesk · Shuttle comms', line: 'The relay notice says ready to receive, Commander. Ashwater has space for the families. It hasn’t told us who has arrived.', action: 'Hear Valech' },
  { shot: 'vale', who: VALECH, line: 'We know who left. We do not know who reached safety. If the commission objects to the delay, put my name on it, not Serrat’s. Keep the passenger record open.', action: 'Read the dispatch' },
  { shot: 'dispatch', who: VALECH, line: 'This sheet lists who boarded at the Keelside lifts. Nobody has signed the arrival column. Take a copy to Ashwater; let the receiving crew say who has actually made it.', action: 'Unseal the civilian manifest' },
  { shot: 'two', who: 'Ivo Serrat', line: 'Mara has the relay shuttle ready. I’ll take the passenger list to Ashwater, so the receiving crew can tell the families who made it.', action: 'Take the dispatch' },
  { shot: 'launch', who: VALECH, line: 'Then bring me their answer, Serrat. If a name is missing, tell me it’s missing.', action: 'Launch the cutter' },
].map(Object.freeze));
const stinger = Object.freeze([
  ...BATTLE_SCRIPT,
  { shot: 'approach', who: 'Kharuun · Relief approach', line: 'The Measured Horizon comes out of the long passage as the Ashwater receiving crew’s reply reaches its command deck.', action: 'Open the private channel' },
  { shot: 'late', who: 'Mara Tesk · Private line', line: 'Ashwater answered. They confirmed the people they received. The missing names are still open. Do I attach this to the earlier reports?', action: 'Look at the returns' },
  { shot: 'reports', who: VALECH, line: 'Record only the confirmed evacuees. The earlier Veyran return bears a lift crew’s mark; Ashwater’s came from a well keeper’s slate. Two different sets of hands.', action: 'Inspect the earlier records' },
  { shot: 'last', who: VALECH, line: 'The same nine seconds are missing, both received before the pilot launched. It could be the recorders, the copying, or something we have not measured. Do not file an answer yet.', action: 'Watch the relief convoy arrive' },
  { shot: 'arrival', who: 'Measured Horizon · Private log', line: 'Kharuun orbit. Valech had marked both omissions by hand before today. The private copies stay open. Years later, another pilot will begin on Halden Terrace.', action: 'Years later · See Veyra' },
  { shot: 'reveal', era: 'present', who: 'Veyra · Years later · Halden Terrace', line: 'Ivo carried Mara’s manifest. Valech left the missing names open. Years later, people on Veyra still need safe passage and a voice in their own city. Odessa has work for a new pilot.', action: 'Continue to Halden Terrace' },
].map(Object.freeze));
export const bridgeScript = phase => phase === 'briefing' ? both : phase === 'debrief' ? stinger : null;

// Camera rails are authored local metre-space frames, not gameplay transforms.
// Each is a start/end camera pair and a framing target, independently paced by the reader.
const CAM = {
  'battle-open':{space:true,kharuun:true,travel:5.4,fov:43,from:[181,75,-223],to:[141,57,-190],at:[0,3,0]},
  'battle-cross':{space:true,kharuun:true,travel:4.4,fov:45,from:[-133,55,-149],to:[-90,40,-135],at:[0,3,0]},
  'battle-break':{space:true,kharuun:true,travel:5.5,fov:44,from:[-48,64,-174],to:[34,48,-155],at:[22,4,0],endAt:[45,4,-12]},
  reveal: { space: true, travel: 5.8, fov: 43, from: [280, 98, -222], to: [132, 54, -204], at: [-5, 5, 14], endAt: [-6, 6, -5] },
  // Same film-owned globe, now framed on its own rather than the historical convoy.
  'present-veyra': { space: true, travel: 5.2, fov: 58, from: [230, 105, -650], to: [135, 70, -470], at: [-330, -440, 1100] },
  wide: { travel: 4.5, fov: 47, from: [.75, 2.32, 5.2], to: [-.22, 2.06, 3.76], at: [-.15, 1.63, -1.8] },
  desk: { travel: 3.5, fov: 38, from: [.53, 2.12, .83], to: [-.09, 2.44, .46], at: [-.25, 1.10, -.81] },
  vale: { travel: 6.5, fov: 28, from: [-.26, 1.64, -.50], to: [-.45, 1.62, -.86], at: [-.815, 1.50, -2.27] },
  dispatch: { travel: 3.8, fov: 33, from: [-.99, 2.52, .18], to: [-.33, 2.27, -.10], at: [-.26, 1.09, -.78] },
  two: { travel: 4.2, fov: 39, from: [.18, 1.83, .65], to: [.31, 1.73, -.04], at: [.48, 1.45, -2.14], endAt: [.55, 1.49, -2.09] },
  launch: { space: true, travel: 5.0, fov: 41, from: [-163, 59, -195], to: [-132, 37, -220], at: [-4, 2, -10] },
  approach: { space: true, kharuun: true, travel: 5.0, fov: 44, from: [240,70,-210], to: [165,48,-230], at: [0,4,8] },
  late: { travel: 4.0, fov: 39, from: [1.21, 2.02, 2.08], to: [.56, 1.94, 1.35], at: [-.52, 1.56, -2.15] },
  reports: { travel: 4.8, fov: 35, from: [.08, 2.74, .36], to: [.05, 2.13, -.06], at: [-.25, 1.10, -.85] },
  last: { travel: 6, fov: 31, from: [.22, 1.68, -.58], to: [-.10, 1.66, -.94], at: [-.815, 1.50, -2.26] },
  arrival: { space: true, kharuun: true, travel: 6.3, fov: 45, from: [-260, 86, -240], to: [-117, 53, -205], at: [0, 2, 2], endAt: [-12, 5, -8] },
};
const exteriorShot = name => !!CAM[name]?.space;


function makeBridge() {
  const k = new Kit(), coal = 0x202d33, steel = 0x405963, ceramic = 0x8e8a70, brass = 0x9a7750, teal = 0x78e3cd, low = 0x417971;
  for (const [x, w, c] of [[0, 7.4, steel], [-6.8, 6.1, coal], [6.8, 6.1, coal]]) k.box(x, -.18, 0, w, .36, 16, c);
  k.box(0, 4.55, 0, 20, .22, 16, coal);
  k.box(0, 2.12, 7.94, 20, 4.23, .16, coal);
  k.box(0, .38, -7.91, 20, .76, .18, steel);
  k.box(0, 3.82, -7.91, 20, 1.36, .18, coal);
  // The open viewport gets a segmented copper sill and a distinct overhead
  // relief-control spine. Practical emissive strips remain a single Kit batch.
  k.box(0, .77, -7.73, 14.6, .09, .20, brass);
  k.box(0, 3.05, -7.7, 14.2, .075, .14, low, { glow: .7 });
  for (const z of [-5.8, -2.8, .2, 3.2, 6.2]) {
    k.box(0, 4.32, z, 8.5, .16, .22, steel);
    for (const s of [-1, 1]) {
      k.box(s*3.32, 4.20, z, 1.56, .08, .36, brass, { rz: s*.16 });
      k.box(s*1.48, 4.16, z, 1.04, .066, .12, ceramic, { glow: .82 });
    }
  }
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

// The double-return desk has physical copies rather than a generic hologram.
// Marks are abstract local civic forms, not a claim about the Hush itself.
function receipt(kind) {
  const k = new Kit(), paper = kind === 'well' ? 0xa79570 : 0xc8bd9b, ink = 0x354046;
  k.box(0, .011, 0, .63, .022, .47, paper);
  if (kind === 'well') {
    k.box(-.295, .018, 0, .026, .023, .455, 0x6c5947);
    k.box(.295, .018, 0, .026, .023, .455, 0x6c5947);
  } else k.box(0, .024, -.198, .59, .02, .055, 0x936d49);
  // A press impression vs engraved slate. Same gap is marked on both,
  // but the independently made evidence uses differing side markers.
  const signal = kind === 'dispatch' ? [.065, .13, .10, .09, .12, .05, .14] : [.15, .055, .115, 0, .08, .16, .10];
  for (let n = 0; n < signal.length; n++) {
    const x = -.25 + n*.082;
    k.box(x, .025, -.09, .067, .007, .018, ink);
    if (signal[n]) k.box(x, .035, .035, .027, .013, signal[n], kind === 'well' ? 0x5d8d83 : 0xa06946);
  }
  for (const x of [-.158, .15]) {
    k.box(x, .026, .15, .19, .012, .007, ink);
    k.box(x-.09, .026, .15, .007, .012, .08, ink);
    k.box(x+.09, .026, .15, .007, .012, .08, ink);
  }
  k.box(-.16, .035, .148, .115, .012, .039, ink, { ry: kind === 'well' ? -.26 : .28 });
  if (kind !== 'dispatch') {
    k.box(.0, .043, -.1, .027, .036, .10, 0xbb8b57);
    k.box(.15, .034, .14, .071, .009, .04, ink);
  }
  return k.build({ cast: false });
}

function convoy() {
  // Existing civil classes, short visual-only formation: no AI, targeting,
  // collision or registration. Geometry/material references are shared.
  return [
    { type: 'shuttle', p: [-64, -9, -98], scale: 1.22 },
    { type: 'shuttle', p: [70, 5, -46], scale: 1 },
    { type: 'freighter', p: [91, -17, 74], scale: .88 },
    { type: 'shuttle', p: [-74, 16, 59], scale: 1.03 },
  ].map((q, i) => {
    const craft = buildShip(q.type), anchor = V3(...q.p);
    craft.position.copy(anchor); craft.scale.setScalar(q.scale); craft.rotation.y = .035*(i-1);
    craft.traverse(o => { o.castShadow = false; });
    return { craft, fallback:craft, anchor, phase: i*1.7, scale:q.scale, yaw:craft.rotation.y, asset:q.type==='freighter'?'relay-courier':'relief-shuttle', lease:null };
  });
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

// Where the commander stands, and how each shot lights him: a warm key high on
// one side, a cold edge from the viewport side and less flat fill, so the face
// models instead of washing out.
const MARK = Object.freeze({ p: [-.82, 0, -2.27], yaw: .29 });
const PORTRAIT = Object.freeze({
  vale: { key: 17, rim: 8, eye: .3, sky: .22, warm: .12, edge: .5, desk: 2.5 },
  last: { key: 15, rim: 10, eye: .22, sky: .18, warm: .1, edge: .45, desk: 2.5 },
  two: { key: 9, rim: 4, eye: .2, sky: .72, warm: 1.1, edge: 1.7, desk: 11 },
  wide: { key: 8, rim: 4, eye: .2, sky: .85, warm: 1.5, edge: 2, desk: 14 },
  dispatch: { key: 8, rim: 4, eye: .2, sky: .9, warm: 1.6, edge: 2.3, desk: 16 },
  late: { key: 9, rim: 5, eye: .2, sky: .6, warm: .9, edge: 1.4, desk: 9 },
});
function captainLights(bridge) {
  const coarse = globalThis.matchMedia?.('(pointer:coarse)').matches;
  const key = new THREE.SpotLight(0xffe6d6, 0, 7, .42, .75, 2);
  key.position.set(-2.45, 2.75, -1.35); key.target.position.set(-.82, 1.45, -2.27);
  if (!coarse) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = .6; key.shadow.camera.far = 5; key.shadow.bias = -.0002; key.shadow.normalBias = .014; key.shadow.radius = 3; }
  const rim = new THREE.SpotLight(0xd9ccf6, 0, 6, .5, .8, 2);
  rim.position.set(.25, 2.6, -3.75); rim.target.position.set(-.82, 1.5, -2.27);
  const eye = new THREE.PointLight(0xfff1e0, 0, 2.2, 2);
  eye.position.set(-.45, 1.66, -1.55);
  // A soft pool of contact shadow where his boots meet the deck.
  const size = 48, pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot(x / (size - 1) - .5, y / (size - 1) - .5) * 2;
    pixels[(y * size + x) * 4 + 3] = Math.round(190 * Math.max(0, 1 - d) ** 1.6);
  }
  const texture = new THREE.DataTexture(pixels, size, size); texture.needsUpdate = true; texture.magFilter = THREE.LinearFilter;
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(.95, .72), new THREE.MeshBasicMaterial({ color: 0, map: texture, transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2; contact.position.set(MARK.p[0], .006, MARK.p[2] + .03); contact.visible = false;
  bridge.add(key, key.target, rim, rim.target, eye, contact);
  return { key, rim, eye, contact,
    dispose() { key.shadow?.map?.dispose(); texture.dispose(); contact.geometry.dispose(); contact.material.dispose(); } };
}
const playOpeningCue = ({ name, volume, channel }) => audio.cue?.(name, { volume, channel });

export function makeBridgeFilm({ loadExterior, loadCaptain = loadExterior && loadHero, onCue = playOpeningCue } = {}) {
  const stops = [];
  const timeline = createOpeningTimeline(event => {
    const stop = onCue(event);
    if (typeof stop === 'function') stops.push(stop);
  });
  function stopCues() {
    for (const stop of stops.splice(0)) {
      try { stop(); } catch { /* Continue scene cleanup after audio interruption. */ }
    }
  }
  const bridge = new THREE.Scene(), outside = new THREE.Scene();
  for (const world of [bridge, outside]) {
    world.background = new THREE.Color(0x070d16);
    world.add(new THREE.HemisphereLight(0xc9e2e6, 0x4b596c, world===outside ? .62 : 1.05));
    light(world, 0xd7ecff, world===outside ? 3.0 : 2.3, [3, 6, -8]);
    light(world, 0xffc899, world===outside ? 1.15 : 2.2, [-3, 2, 4]);
    if(world===bridge){world.children.at(-1).name='bridge-warm';world.children.at(-2).name='bridge-edge';world.children.at(-3).name='bridge-sky';}
    if(world===outside)light(world,0x79c0e8,1.75,[-6,1,-2]);
  }
  const room = makeBridge(), hull = makeHorizon(), fleet = new THREE.Group(), formation = convoy();
  bridge.add(room); outside.add(fleet); fleet.name = 'relief-convoy';
  hull.name = 'measured-horizon-fallback'; fleet.add(hull);
  for (const q of formation) fleet.add(q.craft);
  const cutter = buildShip('finch');
  cutter.name = 'launch-finch'; cutter.scale.setScalar(1.1); cutter.visible = false;
  cutter.traverse(o => { o.castShadow = false; });
  outside.add(cutter);
  const indicator = new THREE.Mesh(new THREE.BoxGeometry(.28, .013, .04),
    new THREE.MeshBasicMaterial({ color: 0x78e3cd }));
  indicator.name = 'bridge-receive-indicator'; indicator.visible = false;
  bridge.add(indicator);
  const dispatch = receipt('dispatch'), veyraReturn = receipt('lift'), wellReturn = receipt('well');
  dispatch.position.set(-.25, 1.071, -.82);
  veyraReturn.position.set(-.58, 1.071, -.83); veyraReturn.rotation.y = -.045;
  wellReturn.position.set(.13, 1.071, -.83); wellReturn.rotation.y = .06;
  dispatch.name = 'dispatch-evidence'; veyraReturn.name = 'veyra-return'; wellReturn.name = 'kharuun-return';
  bridge.add(dispatch, veyraReturn, wellReturn);
  const sky = [stars(), stars()];
  bridge.add(sky[0]); outside.add(sky[1]);
  const orbitVeyra = makeVeyraBackdrop(), wallVeyra = orbitVeyra.clone();
  wallVeyra.scale.setScalar(.004); wallVeyra.position.set(-18, 100, -265);
  orbitVeyra.scale.setScalar(.021); orbitVeyra.position.set(-330, -440, 1100);
  // One film-owned full pair shared by both views; clone film-local materials
  // exactly as before and release their unrendered source materials once.
  const backdropGeometries=orbitVeyra.children.map(m=>m.geometry);
  const sourceMaterials=orbitVeyra.children.map(m=>m.material), backdropMaterials=[], windowGeometries=[];
  for(const group of [wallVeyra,orbitVeyra])group.traverse(o=>{if(!o.isMesh||!o.material?.fragmentShader)return;const m=o.material.clone();
    m.fragmentShader=m.fragmentShader.replace('a1*.14*(1.-.7*sink)+a2*.2+a3*.34','a1*.085*(1.-.7*sink)+a2*.12+a3*.18').replace(')*g*1.25',')*g*.78').replace('vec3(1.,.36,.18),vec3(.35,.68,.8)','vec3(.65,.38,.24),vec3(.30,.60,.82)').replace('vec3(1.,.4,.2),vec3(.4,.74,.9)','vec3(.68,.40,.26),vec3(.34,.65,.92)');
    o.material=m;backdropMaterials.push(m);
  });
  for(const material of sourceMaterials)material.dispose();
  const orbitKharuun = makeKharuunBackdrop(), wallKharuun = orbitKharuun.clone();
  orbitKharuun.scale.setScalar(.25); orbitKharuun.position.set(272, -295, 1050);
  wallKharuun.scale.setScalar(.049); wallKharuun.position.set(-19, 54, -267);
  wallVeyra.name = 'bridge-veyra'; wallKharuun.name = 'bridge-kharuun'; orbitVeyra.name = 'exterior-veyra'; orbitKharuun.name = 'exterior-kharuun';
  bridge.add(wallVeyra, wallKharuun); outside.add(orbitVeyra, orbitKharuun);
  // Warm service lights and restrained cooler viewport fill. No shadow target
  // or postprocessing allocation is added to gameplay's renderer.
  const practical = new THREE.PointLight(0xffc68a, 18, 8, 2);
  practical.position.set(-.25, 2.9, -.65); bridge.add(practical);
  const rim = new THREE.PointLight(0x98d6e1, 9, 7, 2);
  rim.position.set(-1.9, 2.02, -3.7); bridge.add(rim);
  const consoleFill=new THREE.PointLight(0x55d9d7,5,4,2);consoleFill.position.set(0,1.7,-4.4);bridge.add(consoleFill);
  const vale = makePerson({ species: 'crested', skin: 0x527bb5, bone: 0xae9472, crest: 'ridge', hairStyle: -1,
    coat: 0x20373b, coat2: 0x7d8b79, trousers: 0x263238, height: 1.83, build: .94, scarf: 0x857c62, sash: amber });
  vale.name = 'valech'; vale.position.set(-.82, .104, -2.27); vale.rotation.y = .29;
  // Disposable costume accents on the shared joints, not an extra actor rig.
  const cuff = new Kit().box(0, -.17, 0, .111, .085, .115, 0x465d63).box(.055, -.16, .0, .011, .049, .08, 0x8f8e73).build({ cast: false });
  const badge = new Kit().box(-.095, .462, .107, .061, .025, .019, 0xa26e46).build({ cast: false });
  const pouch = new Kit().box(.161, -.013, .062, .112, .127, .111, 0x856845).box(.161, .055, .068, .121, .025, .121, 0xb09362).build({ cast: false });
  vale.userData.j.foreL.add(cuff); vale.userData.j.torso.add(badge); vale.userData.j.hips.add(pouch);
  const quill = makePerson({ skin: 0x613d34, hair: 0x163537, hairStyle: 2, coat: 0x62665b, coat2: 0xc1a775, height: 1.77, trousers: 0x443734, build: .96 });
  quill.name = 'quill'; quill.position.set(1.23, .105, -2.57); quill.rotation.y = -.36;
  // Match dressHero's look exactly so both rigs share the existing geometry cache.
  const ivo = makePerson(heroLook({ ...PROLOGUE_PILOT_LOOK, blade: true }));
  ivo.name = 'ivo-serrat'; ivo.position.set(.60, 0, -2.08); ivo.rotation.y = -.41; ivo.visible = false;
  bridge.add(vale, quill, ivo);
  const camera = new THREE.PerspectiveCamera(42, 1, .035, 5600);
  const from = V3(), to = V3(), aim = V3(), aimTo = V3(), quillMark = V3();
  let battle = null;
  const portrait = captainLights(bridge), skyLight = bridge.getObjectByName('bridge-sky'), warmLight = bridge.getObjectByName('bridge-warm'), edgeLight = bridge.getObjectByName('bridge-edge');
  const floorY = 0, officerAt = V3(1.23, 1.6, -2.57), pilotAt = V3(.60, 1.59, -2.08);
  let hero = null, acting = null, heroMounted = false;
  // The close-up model loads beside the set. It takes the commander's mark at a
  // cut; if it is late or fails, the catalogued figure plays the shot.
  const captainReady = loadCaptain ? Promise.resolve().then(() => loadCaptain()).then(model => {
    if (disposed) { model.dispose(); return false; }
    hero = model; return true;
  }).catch(() => false) : Promise.resolve(false);
  function mountCaptain() {
    if (heroMounted || !hero || !interiorMounted) return;
    hero.scene.position.set(MARK.p[0], floorY, MARK.p[2]); hero.scene.rotation.y = MARK.yaw;
    for (const m of hero.meshes) { m.castShadow = true; m.receiveShadow = true; }
    // Only the bridge-window backdrop needs a lower tessellation with the
    // detailed actor. Keep the same sphere radius and shaders; the
    // exterior shots retain the original full-resolution film-owned pair.
    wallVeyra.traverse(m=>{
      if(!m.isMesh||m.geometry?.type!=='SphereGeometry')return;
      const p=m.geometry.parameters, shell=m.material.side===THREE.BackSide;
      m.geometry=new THREE.SphereGeometry(p.radius,shell?64:96,shell?48:64,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);
      windowGeometries.push(m.geometry);
    });
    bridge.add(hero.scene); acting = createPerformance(hero);
    actors[0].model.visible = false; portrait.contact.visible = true; heroMounted = true;
  }
  let shot, speaker, disposed = false, exteriorLease = null, exteriorMounted = false, privateScene = false;
  let interiorLeases = null, interiorMounted = false, actors = [], catalogReturns = null;
  // The approved exterior shares the ship's origin and camera scale. Only
  // mount it at the launch cut, never switch assets halfway through a shot.
  // Late/failed loads leave the existing frame intact; ending the film
  // releases the lease even if it arrives after the scene was disposed.
  const ready = loadExterior ? Promise.resolve().then(() => loadExterior(BRIDGE_ASSETS.exterior.id)).catch(() => loadExterior('measured-horizon')).then(lease => {
    if (disposed) { lease.release(); return false; }
    exteriorLease = lease;
    return true;
  }).catch(() => false) : Promise.resolve(false);
  // Existing registered civil craft, one bounded lease per visual role, with
  // original geometry as fallback. Mount completed leases at an authored cut.
  const escortReady=loadExterior?Promise.all(formation.map(async q=>{
    try{const lease=await loadExterior(q.asset);if(disposed){lease.release();return false;}q.lease=lease;return true;}catch{return false;}
  })):Promise.resolve([]);
  function mountEscorts(){for(const q of formation){if(!q.lease||q.craft!==q.fallback)continue;
    const m=q.lease.scene;m.name='catalog-escort-'+q.asset;m.position.copy(q.anchor);
    m.scale.setScalar(q.scale*(q.asset==='relay-courier'?2.0:1));m.rotation.y=q.yaw;
    m.traverse(o=>{o.castShadow=false;});q.fallback.visible=false;fleet.add(m);q.craft=m;
  }}
  // Atomic room/cast swap at a cut only. A missing model never leaves a
  // character standing through a table or the player staring at a blank set.
  const interiorKeys = ['interior', 'dressing', 'commander', 'officer', 'returns'];
  const interiorReady = loadExterior ? Promise.allSettled(interiorKeys.map(k => Promise.resolve().then(() => loadExterior(BRIDGE_ASSETS[k].id)))).then(results => {
    const leases = results.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
    if (disposed || leases.length !== interiorKeys.length) { for (const l of leases) l.release(); return false; }
    interiorLeases = Object.fromEntries(interiorKeys.map((k,i) => [k,leases[i]])); return true;
  }) : Promise.resolve(false);
  function mountInterior() {
    if (interiorMounted || !interiorLeases) return;
    for (const k of interiorKeys) {
      const model = interiorLeases[k].scene;
      model.name = 'catalog-'+k; bridge.add(model);
    }
    const cast = [{ key:'commander', p:[-.82,0,-2.27], yaw:.29 }, { key:'officer', p:[1.23,0,-2.57], yaw:-.36 }];
    actors = cast.map(q => {
      const lease = interiorLeases[q.key], model = lease.scene;
      model.position.fromArray(q.p); model.rotation.y = q.yaw;
      const mixer = new THREE.AnimationMixer(model);
      const clips = Object.fromEntries(lease.animations.map(c=>[c.name,c]));
      return { mixer, model, clips, actions: [] };
    });
    catalogReturns = interiorLeases.returns.scene; catalogReturns.position.set(-.285,.921,-.80);
    dispatch.position.y = .921;
    room.visible = vale.visible = quill.visible = false;
    interiorMounted = true;
  }
  function poseActor(actor, ...clips) {
    actor.mixer.stopAllAction();
    actor.actions = [];
    for (const clip of clips) {
      const c = actor.clips[clip] || actor.clips.Idle || Object.values(actor.clips)[0];
      if (c && !actor.actions.some(({ action }) => action.getClip() === c)) {
        const action = actor.mixer.clipAction(c).reset().play();
        actor.actions.push({ action, duration: c.duration });
      }
    }
  }
  function sampleActor(actor, seconds, walk, blend, still) {
    const walking = walk && actor.actions.length > 1;
    for (const [i, { action, duration }] of actor.actions.entries()) {
      action.time = still ? Math.min(.8, duration * .45) : walking && i === 0
        ? walk.cycleTime % duration : Math.min(walking ? Math.max(0, seconds - 2.25) : seconds, Math.max(0, duration - .001));
      action.setEffectiveWeight(walking ? i === 0 ? 1 - blend : blend : 1);
    }
    actor.mixer.update(0);
  }
  const scene = () => exteriorShot(shot) ? outside : bridge;
  return {
    ready, escortReady, interiorReady, captainReady, get interiorMounted() { return interiorMounted; }, get exteriorMounted() { return exteriorMounted; },
    get captainMounted() { return heroMounted; }, get captainLoaded() { return !!hero; },
    prepareBattle(){if(disposed)return Promise.resolve(false);if(!battle)battle=mountOpeningBattle({loadExterior});return battle.ready;},
    get battleFittings(){return battle?.fitted??0;},
    get shot() { return shot; }, get elapsed() { return timeline.seconds; },
    pause(value) { timeline.pause(value); if (value) stopCues(); },
    get escortCount(){return formation.filter(q=>q.craft!==q.fallback).length;},
    get camera() { return camera; },
    get scene() { return scene(); },
    cue(page) {
      if (disposed || !CAM[page.shot]) return;
      const presentVeyra = page.shot === 'reveal' && page.era === 'present';
      const battleShot = BATTLE_SCRIPT.some(q=>q.shot===page.shot);
      if(battleShot){if(!battle)battle=mountOpeningBattle({loadExterior});if(!battle.group.parent)outside.add(battle.group);battle.cut();}
      if(!battleShot && battle){battle.dispose();battle=null;}
      fleet.visible=!battleShot&&!presentVeyra;
      privateScene = battleShot || ['approach', 'late', 'reports', 'last', 'arrival'].includes(page.shot);
      if (exteriorShot(page.shot) && !presentVeyra && exteriorLease && !exteriorMounted) {
        hull.visible = false; exteriorLease.scene.name = 'measured-horizon-catalog'; fleet.add(exteriorLease.scene); exteriorMounted = true;
      }
      if (exteriorShot(page.shot) && !presentVeyra)mountEscorts();
      if (!exteriorShot(page.shot)) { mountInterior(); mountCaptain(); }
      shot = presentVeyra ? 'present-veyra' : page.shot; speaker = page.who;
      stopCues(); timeline.cut(OPENING_CUES[shot] ?? []);
      acting?.reset(); cutter.visible = shot === 'launch';
      indicator.visible = shot === 'desk' || shot === 'late';
      ivo.visible = shot === 'two'; ivo.position.y = interiorMounted ? 0 : .105;
      quill.visible = !interiorMounted && !ivo.visible;
      if (interiorMounted) actors[1].model.visible = !ivo.visible;
      dispatch.position.x = -.25;
      if (!exteriorShot(shot)) {
        quill.position.set(1.23, .105, -2.57); quill.rotation.y = -.36;
        if (interiorMounted) {
          actors[1].model.position.set(1.23, 0, -2.57); actors[1].model.rotation.y = -.36;
        }
      }
      if (interiorMounted && !exteriorShot(shot)) {
        const offer = shot === 'dispatch' || shot === 'reports';
        poseActor(actors[0], speaker === VALECH ? (offer?'Offer':'Consult') : 'Idle');
        if (shot === 'wide') poseActor(actors[1], 'Walk', 'Consult');
        else poseActor(actors[1], 'Idle');
      }
      const lit = heroMounted && PORTRAIT[shot];
      portrait.key.intensity = lit ? lit.key : 0; portrait.rim.intensity = lit ? lit.rim : 0; portrait.eye.intensity = lit ? lit.eye : 0;
      if (skyLight) skyLight.intensity = lit ? lit.sky : 1.05;
      if (warmLight) warmLight.intensity = lit ? lit.warm : 2.2;
      if (edgeLight) edgeLight.intensity = lit ? lit.edge : 2.3;
      if (ivo.visible) portrait.key.target.position.copy(pilotAt);
      else portrait.key.target.position.set(-.82, 1.45, -2.27);
      practical.intensity = lit ? lit.desk : 18; // the desk lamp would otherwise fill his face flat
      orbitVeyra.visible = !privateScene; orbitKharuun.visible = privateScene;
      wallVeyra.visible = !privateScene; wallKharuun.visible = privateScene;
      dispatch.visible = !privateScene;
      veyraReturn.visible = wellReturn.visible = privateScene && !interiorMounted;
      if (catalogReturns) catalogReturns.visible = privateScene;
    },
    update(dt, aspect, reduceMotion = false) {
      if (!shot || disposed || !(aspect > 0)) return false;
      const previous = timeline.seconds, t = timeline.step(dt);
      const spec = CAM[shot], progress = reduceMotion ? 1 : smoothCue(Math.min(1, t / spec.travel));
      const walk = shot === 'wide' ? quillBlocking(reduceMotion ? Infinity : t, quillMark) : null;
      const tracked = shot === 'launch' && !reduceMotion && t >= CUTTER_CAMERA_AT;
      from.fromArray(spec.from); to.fromArray(spec.to); from.lerp(to, progress);
      aim.fromArray(spec.at); aimTo.fromArray(spec.endAt ?? spec.at); aim.lerp(aimTo, progress);
      if (shot === 'reveal' && !reduceMotion) {
        sampleTrack(REVEAL_RAIL, t, from);
        sampleTrack(REVEAL_AIM, t, aim);
      }
      if (walk && !walk.arrived) aim.x += .48 * (1 - progress);
      if (shot === 'launch') {
        sampleTrack(CUTTER_TRACK, reduceMotion ? Infinity : t, cutter.position);
        cutter.rotation.y = reduceMotion ? 0 : .9 * (1 - smoothCue(Math.min(1, t / 4)));
        cutter.rotation.z = reduceMotion ? 0 : -.17 * Math.sin(Math.PI * Math.min(1, t / 4.9));
      }
      if (tracked) {
        sampleTrack(CUTTER_CAMERA, t - CUTTER_CAMERA_AT, from).add(cutter.position);
        aim.copy(cutter.position).add(aimTo.set(0, .6, -5.6));
      }
      // A vertical phone uses more camera distance, not a cropped subject.
      const narrow = Math.max(1, Math.min(shot === 'reports' ? 2.5 : spec.space ? 2 : shot === 'wide' || shot === 'two' ? 1.7 : 1.28, (shot === 'reports' ? 1.14 : .88) / aspect));
      camera.position.copy(from).sub(aim).multiplyScalar(narrow).add(aim);
      // Never move a vertical-phone composition through the ship's shell.
      if (!spec.space) {
        camera.position.x = Math.max(-9.5,Math.min(9.5,camera.position.x));
        camera.position.y = Math.max(.3,Math.min(4.34,camera.position.y));
        camera.position.z = Math.max(-7.45,Math.min(7.45,camera.position.z));
      }
      camera.userData.openingShot = tracked ? 'launch-tracking' : shot;
      const fov = (tracked ? 39 : spec.fov) + (aspect < .75 && shot === 'reports' ? 14 : aspect < .75 && shot === 'dispatch' ? 8 : 0);
      camera.lookAt(aim);
      if (camera.aspect !== aspect || camera.fov !== fov) { camera.aspect = aspect; camera.fov = fov; camera.updateProjectionMatrix(); }
      camera.updateMatrixWorld();
      if (battle) battle.update(shot,t,progress,reduceMotion);
      if (spec.space) {
        // Drift in the authored convoy, never game vehicles or combat entities.
        // On reduce-motion, all craft freeze at their final authored position.
        fleet.position.set(0, 0, 20*(1-progress));
        for (const q of formation) {
          q.craft.position.copy(q.anchor);
          q.craft.position.y += reduceMotion ? 0 : Math.sin(t*.7+q.phase)*1.8;
          q.craft.position.z += 12*(1-progress);
        }
      } else {
        if (indicator.visible) {
          const level = reduceMotion ? 1 : smoothCue(Math.min(1, t / .86));
          indicator.position.set(-.25, interiorMounted ? .929 : 1.086, -.56);
          indicator.scale.set(.14 + .86 * level, 1, 1);
        }
        if (shot === 'dispatch') dispatch.position.x = -.25 + .18 * smoothCue(Math.min(1, Math.max(0, (t - .63) / 1.24)));
        if (ivo.visible) {
          const grip = reduceMotion ? 1 : smoothCue(Math.min(1, t / 1.9));
          if (reduceMotion) ivo.userData.a.first = true;
          animatePerson(ivo, { talk: !reduceMotion && t > .32 && t < 4.2 }, reduceMotion ? 0 : t - previous);
          ivo.rotation.y = -.42 - .21 * grip;
          ivo.userData.j.head.rotation.y = -.10 - .13 * grip;
        }
        if (interiorMounted) {
          if (walk) {
            actors[1].model.position.copy(quillMark); actors[1].model.rotation.y = walk.yaw;
            officerAt.set(quillMark.x, 1.6, quillMark.z);
          } else officerAt.set(1.23, 1.6, -2.57);
          const blend = reduceMotion ? 1 : smoothCue(Math.min(1, Math.max(0, (t - 2.25) / .55)));
          sampleActor(actors[0], t, null, 0, reduceMotion);
          sampleActor(actors[1], t, walk, blend, reduceMotion);
        }
        if (heroMounted) {
          // He speaks to the room in his own shots and watches whoever else has the floor.
          const mine = speaker === VALECH, offering = shot === 'dispatch' || shot === 'reports';
          acting.update(reduceMotion ? .8 : t, { still: reduceMotion, speaking: mine && t < 5.2,
            gesture: mine ? (offering ? 'offer' : t > .6 && t < 5 ? 'consult' : 'rest') : 'rest',
            look: ivo.visible ? pilotAt : speaker === OFFICER ? officerAt : camera.position });
        }
        if (interiorMounted) return true;
        if (walk) { quill.position.copy(quillMark); quill.position.y = .105; quill.rotation.y = walk.yaw; }
        const reveal = privateScene && (shot === 'reports' || shot === 'last'), gesture = shot === 'dispatch' || reveal;
        const blend = reduceMotion ? 1 : smoothCue(Math.min(1, t / 1.8));
        const talking = speaker === VALECH && t < 4.2, officerTalking = speaker === OFFICER && t < 3.7;
        if (reduceMotion) for (const actor of [vale, quill]) actor.userData.a.first = true;
        animatePerson(vale, { talk: talking && !reduceMotion, pitch: gesture ? -.18 : 0 }, reduceMotion ? 0 : t - previous);
        animatePerson(quill, { speed: walk?.speed ?? 0, talk: officerTalking && !reduceMotion && (!walk || walk.arrived) }, reduceMotion ? 0 : t - previous);
        const j = vale.userData.j, q = quill.userData.j;
        // Deliberate human-scale performance: look down at the same desk, open
        // hand, track the officer, then return to the listener. No action gate.
        j.head.rotation.x = gesture ? .29*blend : .045;
        j.head.rotation.y = reveal ? -.12*blend : shot === 'two' ? .24*blend : -.10;
        j.armL.rotation.x = gesture ? -.64*blend : j.armL.rotation.x;
        j.foreL.rotation.x = gesture ? -.58*blend : j.foreL.rotation.x;
        q.head.rotation.y = -.29*blend;
        q.head.rotation.x = privateScene ? .09 : -.025;
        if (reveal) {
          veyraReturn.position.x = -.58 - .054*blend;
          wellReturn.position.x = .13 + .045*blend;
        }
      }
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true; stopCues();
      indicator.geometry.dispose(); indicator.material.dispose();
      exteriorLease?.release(); exteriorLease = null; exteriorMounted = false;
      hero?.dispose(); hero = acting = null; heroMounted = false; portrait.dispose();
      for(const q of formation){q.lease?.release();q.lease=null;}
      for(const m of backdropMaterials)m.dispose();
      for(const g of backdropGeometries)g.dispose();
      orbitKharuun.geometry.dispose(); orbitKharuun.material.dispose();
      for(const g of windowGeometries)g.dispose();
      for (const actor of actors) { actor.mixer.stopAllAction(); actor.mixer.uncacheRoot(actor.model); }
      for (const l of Object.values(interiorLeases ?? {})) l.release();
      interiorLeases = null; actors = []; catalogReturns = null; interiorMounted = false;
      for (const m of [room, hull, cuff, badge, pouch, dispatch, veyraReturn, wellReturn]) m.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      for (const p of sky) { p.geometry.dispose(); p.material.dispose(); }
      disposeHeroBlade(ivo); for (const p of [vale, quill, ivo]) if (p.userData.cloth) p.userData.j.hips.children[0].geometry.dispose();
      battle?.dispose(); battle=null;
      fleet.clear(); bridge.clear(); outside.clear();
    },
  };
}
