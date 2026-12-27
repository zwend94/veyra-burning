// The market row on the Spindle: one stall for each of the six markets, its sign and crates following that market's
// prices, and a display above them that changes with the daily contract clock. Flying up to any of them opens a price
// board. Nothing is traded here: goods are still bought and sold at the markets, or every price gap could be had at once.
// board, signLines, daily and layout are pure (tests/orbital.mjs). Every Kit call is flat, so the shared tint jitter is
// never drawn from and nothing built later changes colour.
import { THREE, G, V3, Kit, rng, hash2, mats, clamp } from './core.js';
import { roots, addProvider } from './world.js';
import { SPINDLE } from './orbittraffic.js';
import * as E from './economy.js';
import * as R from './rpg.js';
import { merchant } from './merchants.js';
import { freed } from './commerce.js';
import { dayKey } from './contracts.js';

const COLOR = { saltroot: 0x8aa04a, coolant: 0x3a9ad0, lumen: 0xf0c860, medgel: 0xd8ded8, quiet: 0x8a6ad8, spice: 0xc4462a, filters: 0x7d8590, silk: 0xd86a9a };
const GAP = 95, FAR = 5000, ROW_Z = 190, TOP_Y = 110;

// What each market asks and pays today, as its own counter would, and how high its crates stand: cheap is plentiful
export function board(flags) {
  return E.worldMarkets('veyra').map(k => {
    const m = merchant(k.who), factor = R.priceMul(m.faction) * (freed(m) ? .9 : 1);
    const goods = Object.keys(k.mul).map(id => {
      const buy = E.buyPrice(flags, k.who, id, factor), sell = E.sellPrice(flags, k.who, id, factor);
      return { id, name: E.GOODS[id].name, buy, sell, stack: buy == null ? 0 : clamp(Math.round(3 - (buy / E.GOODS[id].base - 1) * 5), 1, 5) };
    });
    return { who: k.who, place: k.place, name: k.name, goods };
  });
}
// the two things worth knowing from the lane: the best thing to buy here, and the best thing to bring here
export function signLines(row) {
  const best = (list, score) => list.reduce((a, b) => (score(b) > score(a) ? b : a));
  const buy = best(row.goods.filter(g => g.buy != null), g => -g.buy / E.GOODS[g.id].base), sell = best(row.goods, g => g.sell / E.GOODS[g.id].base);
  return [row.name, `Good buy: ${buy.name} ${buy.buy} cr`, `Pays well: ${sell.name} ${sell.sell} cr`];
}
// The display's stock for one UTC day: a featured good, so two days running never match, stacked from the day's own stream
export function daily(day) {
  const ids = Object.keys(E.GOODS), good = ids[((day % ids.length) + ids.length) % ids.length], r = rng(hash2(day, 5701));
  const crates = [], n = 6 + Math.floor(r() * 7);
  for (let i = 0; i < n; i++) {
    const s = 4 + r() * 4, x = -20 + (i % 6) * 8 + (r() - .5) * 2, z = i < 6 ? (r() - .5) * 6 : (r() - .5) * 3;
    crates.push({ x: +x.toFixed(2), y: +(i < 6 ? s / 2 : 7 + s / 2).toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), round: r() < .3 });
  }
  return { good, crates };
}
export function layout() {
  const z = SPINDLE.z + ROW_Z, y = SPINDLE.y;
  const stalls = E.worldMarkets('veyra').map((k, i) => { const x = SPINDLE.x + (i - 2.5) * GAP; return { who: k.who, x, y, z, handle: V3(x, y + 8, z + 30) }; });
  return { stalls, daily: { x: SPINDLE.x, y: y + TOP_Y, z, handle: V3(SPINDLE.x, y + TOP_Y + 8, z + 30) } };
}

// ---------------------------------------------------------------- in the game
const F = { flat: true }, HULL = 0x39354c, DARK = 0x151222;
const box = (k, x, y, z, w, h, d, c, glow) => k.box(x, y, z, w, h, d, c, glow ? { glow } : F);
let group = null, stock = null, sheetTex = null, canvas = null, shown = '', tick = 0;
export const state = () => ({ shown, visible: !!group?.visible, signs: group ? group.userData.signs : [] });

// the platforms, canopies and gantry: built once
function frame(L) {
  const k = new Kit(), boxes = [], solid = (x, y, z, w, h, d, c) => { box(k, x, y, z, w, h, d, c); boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const deck = (x, y, z) => {
    solid(x, y - 2, z, 64, 4, 30, HULL); solid(x, y + 12, z - 14, 60, 24, 2, DARK);
    for (const sx of [-30, 30]) box(k, x + sx, y + 12, z + 13, 1.2, 24, 1.2, DARK);
    box(k, x, y + 25, z, 66, 2, 32, 0x242135); box(k, x, y + 23.6, z + 16, 66, .8, .8, 0xb66cff, 2); box(k, x, y + .2, z + 15, 64, .4, .6, 0x40c8d0, 2);
  };
  for (const s of L.stalls) deck(s.x, s.y, s.z);
  deck(L.daily.x, L.daily.y, L.daily.z);
  const mid = L.daily, x = SPINDLE.x, y = SPINDLE.y - 6, z = mid.z;
  solid(x, y, z - 14, GAP * 5 + 64, 6, 6, DARK);                        // along the row
  solid(x, y, (SPINDLE.z + 44 + z - 14) / 2, 6, 6, z - 58 - SPINDLE.z, DARK);   // back to the hub
  for (const sx of [-31, 31]) box(k, x + sx, SPINDLE.y + TOP_Y / 2, z - 15, 1.6, TOP_Y, 1.6, DARK);
  addProvider('space', (px, pz, r, out) => { for (const b of boxes) if (b.x1 > px - r && b.x0 < px + r && b.z1 > pz - r && b.z0 < pz + r) out.push(b); });
  return k.build({ mat: mats.hull, cast: false, receive: false });
}
// crates, redrawn when a price or the day changes
function goods(L, rows, today) {
  const k = new Kit();
  rows.forEach((row, i) => {
    const s = L.stalls[i], list = row.goods.filter(g => g.stack), step = Math.min(10, 56 / list.length);
    list.forEach((g, j) => {
      const x = s.x + (j - (list.length - 1) / 2) * step;
      for (let h = 0; h < g.stack; h++) { box(k, x, s.y + 2 + h * 4.2, s.z - 6, step - 2.4, 4, 7, COLOR[g.id]); box(k, x, s.y + 2 + h * 4.2, s.z - 2.4, step - 4, .5, .2, DARK); }
      box(k, x, s.y + 1, s.z + 6, 2, 2, 2, COLOR[g.id], 1);
    });
  });
  const d = L.daily, c = COLOR[today.good];
  for (const q of today.crates) {
    if (q.round) k.cyl(d.x + q.x, d.y + q.y, d.z + q.z, q.s / 2, q.s / 2, q.s, c, { seg: 10, flat: true }); else box(k, d.x + q.x, d.y + q.y, d.z + q.z, q.s, q.s, q.s, c);
    box(k, d.x + q.x, d.y + q.y, d.z + q.z + q.s / 2 + .15, q.s * .7, .5, .2, 0xffe9cf, 1.5);
  }
  return k.build({ mat: mats.hull, cast: false, receive: false });
}
// every sign is one row of one canvas, on one mesh
const ROW = 192, WIDE = 512;
function signMesh(L) {
  const at = [...L.stalls, L.daily], pos = [], uv = [], idx = [];
  at.forEach((s, i) => {
    const w = 56, h = w * ROW / WIDE, y = s.y + 27 + h / 2, z = s.z + 8, v1 = 1 - i / at.length, v0 = 1 - (i + 1) / at.length, b = i * 4;
    pos.push(s.x - w / 2, y - h / 2, z, s.x + w / 2, y - h / 2, z, s.x + w / 2, y + h / 2, z, s.x - w / 2, y + h / 2, z);
    uv.push(0, v0, 1, v0, 1, v1, 0, v1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = ROW * at.length;
  sheetTex = new THREE.CanvasTexture(canvas); sheetTex.colorSpace = THREE.SRGBColorSpace; sheetTex.anisotropy = 4;
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: sheetTex }));
}
function paint(all) {
  const x = canvas.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  all.forEach((lines, i) => {
    const y = i * ROW; x.fillStyle = '#171018'; x.fillRect(0, y, WIDE, ROW); x.strokeStyle = '#b66cff'; x.lineWidth = 6; x.strokeRect(6, y + 6, WIDE - 12, ROW - 12);
    lines.forEach((t, j) => { x.font = `600 ${j ? 38 : 54}px Saira Condensed, sans-serif`; x.fillStyle = j ? '#edeaf7' : '#b66cff'; x.fillText(t, WIDE / 2, y + 46 + j * 54, WIDE - 40); });
  });
  sheetTex.needsUpdate = true;
}
function redraw() {
  const L = layout(), rows = board(G.flags), day = dayKey(), today = daily(day);
  const key = JSON.stringify([day, rows.map(r => r.goods.map(g => [g.buy, g.stack]))]);
  if (key === shown) return; shown = key;
  if (stock) { group.remove(stock); stock.traverse(m => m.geometry?.dispose()); }
  stock = goods(L, rows, today); group.add(stock);
  const all = [...rows.map(signLines), ['Today\'s stock', E.GOODS[today.good].name, 'Changes at midnight UTC']];
  group.userData.signs = all; paint(all);
}
export async function openBoard(who) {
  const { $, openSheet } = await import('./sheet.js');
  const sh = openSheet({ title: 'Spindle market board', show: () => draw() }); if (!sh) return;
  const body = $('div', 'body', sh.box); body.style.flex = '1';
  function draw() {
    sh.redraw(body, () => {
      sh.sub.textContent = 'Today\'s prices, buy / sell. Trade commodities at the original markets. Zenith retail shops have separate stock.';
      $('p', 'note', body, `Today on display: ${E.GOODS[daily(dayKey()).good].name}.`);
      const list = $('div', 'list', body);
      for (const r of board(G.flags).sort((a, b) => (b.who === who) - (a.who === who))) {
        const card = $('div', 'card' + (r.who === who ? ' on' : ''), list); card.dataset.who = r.who;
        $('b', '', card, r.name);
        for (const g of r.goods) $('p', '', card, `${g.name}: ${g.buy ?? '-'} / ${g.sell}`);
      }
    });
  }
  sh.start();
}
export function initOrbitMarket() {
  if (group) return;
  const L = layout(); group = new THREE.Group(); group.userData.signs = [];
  group.add(frame(L), signMesh(L)); group.visible = false; roots.space.add(group);
  const spots = [...L.stalls.map(s => ({ pos: s.handle, who: s.who, label: `Read the ${E.MARKETS.find(k => k.who === s.who).name} prices` })), { pos: L.daily.handle, who: null, label: 'Read today\'s market board' }];
  for (const s of spots) G.handles.push({ get zone() { return G.mode === 'fly' ? 'space' : ''; }, pos: s.pos, r: 45, label: s.label, f: () => openBoard(s.who), remove() { } });
}
export function updateOrbitMarket(dt, eye) {
  if (!group) return;
  group.visible = eye.distanceTo(layout().daily.handle) < FAR;
  if (!group.visible || (tick -= dt) > 0) return; tick = 1;
  redraw();
}
