// One short, authored memory before Halden: no new planet, factions, controls or campaign state.
import { G, V3, Kit } from './core.js';
import { roots, addProvider } from './world.js';
import { height } from './khland.js';
import { P } from './player.js';
import { ui } from './ui.js';
import { makePerson, animatePerson } from './people.js';
import { device } from './hints.js';
import { aimKeyLabel } from './input.js';
import { BLADE_SLOT } from './melee.js';
import { FLAGSHIP, VALECH, bridgeScript } from './prologue-bridge.js';
import { PROLOGUE_TITLE, STAGES, validCheckpoint, advancePrologue, defeated, memoryGroundStage } from './prologue-state.js';

const SPACE_START = [4210, -2940, 1890];
const GATES = [[4210, -2970, 1590], [4260, -2993, 1310]];
// All points are south of Ashwater’s radius-68 perimeter wall.
const GROUND_START = [22, 112], RENDEZVOUS = [22, 96], SIGNAL = [22, 86];
const ground = ([x, z]) => V3(x, height(x, z), z);
const landingMark = () => ground(GROUND_START).add(V3(0, 20, 0));
const landingNear = p => Math.hypot(p.x - GROUND_START[0], p.z - GROUND_START[1]) < 16;
const GUIDE = 'Mara Tesk', PILOT = 'Ivo Serrat';
export const PROLOGUE_PILOT_LOOK = Object.freeze({ skin: 0x926645, hair: 0x282525, hairStyle: 1,
  coat: 0x596975, coat2: 0xa27655, trousers: 0x363b42, scarf: 0x47696d, pouches: true });
const TEXT = {
  flight: ['Follow the two guide rings.', 'Mara: keep the relay shuttle in sight. The first ring is marked on your view.', 'Speed slider, left thumb', 'W / S, mouse', 'Left stick up/down, right stick', 'thr'],
  battle: ['Defend the relay shuttle.', 'Take your time lining up the lone raider.', 'Target, Fire, Boost', 'R, Ctrl or left click, Shift', 'Y, RT, RB', 'target fire boost'],
  chart: ['Open the chart and skip to Kharuun.', 'After the skip, follow the Kharuun marker. Descent starts automatically as you approach.', 'Map → Kharuun → Skip drive', 'M or J → Kharuun → Skip drive', 'Back → Kharuun → Skip drive', 'map'],
  landing: ['Fly down to the landing marker.', 'Slow down, descend over the marked flats, then use Land to touch down and get out.', 'Speed slider, Down, Land', 'S, C, E', 'Left stick down, B, X', 'thr down act'],
  walk: ['Cross the sand to the relay.', 'Mara’s loaned stillblade is in your hand. The quiet answers for a moment. Follow the amber marker.', 'Left thumb, drag to look', 'W A S D, mouse', 'Left stick, right stick', ''],
  defend: ['Clear the ground raider and the gun drone.', 'The relay cannot answer while the raider and drone are jamming it.', 'Fire, Swap, Push, Pull', 'Q: swap, F/R: Push/Pull, Aim/Fire', 'LB: swap, Y / right stick click, LT / RT', 'aim fire down'],
  listen: ['Transmit the water manifest.', 'Get close to the relay console, then use it.', 'Use', 'E', 'X', 'act'],
};
// The first minutes on foot: what is in your hand and what the two Hush controls do, per device.
const KIT_TIP = {
  touch: [['Swap', 'Stillblade or gun'], ['Push', 'Throws enemies back'], ['Pull', 'Draws one to you']],
  keys: [['Q', 'Swap: stillblade or gun'], ['F', 'Push: throws enemies back'], ['R', 'Pull: draws one to you']],
  pad: [['LB', 'Swap: stillblade or gun'], ['Y', 'Push: throws enemies back'], ['R3', 'Pull: draws one to you']],
};

export function createPrologue(engine) {
  let stage = null, ships = [], targets = [], rings = null, relay = null, operator = null, removeCollision = null, promptOpen = false, origin, outbound = false, closeFilm = null, landingCraft = null;
  const dispose = () => {
    closeFilm?.(); closeFilm = null;
    if (ships.length || targets.length) G.api.removeEnts([...ships, ...targets]);
    ships = []; targets = []; rings?.remove(); rings = null; promptOpen = false; outbound = false; landingCraft = null;
    removeCollision?.(); removeCollision = null;
    if (operator) { operator.removeFromParent(); if (operator.userData.cloth) operator.userData.j.hips.children[0].geometry.dispose(); operator = null; }
    if (relay) { relay.removeFromParent(); relay.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); relay = null; }
  };
  function setupRelay() {
    if (relay) return;
    const K = new Kit(), p = ground(SIGNAL), y = p.y;
    K.box(p.x, y + .48, p.z - .72, 1.55, .96, .8, 0x6b6c60);
    K.box(p.x, y + 1.03, p.z - .65, 1.22, .16, .48, 0xb5a088);
    K.box(p.x, y + 1.12, p.z - .58, .57, .055, .22, 0x8de6ce, { glow: 1.4 });
    K.cyl(p.x + .5, y + 1.74, p.z - .88, .038, .064, 1.74, 0x69685b, { seg: 8 });
    K.box(p.x + .5, y + 2.63, p.z - .88, .11, .18, .11, 0xffbd66, { glow: 1.7 });
    const box = { x0: p.x - .775, x1: p.x + .775, y0: y - .04, y1: y + 1.1, z0: p.z - 1.12, z1: p.z - .32 };
    relay = K.build({ cast: false }); roots.kharuun.add(relay);
    const at = ground([25, 85]);
    operator = makePerson({ skin: 0x875a3c, hair: 0x302b25, hairStyle: 2, coat: 0x4a6e68, coat2: 0x83908a,
      trousers: 0x453c34, scarf: 0xd0a05b, height: 1.72, build: .94, pouches: true });
    operator.position.copy(at); operator.rotation.y = -.32; roots.kharuun.add(operator);
    removeCollision = addProvider('kharuun', (x, z, r, out) => {
      if (x + r > box.x0 && x - r < box.x1 && z + r > box.z0 && z - r < box.z1) out.push(box);
    });
  }
  const radio = (speaker, line) => G.api.radio(speaker, line);
  const checkpoint = () => { G.flags.prologue = stage; G.api.save(); };
  function shuttleAt(at, length) {
    const dest = at.clone().add(V3(0, -25, -length));
    const [shuttle] = G.api.spawnShips('shuttle', 'player', 1, at, { name: 'Ashwater relay shuttle', spread: 0, dest, face: dest, passive: true });
    // Same hostility team as the pilot; it is civilian cargo in the story.
    // It can genuinely go down, but the beginner has time to intercept.
    shuttle.prologue = true; shuttle.hull = shuttle.hullMax = 320;
    ships = [shuttle];
  }
  function beat() {
    if (stage === 'flight') {
      rings = G.api.ringSet(GATES.map(q => V3(...q)));
      shuttleAt(V3(...GATES[0]).add(V3(-75, 6, -115)), 2050);
      ui.banner(PROLOGUE_TITLE, 'Veyra high orbit · An earlier run', 'narrative');
      radio(GUIDE, 'Ivo, you’re on the uncounted run. Ashwater needs the receipt before dawn. Take the short line through the amber rings.');
    } else if (stage === 'battle') {
      if (!ships.length) shuttleAt(V3(...GATES[1]).add(V3(-74, 8, -160)), 2050);
      const v = G.veh;
      const at = V3(-14, 0, -205).applyQuaternion(v.q).add(v.pos);
      targets = G.api.spawnShips('scrapper', 'pirate', 1, at, { name: 'Rake One', spread: 0, skill: .05, target: ships[0], face: P.pos });
      for (const e of targets) { e.prologue = true; e.tutorialEase = true; e.ai.fire = 6; e.shield = e.shieldMax = 0; e.hull = e.hullMax = 32; }
      radio(GUIDE, 'One contact, no call sign. It’s between us and the drop. Take your time, then get it off our shuttle.');
    } else if (stage === 'chart') {
      G.api.removeEnts(ships); ships = []; G.target = null;
      radio(VALECH, 'A ready lamp means it can answer. It does not mean it answered. Keep the count open.');
    } else if (stage === 'landing') {
      ui.banner('Kharuun', 'South of Ashwater · Before dawn', 'narrative');
      radio(GUIDE, 'Take us down over the flats. Slow down for the marked landing spot and use Land when ready. The relay is just ahead.');
    } else if (stage === 'walk') {
      ui.banner('Kharuun', 'South of Ashwater · Before dawn', 'narrative');
      radio(GUIDE, 'We’re down. That’s my loaned ribbon in your hand. Try Push or Pull if the quiet answers; neither belongs to you yet.');
    } else if (stage === 'defend') {
      const points = [[10, 90], [36, 94]].map(ground);
      targets = G.api.spawnTroops(['thug', 'wisp'], 'pirate', points, { alert: false });
      for (const e of targets) { e.prologue = true; e.tutorialEase = true; e.hull = e.hullMax = 24; e.cd = 6; }
      targets[0].name = 'Relay raider';
      radio(GUIDE, 'A raider and a gun drone. Find your feet, then clear both. I can’t send a thing through that noise.');
    } else if (stage === 'listen') {
      radio(PILOT, 'They’re down. There’s still a note in the casing. You hear it?');
    }
  }
  function showFilm(script) {
    const opening = stage === 'briefing', onEnd = () => check(opening ? 'launch' : 'close');
    closeFilm = engine.film({
      title: FLAGSHIP, intro: opening ? 'Veyra high orbit · An earlier run' : 'Private log · After receipt',
      script, onEnd, skipLabel: opening ? 'Skip briefing' : 'Skip closing scene',
    });
  }
  function enterStage(next) {
    // Hand the existing orbit entry its normal starting state only after the
    // interactive launch cue. The relay completion similarly owns a closed cut.
    if (next === 'flight' || next === 'debrief') return start(next);
    stage = next; G.flags.prologue = stage;
    // Physical touchdown: the borrowed blade comes out with the pilot.
    if (stage === 'walk') { G.resetPowers?.(); P.focus = P.focusMax; P.weapon = BLADE_SLOT; }
    beat();
    checkpoint();
  }
  function start(next) {
    if (!validCheckpoint(next)) return false;
    dispose();
    stage = next; G.prologueActive = true; G.flags.prologue = stage;
    const film = bridgeScript(next);
    if (film) { checkpoint(); showFilm(film); return true; }
    const orbit = ['flight', 'battle', 'chart'].includes(stage);
    origin = orbit ? V3(...(stage === 'flight' ? SPACE_START : GATES[1])) : ground(['landing', 'walk'].includes(stage) ? GROUND_START : RENDEZVOUS);
    if (orbit) engine.orbit(origin, stage === 'flight' ? V3(...GATES[0]) : V3(...GATES[1]).add(V3(28, -8, -300)));
    else if (stage === 'landing') { engine.surfaceFlight(origin.clone().add(V3(0, 180, 230)), landingMark()); landingCraft = G.veh; setupRelay(); }
    else { engine.ground(origin); setupRelay(); if (memoryGroundStage(stage)) { G.resetPowers?.(); P.focus = P.focusMax; P.weapon = BLADE_SLOT; } }
    beat(); checkpoint();
    return true;
  }
  function finish() { if (!stage) return; dispose(); stage = null; G.prologueActive = false; engine.finish(); }
  function check(event) {
    const next = advancePrologue(stage, event);
    if (next === stage) return false;
    if (next === 'done') { G.api.metricMission?.('complete','prologue'); finish(); } else enterStage(next);
    return true;
  }
  return {
    get active() { return !!stage; }, get stage() { return stage; },
    start, finish, retry() { if (stage) start(stage); },
    permits(from, to) { return !stage || (stage === 'chart' && from === engine.destinationOrbit() && to === 'kharuun'); },
    // Called only after the registered Kharuun arrival succeeded. Fade is owned by crossing().
    arrived() {
      if (stage !== 'chart' || G.zone !== 'kharuun' || G.mode !== 'fly' || G.veh?.zone !== G.zone || !P.alive) return false;
      // Keep the registered crossing's actual aircraft and controls. Never
      // replace the pilot/vehicle or complete the touchdown under the fade.
      dispose();
      origin = ground(GROUND_START);
      landingCraft = G.veh;
      setupRelay();
      return check('arrival');
    },
    interaction() {
      if (stage === 'landing' && !G.crossing && G.mode === 'fly' && landingCraft && G.veh === landingCraft && landingNear(landingCraft.pos)) {
        const it = engine.landingInteraction();
        if (it?.t === 'Land') return it; // shared player-controlled physical landing path
      }
      const p = ground(SIGNAL);
      if (stage !== 'listen' || G.mode !== 'foot' || P.pos.distanceTo(p) > 3.6) return null;
      return { t: 'Send the manifest', f() {
        if (promptOpen || stage !== 'listen') return;
        promptOpen = true;
        ui.choose({ name: GUIDE, sub: 'Ashwater relay', text: [
          'The green lamp stays dark, but a thin note hangs inside the casing. Your palm feels it before your ears do.',
          '“The well workers call that the Hush,” Mara says. “Don’t ask me what it is. We still have to tell them somebody’s coming.”',
          'You send the names on the sheet. Each return lamp blinks. Mara takes back her loaned ribbon; the quiet fades like a half-remembered chord. For tonight, every one of them is counted.',
        ], opts: [{ t: 'Transmit and close the relay', f: () => check('transmit') }], onClose: () => { promptOpen = false; } });
        document.exitPointerLock?.();
      } };
    },
    update(dt) {
      if (operator) animatePerson(operator, { talk: promptOpen ? 1 : 0 }, dt);
      if (!stage || closeFilm || !P.alive || G.safe || G.crossing) return;
      if (stage === 'flight' && rings?.done) { rings.remove(); rings = null; return check('gates'); }
      if (stage === 'battle' && ships.some(s => !s.alive)) {
        ui.toast('The relay shuttle was lost. Back to the interception.', 'bad');
        start('battle');
        return;
      }
      if (stage === 'battle' && defeated(targets)) { targets = []; return check('raiders'); }
      if (stage === 'landing' && G.mode === 'foot' && landingCraft?.parked && G.veh == null && landingCraft.zone === G.zone && landingNear(landingCraft.pos)) {
        landingCraft = null;
        return check('landed');
      }
      if (stage === 'walk' && G.mode === 'foot' && P.pos.distanceTo(ground(RENDEZVOUS)) < 4) return check('atRelay');
      if (stage === 'defend' && defeated(targets)) {
        // Keep the defeated actor handles until cinematic cleanup; the ground
        // raider has a death animation that may still be present at receipt.
        return check('drones');
      }
      // Bound the chart too: only the ordinary Kharuun skip may move the
      // leash, from the interception to the destination's descent envelope.
      const jump = stage === 'chart' && G.skip?.name === 'Kharuun';
      if (jump && G.skip.done) outbound = true;
      const anchor = outbound ? engine.destination() : origin;
      const range = outbound ? engine.arrivalRadius() + 3500 : G.zone === 'space' ? 3800 : stage === 'landing' ? 1500 : 140;
      if (!jump && anchor && P.pos.distanceTo(anchor) > range) {
        ui.toast('Back to the prologue checkpoint', 'info');
        start(stage);
      }
    },
    tip() {
      if ((stage !== 'walk' && stage !== 'defend') || G.hints === false || G.mode !== 'foot') return null;
      return { id: 'memory-kit', keys: KIT_TIP[device()], lit: '' };
    },
    markers() {
      if (stage === 'flight' && rings) return [{ pos: rings.pts[Math.min(rings.next, rings.pts.length - 1)], label: 'Guide ring' }];
      if (stage === 'battle' || stage === 'defend') return targets.filter(e => e.alive && !e.removed && e.zone === G.zone).map(e => ({ pos: e.pos, label: e.name, kind: 'enemy', entity: e }));
      if (stage === 'chart') { const p = engine.destination(); return p ? [{ pos: p, label: 'Kharuun' }] : []; }
      if (stage === 'landing') return [{ pos: landingMark(), label: 'Landing flats' }];
      if (stage === 'walk' || stage === 'listen') return [{ pos: ground(stage === 'walk' ? RENDEZVOUS : SIGNAL), label: 'Ashwater relay' }];
      return [];
    },
    objective() {
      if (!stage || !TEXT[stage]) return null;
      const [text, sub, touch, keys, pad, coach] = TEXT[stage];
      const chapter = STAGES.indexOf(stage);
      return { title: PROLOGUE_TITLE, text, sub: `Scene ${chapter + 1} of ${STAGES.length} · ${sub}`, hint: G.hints === false ? null : {
        keys: [[({ touch, keys: keys.replace('keyboard aim', aimKeyLabel()), pad })[device()], stage === 'chart' ? 'Chart and jump' : 'Controls']], coach,
      } };
    },
  };
}
