// The mounted half of a living settlement (js/settlement.js): hatches, one
// sign atlas, the street's walking townsfolk and keepers, service prompts and
// the two kinds of repeatable work. Everything made here is released by
// dispose(); collision goes into the surface's own box list.
import { G, V3, THREE, Kit } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { note } from './journal.js';
import { addXp } from './rpg.js';
import { dayKey } from './contracts.js';
import { populate, linkNodes } from './crowd.js';
import { forgetRoutines } from './civilian-routines.js';
import * as W from './local-work.js';
import * as S from './settlement.js';

const WOOD = 0x6a4228, TOP = 0x8c6440, IRON = 0x70645c, CLOTH = [0xa8432c, 0x2f6a68, 0xd09a3c, 0x3a4a72, 0xe4d2ac];

// One hatch: a counter with goods, two posts, a cloth hood and a lamp.
function hatch(K, [x, z], y, face, tint) {
  const across = face[0] ? [0, 1] : [1, 0], box = (u, out, h, w, hh, d, c, o) => {
    const px = x + across[0] * u + face[0] * out, pz = z + across[1] * u + face[1] * out;
    // flat: no per-box shade jitter. That stream is shared by every mesh built
    // afterwards, so drawing from it here would recolour other places.
    K.box(px, y + h, pz, across[0] ? w : d, hh, across[0] ? d : w, c, { flat: true, ...o });
  };
  box(0, 0, .5, 2.4, 1, .5, WOOD); box(0, 0, 1.03, 2.6, .08, .66, TOP);
  for (const u of [-1.2, 1.2]) box(u, .05, 1.3, .12, 2.6, .12, WOOD);
  for (let i = 0; i < 6; i++) box(-1.08 + i * .43, -.05, 2.62 - (i % 2) * .02, .43, .08, 1.15, CLOTH[(tint + (i % 2 ? 4 : 0)) % 5]);
  for (let i = 0; i < 4; i++) box(-.8 + i * .5, -.04, 1.2, .2, .24 + (i % 2) * .1, .2, CLOTH[(tint + i) % 5]);
  box(.98, .1, 2.2, .14, .2, .14, 0xffc070, { glow: 2.4 });
  box(.98, .1, 2.38, .2, .06, .2, IRON);
}

// Every label in one canvas and one mesh, so a settlement's signs cost one draw.
function signs(rows) {
  const W0 = 512, H = 96, cv = document.createElement('canvas'); cv.width = W0; cv.height = H * rows.length;
  const c = cv.getContext('2d');
  rows.forEach(({ text }, i) => {
    c.fillStyle = '#402418'; c.fillRect(0, i * H, W0, H);
    c.strokeStyle = '#ffdca8'; c.lineWidth = 5; c.strokeRect(8, i * H + 8, W0 - 16, H - 16);
    c.fillStyle = '#ffdca8'; c.font = '800 56px "Saira Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, W0 / 2, i * H + H / 2 + 2);
  });
  const pos = [], uv = [], index = [];
  rows.forEach(({ at: [x, y, z], face }, i) => {
    const w = 2.3, h = w * H / W0, across = face[0] ? [0, -face[0]] : [face[1], 0], v1 = 1 - i / rows.length, v0 = 1 - (i + 1) / rows.length, k = i * 4;
    for (const [u, t] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) pos.push(x + across[0] * u * w, y + (t - .5) * h, z + across[1] * u * w);
    uv.push(0, v0, 1, v0, 1, v1, 0, v1); index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index); geometry.computeBoundingSphere();
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
  return { mesh: new THREE.Mesh(geometry, material), dispose() { geometry.dispose(); material.dispose(); map.dispose(); } };
}

export function mountSettlement(def, { parent, boxes, height }) {
  const session = G.flags, handles = [], at = ([x, z]) => V3(x, height(x, z), z);
  let disposed = false, built = null, atlas = null, folk = null;
  const here = () => G.places.find(p => p.id === def.place && p.zone === def.zone);
  const live = () => !disposed && G.flags === session && G.zone === def.zone && G.mode === 'foot' && !G.prologueActive && !!G.player?.alive;
  const near = (spot, r = 4.4) => live() && G.api.playerPos().distanceTo(at(spot)) < r;
  const handle = (spot, label, fn, show = () => true, r = 2.4) => {
    const h = G.api.interact({ zone: def.zone, pos: at(spot).add(V3(0, 1, 0)), r, footOnly: true, label,
      f: () => { if (show() && near(spot, r + 2)) fn(); } });
    handles.push({ h, show });
  };
  const choose = (name, sub, text, opts) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Leave' }] });
  const done = (r, text) => {
    audio.sfx(r.ok ? (r.good === false ? 'ui' : 'win') : 'deny');
    ui.toast(r.ok ? text : r.why, r.ok ? (r.good === false ? 'info' : 'good') : 'info');
    if (r.ok) G.api.save();
  };

  // ------------------------------------------------------------ street fixtures
  const K = new Kit(), rows = [];
  def.services.forEach((s, i) => {
    const q = S.spots(s);
    if (q.counter) {
      const [x, z] = q.counter, y = height(x, z), wide = s.face[0] ? [.33, 1.3] : [1.3, .33];
      hatch(K, q.counter, y, s.face, i);
      boxes.push({ x0: x - wide[0], x1: x + wide[0], y0: y - .2, y1: y + 1.1, z0: z - wide[1], z1: z + wide[1] });
    }
    // Over the hatch hood, unless the data hangs it somewhere clearer.
    const sign = s.signAt || (q.counter && [q.counter[0] + s.face[0] * .62, height(...q.counter) + 2.92, q.counter[1] + s.face[1] * .62]);
    if (sign) rows.push({ text: s.sign, at: sign, face: s.face });
  });
  built = K.build({ staticBuffers: true }); parent.add(built);
  atlas = signs(rows); parent.add(atlas.mesh);

  // ------------------------------------------------------------ townsfolk
  // Walk nodes on clear street only; the graph uses the same boxes as the player.
  const place = here();
  if (place) {
    const nodes = [], { x: [x0, x1], z: [z0, z1], step } = def.walk;
    for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) {
      const y = height(x, z);
      if (!boxes.some(b => x >= b.x0 - .9 && x <= b.x1 + .9 && z >= b.z0 - .9 && z <= b.z1 + .9 && b.y0 < y + 1.4 && b.y1 > y + .1)) nodes.push([x, y, z]);
    }
    place.nodes = nodes; place.links = linkNodes(nodes, boxes, 13); place.folk = def.folk; place.seed = def.seed;
    populate(place); folk = place;
    // The first few residents stand behind the hatches instead of walking.
    def.services.filter(s => s.keeper).forEach((s, i) => {
      const q = place.people[i]; if (!q) return;
      const p = at(S.spots(s).keeper), [name, job] = s.keeper;
      Object.assign(q, { x: p.x, y: p.y, z: p.z, stationary: p.toArray(), merchant: s.kind === 'counter' ? s.id : undefined,
        name, job, sp: 'human', species: 'human', sk: [0xe0b08c, 0xb98562, 0x8a5a3e][i % 3], robe: false, yaw: Math.atan2(s.face[0], s.face[1]), wait: 0, routine: undefined });
    });
  }

  // ------------------------------------------------------------ services
  for (const s of def.services) {
    const spot = S.spots(s).front;
    if (s.kind === 'counter') handle(spot, s.label, () => G.api.shop(s.id));
    if (s.kind === 'rest') handle(spot, s.label, () => choose(s.name, s.sub,
      `${s.text} ${s.cost} credits.`,
      [{ t: `Rest (${s.cost} cr)`, off: G.credits < s.cost, f: () => {
        if (!near(spot)) return;
        done(S.rest(G.player, s.cost, n => G.api.heal(n)), 'You slept. Full health.');
      } }]));
    if (s.kind === 'board') handle(spot, s.label, () => board(s, spot));
  }
  function board(s, spot) {
    const day = dayKey(), left = S.remaining(def, day), w = S.workOf(def), u = def.upkeep;
    const state = left.length ? `On your round: ${left.map(i => u.points[i].name).join(', ')}.`
      : w.day >= day ? 'Today\'s round is filed.' : `${u.perDay} fittings need a look today.`;
    choose(s.name, s.sub, `${state} Town upkeep stands at ${w.kept} of ${S.KEPT_MAX}; a well kept town charges less at its counters.${s.more ? ` ${s.more()}` : ''}`,
      left.length || w.day >= day ? [] : [{ t: 'Take today\'s round', f: () => {
        if (day !== dayKey() || !near(spot)) return;
        const r = S.startUpkeep(def, day);
        done(r, r.ok && `Round taken: ${r.points.map(i => u.points[i].name).join(', ')}.`);
      } }]);
  }
  def.upkeep?.points.forEach((point, i) => {
    const show = () => S.remaining(def).includes(i);
    handle(point.at, `Inspect the ${point.name.toLowerCase()}`, () => {
      const day = dayKey(), [seen] = S.fault(def, i, day);
      choose(point.name, def.upkeep.title, `${seen}.`, Object.entries(def.upkeep.fixes).map(([id, t]) => ({ t, f: () => {
        if (day !== dayKey() || !near(point.at)) return;
        const r = S.repair(def, i, id, day);
        if (r.ok && r.good) addXp(12, 'Settlement upkeep');
        if (r.ok && r.clean) note(def.upkeep.log);
        done(r, r.ok && `${r.good ? 'Right.' : 'Not what it needed.'} ${r.why} ${r.paid} cr.${r.finished ? r.clean ? ` ${def.upkeep.praise}` : ' Round filed.' : ''}`);
      } })));
    }, show);
  });
  const errand = def.errand;
  if (errand) handle(errand.from, errand.fromLabel, () => {
    const r = S.collectRun(def);
    done(r, errand.collected);
  }, () => S.workOf(def).run === 1, 4);

  // The lines the errand's contact adds to their own dialogue; the host
  // runtime hands them to whoever owns that prompt.
  function contactOptions() {
    const out = [], w = S.workOf(def), session_ = G.flags;
    const still = () => live() && G.flags === session_;
    if (def.parts) out.push({ t: def.parts.label, f: () => { if (still()) G.api.shop(def.parts.id); } });
    if (!errand) return out;
    if (w.run === 2) out.push({ t: errand.handOver, f: () => {
      if (!still()) return;
      const r = S.deliverRun(def);
      if (r.ok) { addXp(30, errand.title); note(errand.log); }
      done(r, r.ok && errand.paid(r.credits));
    } });
    else if (w.run === 0 && w.runDay < dayKey() && (!errand.open || errand.open())) out.push({ t: errand.ask, f: () => {
      if (!still()) return;
      done(S.acceptRun(def), errand.accepted);
    } });
    return out;
  }

  const point = () => {
    const run = S.workOf(def).run;
    if (run) return run === 1 ? { spot: errand.from, text: errand.fetch } : { spot: errand.to, text: errand.carry };
    const i = S.remaining(def)[0];
    return i === undefined ? null : { spot: def.upkeep.points[i].at, text: `Inspect the ${def.upkeep.points[i].name.toLowerCase()}` };
  };
  const api = {
    contactOptions,
    update() { for (const { h, show } of handles) h.zone = show() ? def.zone : ''; },
    objective() { const p = point(); return p ? { title: S.workOf(def).run ? errand.title : `${def.name} upkeep`, text: p.text } : null; },
    marker() { const p = point(); return p ? { pos: at(p.spot), label: p.text } : null; },
    dispose() {
      disposed = true;
      for (const { h } of handles) h.remove();
      built.removeFromParent(); built.traverse(o => o.geometry?.dispose());
      atlas.mesh.removeFromParent(); atlas.dispose();
      if (folk) { forgetRoutines(folk); folk.people = []; folk.nodes = []; folk.links = []; }
    },
  };
  api.update();
  return api;
}
