// Things to find in the city: Listener echoes (short memories, each raises max focus) and lost cargo crates (credits).
// Placed on district walk nodes with their own rng. Found ids live in G.flags.finds, so saves keep them.
import { THREE, G, V3, rng } from './core.js';
import { roots } from './world.js';
import { P, applyStats } from './player.js';
import { extraBonus } from './rpg.js';
import { bump, note } from './journal.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const ECHOES = [
  ['The Bell Door', 'A bell rings over a door that has been bricked up for years. Someone behind it says your name, gently, as if it were a warning.'],
  ['Glass Roof', 'Snow on a glass roof. A hand that does not shake while it writes a letter you never sent.'],
  ['Thirty-One Steps', 'Counting the steps down to a cellar. Thirty-one, thirty-two. Then you stop, because the quiet has started to listen back.'],
  ['Warm Kettle', 'A kettle that never quite boils and a voice that never quite stops. The kindest thing you remember, and you do not know why.'],
  ['Chalk Line', 'A child\'s chalk line runs round a wall and stops short of one door. Someone is still waiting for the rest of it.'],
  ['Two Blades', 'Two blades of light crossed in a window. Neither of you would be the first to lower.'],
  ['Uphill Water', 'Water running uphill through a grate. A teacher with ink on both hands says: sit, be still, and then speak.'],
  ['Younger Voice', 'Your own voice, younger, saying: keep the quiet part of you where you can reach it.'],
  ['Lamp Oil', 'The smell of lamp oil and wet wool in a room with no windows. Someone laughing at a joke you did not hear.'],
];
const CRATES = 2, SPACING = 22, REACH = 2.2, RISE = 2.5;

let root, echoGeo, echoMat, boxGeo, boxMat, stripeGeo, stripeMat, built = false, lastEchoes = -1;
const items = [];
const found = () => { const f = G.flags.finds; return Array.isArray(f) ? f : (G.flags.finds = []); };
const echoesFound = () => found().filter(id => id.startsWith('echo')).length;
// One focus point per echo, read through the stat system (rpg.js stat)
extraBonus.push(key => (key === 'focusMax' ? echoesFound() : 0));

// Nodes that can be walked to from where the player arrives. prunePaths leaves some nodes with no links.
export function reachable(pl) {
  const s = pl.spots?.spawn || pl, N = pl.nodes; let a = -1, bd = 1e9;
  N.forEach((n, i) => { const d = Math.hypot(n[0] - s.x, n[2] - s.z); if (pl.links[i].length && d < bd) { bd = d; a = i; } });
  if (a < 0) return N;
  const seen = new Set([a]); for (const k of seen) for (const n of pl.links[k]) seen.add(n);
  return N.filter((n, i) => seen.has(i));
}

export function initFinds() {
  if (built) return; built = true;
  root = new THREE.Group(); roots.city.add(root);
  echoGeo = new THREE.SphereGeometry(.32, 12, 8); echoMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7fd6d0).multiplyScalar(2.2) });
  boxGeo = new THREE.BoxGeometry(1, .8, .8).translate(0, .4, 0); boxMat = new THREE.MeshLambertMaterial({ color: 0x6b5a44 });
  stripeGeo = new THREE.BoxGeometry(1.02, .12, .82).translate(0, .82, 0); stripeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa53d).multiplyScalar(2) });
  G.places.forEach((pl, i) => {
    if (pl.zone !== 'city' || pl.under || !pl.nodes?.length) return;
    const r = rng(7001 + i * 131), taken = [], nodes = reachable(pl);
    const spot = () => {
      for (let t = 0; t < 80; t++) {
        const n = nodes[Math.floor(r() * nodes.length)];
        if (taken.every(k => Math.hypot(k[0] - n[0], k[2] - n[2]) > SPACING)) { taken.push(n); return n; }
      }
      return null;
    };
    const e = spot();
    if (e) place('echo' + i, 'echo', e, { title: ECHOES[i % ECHOES.length][0], text: ECHOES[i % ECHOES.length][1] });
    for (let k = 0; k < CRATES; k++) {
      const c = spot();
      if (c) place(`crate${i}_${k}`, 'crate', c, { value: 120 + Math.floor(r() * 9) * 20 });
    }
  });
  for (const it of items) root.add(it.g);
}

function place(id, kind, n, o) {
  const g = new THREE.Group(), pos = V3(n[0], n[1], n[2]);
  if (kind === 'echo') g.add(new THREE.Mesh(echoGeo, echoMat));
  else { g.add(new THREE.Mesh(boxGeo, boxMat), new THREE.Mesh(stripeGeo, stripeMat)); }
  g.position.copy(pos); g.rotation.y = items.length * 1.3;
  items.push({ id, kind, g, pos, phase: items.length * 1.7, ...o });
}

function collect(it) {
  found().push(it.id); it.g.visible = false;
  if (it.kind === 'echo') {
    bump('echoes'); audio.sfx('pickup'); ui.banner(it.title, it.text); note(`Listener echo: ${it.title}`);
  } else {
    G.credits += it.value; bump('crates'); bump('earned', it.value); audio.sfx('pickup');
    ui.toast(`Lost cargo recovered  +${it.value} cr`, 'good'); note(`Lost cargo recovered, ${it.value} credits`);
  }
}

// Called every frame of play. Animates what is left, picks up what the player reaches on foot.
export function updateFinds() {
  if (!built) return;
  const got = found(), echoes = echoesFound(), foot = G.zone === 'city' && G.mode === 'foot' && P.alive, p = P.pos;
  if (echoes !== lastEchoes) { lastEchoes = echoes; applyStats(); }
  for (const it of items) {
    const taken = got.includes(it.id);
    it.g.visible = !taken && p.distanceToSquared(it.pos) < 220 * 220; // too small to see further off, and each costs draw calls
    if (taken) continue;
    if (it.kind === 'echo') it.g.children[0].position.y = 1.3 + Math.sin(G.time * 2 + it.phase) * .15;
    if (foot && Math.abs(p.y - it.pos.y) < RISE && Math.hypot(p.x - it.pos.x, p.z - it.pos.z) < REACH) collect(it);
  }
}

// Read-only view for tests and the journal
export const finds = () => items.map(it => ({ id: it.id, kind: it.kind, found: found().includes(it.id), x: it.pos.x, y: it.pos.y, z: it.pos.z }));
